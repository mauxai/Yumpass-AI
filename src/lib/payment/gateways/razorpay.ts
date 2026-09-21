import crypto from "crypto";
import type {
  PaymentGateway,
  CheckoutParams,
  CheckoutResult,
  PaymentResult,
} from "../types";

// ---------------------------------------------------------------------------
// Razorpay REST helpers (no SDK dependency — keeps the bundle lean)
// ---------------------------------------------------------------------------

const RAZORPAY_BASE = "https://api.razorpay.com/v1";

type RazorpayCredentials = {
  key_id: string;
  key_secret: string;
  webhook_secret?: string;
};

type RazorpayPaymentLink = {
  id: string;
  short_url: string;
  status: string;
  amount: number;
  currency: string;
  amount_paid?: number;
  notes?: Record<string, string>;
  payments?: {
    count: number;
    items: Array<{ id: string; status: string }>;
  };
};

async function razorpayFetch<T>(
  credentials: RazorpayCredentials,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const auth = Buffer.from(`${credentials.key_id}:${credentials.key_secret}`).toString("base64");
  const res = await fetch(`${RAZORPAY_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`Razorpay API error (${res.status}): ${text}`);
  }
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Gateway implementation
// ---------------------------------------------------------------------------

export const razorpayGateway: PaymentGateway = {
  slug: "razorpay",

  // ── 1. Create a hosted Payment Link ──────────────────────────────────────
  async createCheckout(
    credentials: Record<string, string>,
    config: Record<string, string>,
    params: CheckoutParams
  ): Promise<CheckoutResult> {
    const creds = credentials as unknown as RazorpayCredentials;
    const currency = (config.currency || params.currency || "INR").toUpperCase();

    // Cleanly strip placeholder without leaving a dangling empty session_id param
    const callbackUrl = params.successUrl
      .replace("session_id={CHECKOUT_SESSION_ID}&", "")
      .replace("&session_id={CHECKOUT_SESSION_ID}", "")
      .replace("session_id={CHECKOUT_SESSION_ID}", "")
      .replace("{CHECKOUT_SESSION_ID}", "");

    const link = await razorpayFetch<RazorpayPaymentLink>(creds, "/payment_links", {
      method: "POST",
      body: JSON.stringify({
        amount: params.amountCents,        // smallest unit (e.g. paise for INR)
        currency,
        accept_partial: false,
        description: `${params.planName} — ${params.credits.toLocaleString()} credits`,
        customer: { email: params.userEmail },
        notify: { email: true },
        notes: {
          userId:  params.userId,
          planId:  params.planId,
          credits: String(params.credits),
        },
        // Razorpay will GET this URL on completion and append razorpay_payment_link_id & razorpay_payment_id
        callback_url:    callbackUrl,
        callback_method: "get",
      }),
    });

    if (!link.short_url) throw new Error("Razorpay did not return a payment link URL.");

    // Replace the Stripe-style placeholder with the actual link id
    const sessionId = link.id;
    return {
      url:       link.short_url,
      sessionId,
    };
  },

  // ── 2. Verify a Payment Link after the user returns ──────────────────────
  async verifySession(
    credentials: Record<string, string>,
    sessionId: string
  ): Promise<PaymentResult | null> {
    const creds = credentials as unknown as RazorpayCredentials;

    const link = await razorpayFetch<RazorpayPaymentLink>(
      creds,
      `/payment_links/${sessionId}`
    );

    const notes  = (link.notes ?? {}) as Record<string, string>;
    const userId  = notes.userId;
    const planId  = notes.planId;
    const credits = parseInt(notes.credits ?? "0", 10);

    if (!userId || !planId) return null;

    const status: PaymentResult["status"] =
      link.status === "paid"      ? "paid"    :
      link.status === "cancelled" ? "failed"  : "pending";

    const paymentId = link.payments?.items?.[0]?.id;
    const gatewayRef = paymentId || link.id;

    return {
      userId,
      planId,
      credits,
      amount:     Number(link.amount) / 100,
      currency:   link.currency,
      gatewayRef,
      sessionId:  link.id,
      status,
    };
  },

  // ── 3. Handle incoming Razorpay webhooks ─────────────────────────────────
  async handleWebhook(
    credentials: Record<string, string>,
    rawBody: string,
    headers: Record<string, string>
  ): Promise<PaymentResult | null> {
    const creds     = credentials as unknown as RazorpayCredentials;
    const signature = headers["x-razorpay-signature"];
    const secret    = creds.webhook_secret;

    // Verify HMAC-SHA256 signature when a webhook secret is configured
    if (secret) {
      if (!signature) throw new Error("Razorpay webhook: missing x-razorpay-signature header.");
      const expected = crypto
        .createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex");
      if (expected !== signature) {
        throw new Error("Razorpay webhook: signature mismatch.");
      }
    }

    const payload = JSON.parse(rawBody) as {
      event: string;
      payload: {
        payment_link?: { entity: RazorpayPaymentLink };
        payment?:      { entity: { id: string; status: string; amount?: number; currency?: string; notes?: Record<string, string> } };
        order?:        { entity: { id: string; status: string; amount?: number; currency?: string; notes?: Record<string, string> } };
      };
    };

    // Support payment_link.paid, payment.captured, and order.paid
    const isPaidEvent =
      payload.event === "payment_link.paid" ||
      payload.event === "payment.captured" ||
      payload.event === "order.paid";

    if (!isPaidEvent) return null;

    const linkEntity    = payload.payload.payment_link?.entity;
    const paymentEntity = payload.payload.payment?.entity;
    const orderEntity   = payload.payload.order?.entity;

    const notes = ((linkEntity?.notes ?? paymentEntity?.notes ?? orderEntity?.notes) ?? {}) as Record<string, string>;
    const userId  = notes.userId;
    const planId  = notes.planId;
    const credits = parseInt(notes.credits ?? "0", 10);

    if (!userId || !planId) return null;

    const amount = Number(linkEntity?.amount ?? paymentEntity?.amount ?? orderEntity?.amount ?? 0) / 100;
    const currency = linkEntity?.currency ?? paymentEntity?.currency ?? orderEntity?.currency ?? "INR";

    const gatewayRef = paymentEntity?.id ?? linkEntity?.id ?? orderEntity?.id ?? "unknown";
    const sessionId  = linkEntity?.id ?? undefined;

    return {
      userId,
      planId,
      credits,
      amount,
      currency,
      gatewayRef,
      sessionId,
      status:     "paid",
    };
  },

  // ── 4. Safe public config (never expose key_secret) ──────────────────────
  publicConfig(
    credentials: Record<string, string>,
    config: Record<string, string>
  ): Record<string, string> {
    return {
      key_id:   credentials.key_id ?? "",
      currency: config.currency ?? "INR",
    };
  },
};

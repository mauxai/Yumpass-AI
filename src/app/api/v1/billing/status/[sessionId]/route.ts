import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized } from "@/lib/utils/error-handler";
import { getPaymentGateway } from "@/lib/payment/registry";
import { grantCreditsForPayment, recordFailedPayment } from "@/lib/payment/grant-credits";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/billing/status/:sessionId
 * Poll payment status after the WebView completes.
 * If status is pending, actively checks with the gateway and credits the account if paid.
 * Returns: { status: "pending"|"paid"|"failed", credits?, amount?, currency? }
 */
export async function GET(
  req: Request,
  { params }: { params: { sessionId: string } }
) {
  const userId = await requireUserId(req);
  if (!userId) return unauthorized();

  const session = await prisma.billingSession.findFirst({
    where: { sessionId: params.sessionId, userId },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  let currentStatus = session.status;
  if (currentStatus === "pending") {
    try {
      const dbGateway = await prisma.gateway.findFirst({
        where: { name: session.gatewaySlug, type: "payment" },
      });
      const impl = getPaymentGateway(session.gatewaySlug);
      if (dbGateway && impl) {
        const credentials = (dbGateway.credentials ?? {}) as Record<string, string>;
        const result = await impl.verifySession(credentials, session.sessionId);
        if (result && result.status === "paid") {
          await grantCreditsForPayment(result, session.gatewaySlug);
          currentStatus = "paid";
        } else if (result && result.status === "failed") {
          await recordFailedPayment(result, session.gatewaySlug);
          currentStatus = "failed";
        }
      }
    } catch (e) {
      console.error(`[billing/status/${params.sessionId}] Active verification failed:`, e);
    }
  }

  return NextResponse.json({
    status:    currentStatus,
    credits:   session.credits,
    amount:    Number(session.amount),
    currency:  session.currency,
    updatedAt: new Date().toISOString(),
  });
}

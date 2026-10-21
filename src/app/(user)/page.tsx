import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { clearSessionAndRedirect } from "@/lib/clear-session";
import { getActiveLanguages } from "@/lib/get-active-languages";
import { getSettingsMap } from "@/lib/settings";
import { buildAvatarUrl } from "@/lib/storage-url";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { getEffectiveUserCredits } from "@/lib/daily-credits";
import { getSystemCurrency } from "@/lib/currency";
import { LandingPage } from "@/components/landing/LandingPage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth().catch(() => null);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  // If user is not authenticated, render the public Landing Page
  if (!userId) {
    let settings: Record<string, string> = {};
    let languages: any[] = [];
    let plans: any[] = [];
    let currency = "$";

    try {
      const results = await Promise.all([
        getSettingsMap().catch(() => ({})),
        getActiveLanguages().catch(() => []),
        prisma.plan
          ?.findMany({
            where: { isActive: true },
            orderBy: { credits: "asc" },
          })
          .catch(() => []),
        getSystemCurrency().catch(() => ({ symbol: "$" })),
      ]);

      settings = results[0] || {};
      languages = results[1] || [];
      plans = (results[2] || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        credits: p.credits,
        price: Number(p.price),
        recommended: p.recommended,
      }));
      currency = (results[3] as any)?.symbol || "$";
    } catch (err) {
      console.error("[HomePage] Error loading guest landing data:", err);
    }

    const brand = {
      name: settings["brand.name"] || "Yumpass AI",
      logo: settings["brand.logo"] || "",
      slogan: settings["brand.slogan"] || "AI-powered Image, Video & Creative Studio",
    };

    return (
      <LandingPage
        brand={brand}
        languages={languages}
        plans={plans}
        currency={currency}
        sessionUser={null}
      />
    );
  }

  // Authenticated user: load workspace & chat interface
  let user = null;
  let conversations: any[] = [];
  let languages: any[] = [];
  let settings: Record<string, string> = {};
  let models: any[] = [];
  let creditSummary = { creditsTotal: 10, creditsUsed: 0, available: 10 };

  try {
    const results = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.conversation
        ?.findMany({
          where: { userId, archived: false },
          orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
          select: {
            id: true,
            title: true,
            pinned: true,
            archived: true,
            model: true,
            createdAt: true,
            updatedAt: true,
            _count: { select: { messages: true } },
          },
        })
        .catch(() => []),
      getActiveLanguages().catch(() => []),
      getSettingsMap().catch(() => ({})),
      prisma.aiModel
        ?.findMany({
          where: { isActive: true, type: "CHAT" },
          select: {
            id: true,
            label: true,
            modelId: true,
            provider: true,
            isDefault: true,
          },
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        })
        .catch(() => []),
      getEffectiveUserCredits(userId).catch(() => ({ creditsTotal: 10, creditsUsed: 0, available: 10 })),
    ]);

    user = results[0];
    conversations = results[1] || [];
    languages = results[2] || [];
    settings = results[3] || {};
    models = results[4] || [];
    creditSummary = results[5] as any;
  } catch (err) {
    console.error("[HomePage] Error loading user/chat data:", err);
  }

  if (!user) {
    clearSessionAndRedirect("/login");
    return null;
  }

  const brand = {
    name: settings["brand.name"] ?? "Yumpass AI",
    logo: settings["brand.logo"] ?? "",
    slogan: settings["brand.slogan"] ?? "AI-powered Image, Video & Creative Studio",
  };

  let customPrompts: any[] = [];
  try {
    const rawPrompts = settings["chat.quickPrompts"];
    if (rawPrompts) {
      const parsed = JSON.parse(rawPrompts);
      if (Array.isArray(parsed)) {
        customPrompts = parsed.map((p) =>
          typeof p === "string" ? { title: p, prompt: p } : p,
        );
      }
    }
  } catch {}

  return (
    <ChatInterface
      initialConversations={conversations.map((c) => ({
        id: c.id,
        title: c.title,
        pinned: c.pinned,
        archived: c.archived,
        model: c.model,
        messageCount: c._count?.messages ?? 0,
        createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: c.updatedAt ? new Date(c.updatedAt).toISOString() : new Date().toISOString(),
      }))}
      userName={user.name ?? user.email.split("@")[0]}
      userEmail={user.email}
      userAvatar={buildAvatarUrl(user.avatar)}
      credits={{ used: creditSummary.creditsUsed, total: creditSummary.creditsTotal }}
      role="user"
      activeLanguages={languages}
      availableModels={models.map((m: any) => ({
        id: m.id,
        name: m.label || m.modelId,
        modelId: m.modelId,
        provider: m.provider,
        isDefault: m.isDefault,
      }))}
      customPrompts={customPrompts}
      brand={brand}
    />
  );
}

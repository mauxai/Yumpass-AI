import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getSettingsMap } from "@/lib/settings";
import { getActiveLanguages } from "@/lib/get-active-languages";
import { getSystemCurrency } from "@/lib/currency";
import { LandingPage } from "@/components/landing/LandingPage";

export const dynamic = "force-dynamic";

export default async function LandingRoutePage() {
  const session = await auth().catch(() => null);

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
    console.error("[LandingRoutePage] Error loading settings/plans:", err);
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
      sessionUser={session?.user || null}
    />
  );
}

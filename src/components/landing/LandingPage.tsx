"use client";

import { LandingHeader } from "./LandingHeader";
import { LandingHero } from "./LandingHero";
import { LandingPlayground } from "./LandingPlayground";
import { LandingFeatures } from "./LandingFeatures";
import { LandingHowItWorks } from "./LandingHowItWorks";
import { LandingPricing } from "./LandingPricing";
import { LandingAppSpotlight } from "./LandingAppSpotlight";
import { LandingFAQ } from "./LandingFAQ";
import { LandingCTA } from "./LandingCTA";
import { LandingFooter } from "./LandingFooter";
import { MobileFloatingBar } from "./MobileFloatingBar";
import type { LangOption } from "@/components/LanguageSwitcher";

interface LandingPageProps {
  brand?: {
    name: string;
    logo: string;
    slogan: string;
  };
  languages?: LangOption[];
  plans?: any[];
  currency?: string;
  sessionUser?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
}

export function LandingPage({
  brand = { name: "Yumpass AI", logo: "", slogan: "AI Creative Studio" },
  languages = [],
  plans = [],
  currency = "$",
  sessionUser = null,
}: LandingPageProps) {
  const brandName = brand.name || "Yumpass AI";

  return (
    <div id="top" className="min-h-screen bg-bg-0 text-fg-0 selection:bg-accent-soft selection:text-fg-0 flex flex-col">
      {/* Sticky Top Header with animated mobile drawer */}
      <LandingHeader
        brandName={brandName}
        brandLogo={brand.logo}
        languages={languages}
        sessionUser={sessionUser}
      />

      <main className="flex-1">
        {/* Hero Section with Live Assamese Chat & Image Studio Demo */}
        <LandingHero brandName={brandName} />

        {/* Live Interactive Playground Canvas */}
        <LandingPlayground />

        {/* Core Capabilities Bento Grid with motion reveals */}
        <LandingFeatures />

        {/* 3-Step "How It Works" Workflow */}
        <LandingHowItWorks />

        {/* Android Mobile App Spotlight & Google Play Link */}
        <LandingAppSpotlight />

        {/* Transparent Pricing & Credit Packs */}
        <LandingPricing plans={plans} currency={currency} />

        {/* Smooth Accordion FAQ with Category Filter */}
        <LandingFAQ />

        {/* Final High-Conversion Studio CTA */}
        <LandingCTA brandName={brandName} />
      </main>

      {/* Comprehensive Brand Footer */}
      <LandingFooter brandName={brandName} brandLogo={brand.logo} />

      {/* Floating Bottom Quick-Action Pill for Mobile */}
      <MobileFloatingBar />
    </div>
  );
}

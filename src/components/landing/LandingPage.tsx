"use client";

import { LandingHeader } from "./LandingHeader";
import { LandingHero } from "./LandingHero";
import { LandingPlayground } from "./LandingPlayground";
import { LandingMetrics } from "./LandingMetrics";
import { LandingFeatures } from "./LandingFeatures";
import { LandingHowItWorks } from "./LandingHowItWorks";
import { LandingPricing } from "./LandingPricing";
import { LandingAppSpotlight } from "./LandingAppSpotlight";
import { LandingTestimonials } from "./LandingTestimonials";
import { LandingFAQ } from "./LandingFAQ";
import { LandingCTA } from "./LandingCTA";
import { LandingFooter } from "./LandingFooter";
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
      {/* Sticky Top Header */}
      <LandingHeader
        brandName={brandName}
        brandLogo={brand.logo}
        languages={languages}
        sessionUser={sessionUser}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <LandingHero brandName={brandName} />

        {/* Live Interactive Playground */}
        <LandingPlayground />

        {/* Social Proof & Performance Metrics */}
        <LandingMetrics />

        {/* Core Capabilities Bento Grid */}
        <LandingFeatures />

        {/* 3-Step "How It Works" Workflow */}
        <LandingHowItWorks />

        {/* Android Mobile App Spotlight */}
        <LandingAppSpotlight />

        {/* Transparent Pricing & Credit Packs */}
        <LandingPricing plans={plans} currency={currency} />

        {/* Wall of Love Testimonial Carousel */}
        <LandingTestimonials />

        {/* Frequently Asked Questions */}
        <LandingFAQ />

        {/* Final Conversion CTA */}
        <LandingCTA brandName={brandName} />
      </main>

      {/* Comprehensive Footer */}
      <LandingFooter brandName={brandName} brandLogo={brand.logo} />
    </div>
  );
}

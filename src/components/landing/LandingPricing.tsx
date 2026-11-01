"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Sparkles, Zap, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";

interface PlanItem {
  id?: string;
  name: string;
  credits: number;
  price: number | string;
  recommended?: boolean;
}

interface LandingPricingProps {
  plans?: PlanItem[];
  currency?: string;
}

const DEFAULT_PLANS: PlanItem[] = [
  {
    id: "free",
    name: "Free Starter",
    credits: 10,
    price: 0,
    recommended: false,
  },
  {
    id: "pro",
    name: "Creator Pro",
    credits: 500,
    price: 19,
    recommended: true,
  },
  {
    id: "studio",
    name: "Studio Agency",
    credits: 2500,
    price: 49,
    recommended: false,
  },
];

export function LandingPricing({
  plans = [],
  currency = "$",
}: LandingPricingProps) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "credits">("monthly");

  const displayPlans = plans.length > 0 ? plans : DEFAULT_PLANS;

  const planFeatures: Record<string, string[]> = {
    free: [
      "10 Daily Free Credits (refreshed daily)",
      "Standard Resolution Generation (2K)",
      "Text-to-Image Canvas",
      "Web & Android App Access",
      "Standard Generation Queue",
      "Community Support",
    ],
    pro: [
      "500 Fast Credits per Month",
      "Priority Ultra-Fast Queue",
      "8K Ultra-HD Upscaling",
      "Cinematic AI Video Generation",
      "Generative Inpainting & Object Erase",
      "Full Commercial License",
      "Unlimited Project History",
      "Priority Email Support",
    ],
    studio: [
      "2,500 Fast Credits per Month",
      "Dedicated High-Speed Concurrency",
      "4K 60fps AI Video Generation",
      "RESTful API & Webhook Access",
      "Custom Brand Presets & Models",
      "Multi-seat Studio Collaboration",
      "Commercial Rights + Resell License",
      "24/7 Priority Concierge Support",
    ],
  };

  return (
    <section id="pricing" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4">
            <Zap className="w-3.5 h-3.5 text-accent" />
            <span>Simple, Transparent Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            Predictable Plans for Every Creator
          </h2>
          <p className="text-fg-2 text-base sm:text-lg">
            Start for free with daily credits. Upgrade anytime as your projects expand. No hidden fees or surprise overages.
          </p>

          {/* Billing Switcher Toggle */}
          <div className="inline-flex items-center p-1 bg-bg-1 border border-line rounded-xl mt-8 shadow-sm">
            <button
              type="button"
              onClick={() => setBillingPeriod("monthly")}
              className={`px-4 py-2 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                billingPeriod === "monthly"
                  ? "bg-accent text-[var(--accent-fg)] shadow-sm"
                  : "text-fg-2 hover:text-fg-0"
              }`}
            >
              Monthly Subscriptions
            </button>
            <button
              type="button"
              onClick={() => setBillingPeriod("credits")}
              className={`px-4 py-2 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                billingPeriod === "credits"
                  ? "bg-accent text-[var(--accent-fg)] shadow-sm"
                  : "text-fg-2 hover:text-fg-0"
              }`}
            >
              Pay-As-You-Go Credits
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {displayPlans.map((plan, idx) => {
            const isPro = plan.recommended || plan.name.toLowerCase().includes("pro");
            const planKey = isPro ? "pro" : idx === 0 ? "free" : "studio";
            const features = planFeatures[planKey] || planFeatures.pro;

            return (
              <div
                key={plan.id || idx}
                className={`relative rounded-2xl flex flex-col justify-between transition-all duration-300 p-6 sm:p-8 ${
                  isPro
                    ? "bg-bg-1 border-2 border-accent shadow-xl shadow-accent/15 md:scale-105 z-10"
                    : "bg-bg-1 border border-line shadow-sm hover:border-fg-3"
                }`}
              >
                {/* Popular Pill */}
                {isPro && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-accent text-[var(--accent-fg)] text-[11px] font-extrabold uppercase tracking-wider shadow-md">
                    Most Popular
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-black text-fg-0 tracking-tight">{plan.name}</h3>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-bg-2 border border-line text-fg-2">
                      {plan.credits} Credits
                    </span>
                  </div>

                  <div className="mt-4 mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl lg:text-5xl font-black text-fg-0">
                        {typeof plan.price === "number" && plan.price === 0
                          ? "Free"
                          : `${currency}${plan.price}`}
                      </span>
                      {Number(plan.price) > 0 && (
                        <span className="text-fg-3 text-[13px]">
                          {billingPeriod === "monthly" ? "/month" : "one-time"}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-fg-3 mt-1">
                      {Number(plan.price) === 0
                        ? "10 credits replenished automatically every 24h"
                        : `Instant access to ${plan.credits} fast diffusion credits`}
                    </p>
                  </div>

                  {/* Feature Checklist */}
                  <div className="space-y-3 pt-6 border-t border-line">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-fg-3 mb-2">
                      Included with this tier:
                    </div>
                    {features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2.5 text-[13px] text-fg-1">
                        <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6">
                  <Link
                    href={Number(plan.price) === 0 ? "/register" : "/register"}
                    className={`w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl text-[14px] font-bold transition-all shadow-sm ${
                      isPro
                        ? "bg-accent hover:brightness-110 text-[var(--accent-fg)] shadow-accent/25"
                        : "bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-0"
                    }`}
                  >
                    <span>{Number(plan.price) === 0 ? "Get Started Free" : "Subscribe to " + plan.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Credit Cost Reference Bar */}
        <div className="mt-16 bg-bg-1 border border-line rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div>
            <h4 className="text-[15px] font-bold text-fg-0 mb-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <span>How do credits convert into creations?</span>
            </h4>
            <p className="text-[13px] text-fg-2">
              Transparent, fair credit consumption. You only pay for what your prompts generate.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[12px] font-mono text-fg-1">
            <div className="px-3 py-1.5 rounded-lg bg-bg-0 border border-line">
              <strong className="text-accent">1 Credit</strong> = 1 Standard Image
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-bg-0 border border-line">
              <strong className="text-accent">2 Credits</strong> = 8K Upscale / Inpaint
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-bg-0 border border-line">
              <strong className="text-accent">5 Credits</strong> = 5s HD AI Video
            </div>
          </div>
        </div>

        {/* Security & Gateways Guarantee */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-[12px] text-fg-3">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span>256-Bit SSL Encrypted Checkout</span>
          </div>
          <span>•</span>
          <span>Supports Stripe, Razorpay &amp; Major Cards</span>
          <span>•</span>
          <span>Cancel or change plans anytime in 1 click</span>
        </div>
      </div>
    </section>
  );
}

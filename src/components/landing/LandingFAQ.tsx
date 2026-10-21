"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

interface FAQItem {
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    q: "What AI models power Yumpass AI?",
    a: "Yumpass integrates industry-leading foundation models including Google Gemini 3.8 / Pro Vision, Flux.1 Ultra, SDXL Turbo, and proprietary cinematic motion diffusion engines. You can easily switch between photorealistic, stylized, 3D, and vector artistic models right inside the canvas.",
  },
  {
    q: "How do credits work and do free credits refresh every day?",
    a: "Every registered user receives 10 free credits replenished automatically every 24 hours. A standard image generation costs 1 credit, an 8K upscale or precision inpaint costs 2 credits, and a 5-second cinematic HD video costs 5 credits. Paid subscribers and credit pack buyers receive priority queue access with higher concurrency.",
  },
  {
    q: "Can I use generated images and videos for commercial projects?",
    a: "Yes! All creations made on Yumpass (both on free and paid tiers) come with full commercial usage rights. You can use your generated visuals for client work, advertising campaigns, digital products, games, YouTube thumbnails, social media marketing, and print merchandise.",
  },
  {
    q: "How do I install the Android APK on my device?",
    a: "Click the 'Download APK' button on this page to download the universal Android package (`yumpass-ai.apk`). Once downloaded, open the file on your Android device (Android 8.0 or newer). If prompted, enable 'Install from unknown sources' in your browser settings. You can log into your existing account and all your cloud projects will sync automatically.",
  },
  {
    q: "How does Yumpass compare to Midjourney or Runway?",
    a: "Instead of requiring a Discord server or multiple separate $30/mo subscriptions for image generation, video generation, inpainting, and chat, Yumpass unifies everything into one modern studio. You get a visual generative canvas, direct camera sync, an Android companion app, and pay-as-you-go transparency.",
  },
  {
    q: "Which payment methods and currencies are supported?",
    a: "We support secure global payments via Stripe and Razorpay, including Visa, MasterCard, American Express, Apple Pay, Google Pay, UPI, and local net banking. Transactions are encrypted with 256-bit bank-level SSL.",
  },
  {
    q: "Can I cancel or change my plan anytime?",
    a: "Absolutely. You can cancel your subscription with a single click in your billing dashboard at any time without talking to sales or waiting on support. Any remaining credits remain yours to use until the billing period concludes.",
  },
];

export function LandingFAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx((cur) => (cur === idx ? null : idx));
  };

  return (
    <section id="faq" className="py-24 border-t border-line relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-accent" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-fg-2 text-base sm:text-lg">
            Everything you need to know about models, credits, Android installation, and commercial usage.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3.5">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-bg-1 border border-line rounded-2xl overflow-hidden transition-colors hover:border-fg-3/40"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-6 flex items-center justify-between gap-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="font-bold text-[16px] text-fg-0 tracking-tight">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-lg bg-bg-2 border border-line flex items-center justify-center text-fg-2 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-accent" : ""
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-[14px] text-fg-2 leading-relaxed border-t border-line/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

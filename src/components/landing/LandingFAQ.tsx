"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, Sparkles } from "lucide-react";

interface FAQItem {
  category: "all" | "language" | "credits" | "app";
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    category: "language",
    q: "How does Yumpass AI support native Assamese (অসমীয়া)?",
    a: "Yumpass integrates specialized linguistic instruction-tuning and multimodal vision models capable of reading, comprehending, and generating native Assamese script. You can ask regional historical or cultural questions, write Assamese poetry and formal letters, or analyze regional documents with zero translation loss.",
  },
  {
    category: "credits",
    q: "How do free credits work and do they refresh every day?",
    a: "Every registered user receives 10 free credits replenished automatically every 24 hours. A standard AI chat interaction is completely free or 0.1 credit, a standard high-res image generation costs 1 credit, an 8K upscale or precision inpainting costs 2 credits, and a cinematic video sequence costs 5 credits.",
  },
  {
    category: "credits",
    q: "Can I use generated images and videos for commercial purposes?",
    a: "Yes! All creations generated on Yumpass AI (on both free daily tiers and paid plans) come with full commercial usage rights. You can use your visuals for client deliverables, advertising campaigns, digital products, game assets, YouTube thumbnails, and social media branding.",
  },
  {
    category: "app",
    q: "How do I install the Android app from Google Play?",
    a: "You can install the official Yumpass AI app directly from the Google Play Store (package: com.yumpass.ai). We also provide a direct universal APK download on this site. Your chat conversations, image generations, and cloud credits sync instantly between your phone and desktop web browser.",
  },
  {
    category: "all",
    q: "Which foundation models power the studio?",
    a: "Yumpass connects to leading foundation AI models including Google Gemini 3.8 / Pro Vision, Flux.1 Ultra, SDXL Turbo, and proprietary cinematic motion diffusion engines. You can easily switch between photorealistic, stylized, 3D, and vector artistic presets.",
  },
  {
    category: "credits",
    q: "Which payment methods and currencies are supported?",
    a: "We support secure global payments via Stripe and Razorpay, including Visa, MasterCard, American Express, Apple Pay, Google Pay, UPI, and local net banking. Transactions are encrypted with 256-bit bank-level SSL.",
  },
];

export function LandingFAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [activeFilter, setActiveFilter] = useState<"all" | "language" | "credits" | "app">("all");

  const filteredFaqs =
    activeFilter === "all" ? FAQS : FAQS.filter((f) => f.category === activeFilter);

  const toggle = (idx: number) => {
    setOpenIdx((cur) => (cur === idx ? null : idx));
  };

  return (
    <section id="faq" className="py-20 sm:py-28 border-t border-line relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4 shadow-sm">
            <HelpCircle className="w-3.5 h-3.5 text-accent" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-fg-2 text-base sm:text-lg">
            Answers regarding Assamese language fidelity, models, daily credits, and Android mobile setup.
          </p>

          {/* Quick Filter Tabs */}
          <div className="inline-flex p-1 bg-bg-1 border border-line rounded-xl mt-6 overflow-x-auto scrollbar-none text-[12px]">
            <button
              type="button"
              onClick={() => {
                setActiveFilter("all");
                setOpenIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeFilter === "all" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
              }`}
            >
              All Topics
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("language");
                setOpenIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeFilter === "language" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
              }`}
            >
              Assamese (অসমীয়া)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("credits");
                setOpenIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeFilter === "credits" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
              }`}
            >
              Credits &amp; Plans
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("app");
                setOpenIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeFilter === "app" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
              }`}
            >
              Android App
            </button>
          </div>
        </div>

        {/* Accordion List with Framer Motion */}
        <div className="space-y-3">
          {filteredFaqs.map((faq, idx) => {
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
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="font-bold text-[15px] sm:text-[16px] text-fg-0 tracking-tight">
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

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 text-[14px] text-fg-2 leading-relaxed border-t border-line/40">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

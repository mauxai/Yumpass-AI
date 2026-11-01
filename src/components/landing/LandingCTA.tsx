"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, ShieldCheck, ExternalLink } from "lucide-react";

function GooglePlayIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.609 1.814L13.792 12 3.61 22.186a1.986 1.986 0 01-.61-1.424V3.238c0-.55.228-1.047.609-1.424z"
        fill="#00D2FF"
      />
      <path
        d="M17.202 8.59l-3.41 3.41 3.41 3.41 3.86-2.206a1.455 1.455 0 000-2.408l-3.86-2.206z"
        fill="#FFCE00"
      />
      <path
        d="M3.609 1.814l10.183 10.186 3.41-3.41L4.858 1.18c-.426-.24-.925-.236-1.249.634z"
        fill="#00F076"
      />
      <path
        d="M13.792 12L3.609 22.186c.324.87.823.874 1.249.634l12.344-7.41-3.41-3.41z"
        fill="#FF3A44"
      />
    </svg>
  );
}

export function LandingCTA({ brandName = "Yumpass AI" }: { brandName?: string }) {
  return (
    <section className="py-20 sm:py-28 relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="bg-bg-1/90 border border-line-2 rounded-3xl p-8 sm:p-14 shadow-2xl backdrop-blur-xl relative overflow-hidden ring-1 ring-white/10"
        >
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-accent/30 bg-accent/10 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-accent animate-pulse" />
              <span className="text-[12px] font-semibold text-fg-0">
                Start in Less Than 30 Seconds
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-fg-0 tracking-tight mb-5 leading-[1.12]">
              Ready to Experience Smarter AI Chat &amp; Studio?
            </h2>

            <p className="text-base sm:text-lg text-fg-2 max-w-2xl mx-auto mb-9 leading-relaxed">
              Join creators, students, and businesses conversing in Assamese &amp; English, generating imagery, and animating videos — free with 10 daily credits.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-xl mx-auto mb-8">
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[15px] h-12 sm:h-13 px-8 rounded-xl shadow-xl shadow-accent/25 transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 border border-line bg-bg-2 hover:bg-bg-3 text-fg-0 font-bold text-[15px] h-12 sm:h-13 px-7 rounded-xl transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
              >
                <GooglePlayIcon className="w-5 h-5" />
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[10px] text-fg-3 font-semibold uppercase tracking-wider">Get it on</span>
                  <span className="text-[14px] font-extrabold text-fg-0 mt-0.5">Google Play</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-fg-3 ml-0.5" />
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[12px] text-fg-3">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent" />
                <span>10 Daily Credits Refreshed Every 24h</span>
              </div>
              <span>•</span>
              <span>Native Assamese Support</span>
              <span>•</span>
              <span>No Credit Card Required</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

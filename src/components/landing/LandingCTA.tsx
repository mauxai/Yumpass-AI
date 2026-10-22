"use client";

import Link from "next/link";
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
    <section className="py-24 relative overflow-hidden">
      {/* Background radial glowing mesh */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/5 to-accent/15 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-accent/25 via-purple-500/20 to-pink-500/20 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="bg-bg-1 border border-line-2 rounded-3xl p-10 sm:p-16 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          {/* Subtle gradient border highlight */}
          <div className="absolute -top-24 -left-24 w-60 h-60 bg-accent/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-60 h-60 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-accent/30 bg-accent/10 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-accent animate-pulse" />
              <span className="text-[12px] font-semibold text-fg-0">
                Start in Less Than 30 Seconds
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-fg-0 tracking-tight mb-6 leading-[1.12]">
              Ready to Experience Smarter AI Chat &amp; Creation?
            </h2>

            <p className="text-base sm:text-lg text-fg-2 max-w-2xl mx-auto mb-10 leading-relaxed">
              Join thousands of creators, students, and businesses conversing in Assamese &amp; English, generating imagery, and animating videos — free with daily credits.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-xl mx-auto mb-8">
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[15px] h-13 px-8 rounded-xl shadow-xl shadow-accent/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 border border-line bg-bg-2 hover:bg-bg-3 text-fg-0 font-bold text-[15px] h-13 px-7 rounded-xl transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap"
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
        </div>
      </div>
    </section>
  );
}

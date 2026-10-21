"use client";

import Link from "next/link";
import { Sparkles, ArrowRight, Download, ShieldCheck } from "lucide-react";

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
                Start Creating in Less Than 30 Seconds
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-fg-0 tracking-tight mb-6 leading-[1.12]">
              Supercharge Your Creative Workflow Today
            </h2>

            <p className="text-base sm:text-lg text-fg-2 max-w-2xl mx-auto mb-10 leading-relaxed">
              Experience the power of generative image synthesis, video motion choreography, and conversational intelligence — free, with no credit card required.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-8">
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[15px] h-13 px-8 rounded-xl shadow-xl shadow-accent/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="/apk/yumpass-ai.apk"
                download="yumpass-ai.apk"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-line bg-bg-2 hover:bg-bg-3 text-fg-0 font-semibold text-[14px] h-13 px-6 rounded-xl transition-all cursor-pointer shadow-sm"
              >
                <Download className="w-4 h-4 text-accent" />
                <span>Get Android APK</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-[12px] text-fg-3">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent" />
                <span>10 Daily Credits Refreshed Every 24h</span>
              </div>
              <span>•</span>
              <span>Commercial License Included</span>
              <span>•</span>
              <span>Cancel Anytime</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

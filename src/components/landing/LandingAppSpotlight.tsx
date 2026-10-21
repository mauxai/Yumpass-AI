"use client";

import { Smartphone, Download, CheckCircle2, Bell, Zap, Cloud, Sparkles, ArrowRight } from "lucide-react";

export function LandingAppSpotlight() {
  return (
    <section className="py-24 bg-bg-1/60 border-t border-line relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 right-10 -translate-y-1/2 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text & Download Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android Mobile Native</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight leading-[1.15]">
              Creativity That Travels With You.{" "}
              <span className="text-accent">Anytime, Anywhere.</span>
            </h2>

            <p className="text-fg-2 text-base sm:text-lg leading-relaxed">
              Capture spontaneous moments, generate cinematic visual concepts during commutes, and manage your cloud studio directly from your Android device. The companion app connects seamlessly with your web account.
            </p>

            {/* Feature Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {[
                { icon: Cloud, text: "Seamless real-time cloud sync with web projects" },
                { icon: Bell, text: "Push alerts when video rendering completes" },
                { icon: Zap, text: "Optimized mobile diffusion inference pipeline" },
                { icon: Sparkles, text: "Direct camera snap & generative restyling" },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-start gap-2.5 text-[13px] text-fg-1">
                    <div className="w-6 h-6 rounded-md bg-accent/15 flex items-center justify-center text-accent shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span>{item.text}</span>
                  </div>
                );
              })}
            </div>

            {/* Direct Download Actions */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <a
                href="/apk/yumpass-ai.apk"
                download="yumpass-ai.apk"
                className="inline-flex items-center justify-center gap-2.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[14px] h-12 px-6 rounded-xl shadow-lg shadow-accent/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Universal APK (v1.0)</span>
              </a>

              <div className="text-[12px] text-fg-3 flex items-center gap-2 px-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Compatible with Android 8.0+ • ~29.5 MB</span>
              </div>
            </div>
          </div>

          {/* Right Mobile Showcase Mockup */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative max-w-[320px] w-full">
              {/* Outer Phone Shell */}
              <div className="relative rounded-[40px] border-[8px] border-line-2 bg-bg-0 shadow-2xl p-2.5 overflow-hidden ring-1 ring-white/10">
                {/* Dynamic Island / Speaker notch */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-bg-2 rounded-full z-20" />

                {/* Screen Content */}
                <div className="relative rounded-[30px] overflow-hidden bg-bg-1 aspect-[9/19]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/Screenshot_2026-07-28-20-45-38-19_fd2508d8a9f6345befc86c1b3e0a4bee.jpg"
                    alt="Yumpass Android Mobile App Interface"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Floating secondary badge */}
              <div className="absolute -bottom-4 -left-6 bg-bg-1/95 border border-line backdrop-blur-md rounded-xl p-3 shadow-xl flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[14px]">
                  APK
                </div>
                <div>
                  <div className="text-[12px] font-bold text-fg-0">Direct Installation</div>
                  <div className="text-[10px] text-fg-3">No Play Store delays</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Smartphone,
  Globe,
  Cloud,
  Bell,
  Zap,
  ExternalLink,
  Download,
  MessageSquare,
  Sparkles,
  ShieldCheck
} from "lucide-react";

function GooglePlayIcon({ className = "w-6 h-6" }: { className?: string }) {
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

export function LandingAppSpotlight() {
  const [screenMode, setScreenMode] = useState<"chat" | "studio">("chat");

  return (
    <section id="app" className="py-20 sm:py-28 bg-bg-1/50 border-t border-line relative overflow-hidden">
      {/* Subtle focal background gradient */}
      <div className="absolute top-1/2 right-10 -translate-y-1/2 w-80 h-80 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left Text & Google Play Actions Column */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Available Now on Google Play Store</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight leading-[1.15]">
              Conversational AI in your pocket,{" "}
              <span className="text-accent">everywhere you go.</span>
            </h2>

            <p className="text-fg-2 text-base sm:text-lg leading-relaxed">
              Install the official Yumpass AI app on Android. Chat natively in Assamese (অসমীয়া) and English, snap photos for AI restyling, and enjoy automatic synchronization with your web account.
            </p>

            {/* Feature Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { icon: Globe, text: "Assamese (অসমীয়া) voice & text chat" },
                { icon: Cloud, text: "Zero-latency cloud sync with web" },
                { icon: Bell, text: "Instant notifications when renders complete" },
                { icon: Zap, text: "Camera snap & generative image restyling" },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-start gap-2.5 text-[14px] text-fg-1">
                    <div className="w-6 h-6 rounded-md bg-accent/15 flex items-center justify-center text-accent shrink-0 mt-0.5">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span>{item.text}</span>
                  </div>
                );
              })}
            </div>

            {/* Google Play Store Badge Button */}
            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <a
                href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 bg-bg-0 hover:bg-bg-2 border-2 border-line hover:border-fg-2 text-fg-0 font-bold h-14 px-7 rounded-2xl shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <GooglePlayIcon className="w-7 h-7 shrink-0" />
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[11px] text-fg-3 font-semibold uppercase tracking-wider">Get it on</span>
                  <span className="text-[16px] font-extrabold text-fg-0 mt-0.5">Google Play</span>
                </div>
                <ExternalLink className="w-4 h-4 text-fg-3 ml-1" />
              </a>

              <div className="flex flex-col gap-1 text-[12px] text-fg-3 px-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-medium text-fg-1">Verified Package: com.yumpass.ai</span>
                </div>
                <div className="text-fg-3">
                  Direct install:{" "}
                  <a
                    href="/apk/app-release-universal.apk"
                    download
                    className="text-accent hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    <span>Download APK Build</span>
                    <Download className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Mobile Showcase Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 flex flex-col items-center"
          >
            {/* Interactive Screen Preview Mode Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-bg-0 border border-line mb-4 text-[12px] shadow-sm">
              <button
                type="button"
                onClick={() => setScreenMode("chat")}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  screenMode === "chat" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
                }`}
              >
                Assamese Chat Screen
              </button>
              <button
                type="button"
                onClick={() => setScreenMode("studio")}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  screenMode === "studio" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
                }`}
              >
                Studio Canvas Screen
              </button>
            </div>

            <div className="relative max-w-[300px] w-full">
              {/* Outer Phone Shell */}
              <div className="relative rounded-[40px] border-[7px] border-line-2 bg-bg-0 shadow-2xl p-2.5 overflow-hidden ring-1 ring-white/10">
                {/* Dynamic Island / Speaker notch */}
                <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-24 h-3.5 bg-bg-2 rounded-full z-20" />

                {/* Screen Content */}
                <div className="relative rounded-[30px] overflow-hidden bg-bg-1 aspect-[9/19]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      screenMode === "chat"
                        ? "/images/Screenshot_2026-07-28-20-45-38-19_fd2508d8a9f6345befc86c1b3e0a4bee.jpg"
                        : "/images/Screenshot_2026-07-28-20-44-14-03_fd2508d8a9f6345befc86c1b3e0a4bee.jpg"
                    }
                    alt="Yumpass Android Mobile App on Google Play"
                    className="w-full h-full object-cover object-top transition-all duration-300"
                  />
                </div>
              </div>

              {/* Floating Google Play verification badge */}
              <a
                href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute -bottom-3 -left-4 sm:-left-6 bg-bg-1/95 border border-line backdrop-blur-md rounded-2xl p-3 shadow-2xl flex items-center gap-3 hover:border-accent transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-bg-0 border border-line flex items-center justify-center shrink-0">
                  <GooglePlayIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[12px] font-bold text-fg-0 group-hover:text-accent transition-colors flex items-center gap-1">
                    <span>Google Play Verified</span>
                    <ExternalLink className="w-3 h-3" />
                  </div>
                  <div className="text-[10px] text-fg-3">Instant Android Updates</div>
                </div>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

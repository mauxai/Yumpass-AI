"use client";

import Link from "next/link";
import { Sparkles, ArrowRight, MessageSquare, ShieldCheck, Zap, Globe, Star } from "lucide-react";

interface LandingHeroProps {
  brandName?: string;
}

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

export function LandingHero({ brandName = "Yumpass AI" }: LandingHeroProps) {
  return (
    <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden">
      {/* Dynamic Ambient Background Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] md:w-[900px] md:h-[450px] bg-gradient-to-tr from-accent/20 via-purple-500/15 to-transparent rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-35 pointer-events-none -z-10"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Main Title - Multi-Purpose Positioning */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-fg-0 max-w-5xl mx-auto leading-[1.12] mb-6">
          Your Multilingual AI Assistant,{" "}
          <span className="bg-gradient-to-r from-accent via-purple-400 to-pink-500 bg-clip-text text-transparent">
            Chat &amp; Creative Studio
          </span>
        </h1>

        {/* Subtitle - Explicitly highlighting Chat, Assamese, and Creation */}
        <p className="text-base sm:text-lg md:text-xl text-fg-2 max-w-3xl mx-auto leading-relaxed mb-10 font-normal">
          Converse naturally with intelligent AI in <strong>Assamese (অসমীয়া)</strong> and English.
          Ask questions, analyze documents, generate stunning visuals, and create cinematic videos —
          all in one unified workspace on Web and Android.
        </p>

        {/* CTA Button Group - Spacious & Uncramped */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 max-w-xl mx-auto mb-12">
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[15px] h-13 px-8 rounded-xl shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 fill-current/30 shrink-0" />
            <span>Start Free • 10 Daily Credits</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>

          <a
            href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 border border-line bg-bg-1/90 hover:bg-bg-2 text-fg-0 font-bold text-[15px] h-13 px-7 rounded-xl transition-all hover:border-fg-3 shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <GooglePlayIcon className="w-5 h-5 shrink-0" />
            <div className="flex flex-col text-left leading-none">
              <span className="text-[10px] text-fg-3 font-semibold uppercase tracking-wider">Get it on</span>
              <span className="text-[14px] font-extrabold text-fg-0 mt-0.5">Google Play</span>
            </div>
          </a>
        </div>

        {/* Multi-Purpose Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-y-3.5 gap-x-6 text-[12px] sm:text-[13px] text-fg-2">
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-accent" />
            <span>Smart AI Chat &amp; Vision</span>
          </div>
          <span className="text-line-2 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-purple-400" />
            <span>Native Assamese (অসমীয়া) Support</span>
          </div>
          <span className="text-line-2 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-pink-400" />
            <span>Image &amp; Video Studio</span>
          </div>
          <span className="text-line-2 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>4.9★ on Play Store</span>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { Sparkles, ArrowRight, Download, Play, ShieldCheck, Zap, Star } from "lucide-react";

interface LandingHeroProps {
  brandName?: string;
}

export function LandingHero({ brandName = "Yumpass AI" }: LandingHeroProps) {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Dynamic Ambient Background Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] md:w-[900px] md:h-[450px] bg-gradient-to-tr from-accent/20 via-purple-500/15 to-transparent rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-35 pointer-events-none -z-10"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Launch Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-accent/30 bg-accent/10 backdrop-blur-md mb-8 hover:bg-accent/15 transition-all">
          <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
          <span className="text-[12px] font-semibold text-fg-0 tracking-wide">
            Next-Gen AI Engine: Flux Ultra &amp; Gemini 3.8 Live
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-accent" />
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-fg-0 max-w-5xl mx-auto leading-[1.1] mb-6">
          Turn Ideas into High-Impact{" "}
          <span className="bg-gradient-to-r from-accent via-purple-400 to-pink-500 bg-clip-text text-transparent">
            Visuals &amp; Videos
          </span>{" "}
          with AI
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg md:text-xl text-fg-2 max-w-2xl mx-auto leading-relaxed mb-10 font-normal">
          The unified AI creative suite. Generate photorealistic imagery, animate cinematic videos,
          perform pinpoint inpainting, and brainstorm with multimodal intelligence — all in one seamless workspace.
        </p>

        {/* CTA Button Group */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto mb-10">
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[15px] h-12 px-7 rounded-xl shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Sparkles className="w-4 h-4 fill-current/30" />
            <span>Start Creating Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <a
            href="/apk/yumpass-ai.apk"
            download="yumpass-ai.apk"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-line bg-bg-1/80 hover:bg-bg-2 text-fg-0 font-semibold text-[14px] h-12 px-6 rounded-xl transition-all hover:border-fg-3 shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-accent" />
            <span>Download APK</span>
          </a>
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-y-3 gap-x-6 text-[12px] sm:text-[13px] text-fg-2">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-accent" />
            <span>10 Free daily credits</span>
          </div>
          <span className="text-line-2 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-accent" />
            <span>No credit card required</span>
          </div>
          <span className="text-line-2 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>Commercial rights included</span>
          </div>
        </div>
      </div>
    </section>
  );
}

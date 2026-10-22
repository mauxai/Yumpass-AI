"use client";

import Link from "next/link";
import {
  MessageSquare,
  Wand2,
  Video,
  Maximize2,
  Globe,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Smartphone,
  ExternalLink
} from "lucide-react";

function GooglePlayIcon({ className = "w-4 h-4" }: { className?: string }) {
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

export function LandingFeatures() {
  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Versatile Multi-Purpose AI Platform</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-5">
            Smart Chat, Regional Languages &amp; Creative Studio
          </h2>
          <p className="text-fg-2 text-base sm:text-lg leading-relaxed">
            More than just an image editor. Yumpass AI brings together intelligent conversational chat in Assamese and English, document comprehension, generative visuals, and cinematic video in one unified ecosystem.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Card 1: Flagship Multilingual AI Chat & Assamese (Span 2 on lg) */}
          <div className="lg:col-span-2 bg-bg-1 border border-line rounded-3xl p-8 sm:p-10 flex flex-col justify-between hover:border-accent/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none group-hover:bg-accent/20 transition-all" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-6 group-hover:scale-105 transition-transform shadow-sm">
                <MessageSquare className="w-7 h-7" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent px-2.5 py-0.5 rounded-md bg-accent/10 border border-accent/20">
                  Conversational Copilot
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 px-2.5 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20">
                  অসমীয়া Assamese
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black text-fg-0 tracking-tight mb-4">
                Multilingual AI Chat &amp; Vision (with Native Assamese)
              </h3>

              <p className="text-fg-2 text-[15px] leading-relaxed max-w-2xl mb-8">
                Ask questions, brainstorm concepts, analyze uploaded photos, and summarize complex PDF documents. With native support for <strong>Assamese (অসমীয়া)</strong> as well as English, converse naturally in your regional language with zero translation barriers.
              </p>

              {/* Feature bullet list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
                {[
                  "Natural Conversational Chat in Assamese & English",
                  "Document, PDF & Image Vision Analysis",
                  "Content Drafting, Translation & Summarization",
                  "Multi-Turn Contextual Memory & Knowledge Bases",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[14px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-5 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-accent text-[14px] font-bold hover:underline"
              >
                <span>Try AI Chat Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-[12px] font-mono text-fg-3">Powered by Gemini &amp; Claude</span>
            </div>
          </div>

          {/* Card 2: AI Image Studio */}
          <div id="image-studio" className="bg-bg-1 border border-line rounded-3xl p-8 sm:p-10 flex flex-col justify-between hover:border-purple-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-purple-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-105 transition-transform shadow-sm">
                <Wand2 className="w-7 h-7" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 px-2.5 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20">
                  Generative Canvas
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-3">
                AI Image Studio &amp; Smart Inpainting
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Turn thoughts into photorealistic imagery using Flux Ultra and Gemini. Edit photos with precision generative inpainting, outpainting, and selective object eraser.
              </p>

              <div className="space-y-2.5 mb-6">
                {[
                  "Text-to-Image with 50+ Style Presets",
                  "Brush-Based Generative Inpainting",
                  "Object Erase & Background Replacement",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-5 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-purple-400 text-[14px] font-bold hover:underline"
              >
                <span>Open Image Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 3: Cinematic AI Video Studio */}
          <div id="video-studio" className="bg-bg-1 border border-line rounded-3xl p-8 sm:p-10 flex flex-col justify-between hover:border-pink-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-pink-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-6 group-hover:scale-105 transition-transform shadow-sm">
                <Video className="w-7 h-7" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-pink-400 px-2.5 py-0.5 rounded-md bg-pink-500/10 border border-pink-500/20">
                  Motion Engine
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-3">
                Cinematic AI Video Generation
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Transform still images and text prompts into fluid, cinematic video sequences with camera pan, zoom, dynamic lighting, and format presets for YouTube, Reels, and Shorts.
              </p>

              <div className="space-y-2.5 mb-6">
                {[
                  "Text-to-Video & Image-to-Video",
                  "60fps Smooth Motion Interpolation",
                  "16:9 Cinema & 9:16 Social Formats",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-5 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-pink-400 text-[14px] font-bold hover:underline"
              >
                <span>Animate Videos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 4: 8K Upscaling & BG Removal */}
          <div className="bg-bg-1 border border-line rounded-3xl p-8 sm:p-10 flex flex-col justify-between hover:border-blue-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-blue-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-105 transition-transform shadow-sm">
                <Maximize2 className="w-7 h-7" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                  Precision Tools
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-3">
                8K Pro Upscaling &amp; Clean Cutout
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Enlarge low-resolution images to crystal-clear 8K print quality. Erase backgrounds with single-click sub-pixel edge detection and export transparent PNGs.
              </p>

              <div className="space-y-2.5 mb-6">
                {[
                  "Lossless 8K Resolution Enhancement",
                  "1-Click Sub-Pixel Subject Isolation",
                  "Face Restoration & Denoising",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-5 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-blue-400 text-[14px] font-bold hover:underline"
              >
                <span>Enhance Assets</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 5: Official Google Play Android App */}
          <div id="app" className="bg-bg-1 border border-line rounded-3xl p-8 sm:p-10 flex flex-col justify-between hover:border-emerald-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-105 transition-transform shadow-sm">
                <Smartphone className="w-7 h-7" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                  Google Play Store
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-3">
                Official Android App on Google Play
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Take Yumpass AI with you. Chat in Assamese and English, generate visuals on the move, and enjoy instant project sync with your web workspace.
              </p>

              <div className="space-y-2.5 mb-6">
                {[
                  "Verified Safe on Google Play Store",
                  "Push Notifications on Render Completion",
                  "Unified Cloud Credits & Shared History",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-5 border-t border-line flex items-center justify-between">
              <a
                href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-emerald-400 text-[14px] font-bold hover:underline"
              >
                <GooglePlayIcon className="w-4 h-4" />
                <span>Get on Google Play</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <span className="text-[11px] font-mono text-fg-3">v1.0 (Official)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

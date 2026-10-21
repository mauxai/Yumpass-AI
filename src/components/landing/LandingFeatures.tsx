"use client";

import Link from "next/link";
import {
  Wand2,
  Video,
  MessageSquare,
  Layers,
  Smartphone,
  Cpu,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Download,
  Scissors,
  Maximize2
} from "lucide-react";

export function LandingFeatures() {
  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Comprehensive AI Suite</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            Everything You Need to Create at Production Scale
          </h2>
          <p className="text-fg-2 text-base sm:text-lg">
            Say goodbye to juggling five different AI subscriptions. Yumpass unifies photorealistic image synthesis, video generation, smart editing, and conversational intelligence under one roof.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: AI Image Studio (Span 2 on lg) */}
          <div id="image-studio" className="lg:col-span-2 bg-bg-1 border border-line rounded-2xl p-7 lg:p-8 flex flex-col justify-between hover:border-accent/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl pointer-events-none group-hover:bg-accent/20 transition-all" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-6 group-hover:scale-105 transition-transform">
                <Wand2 className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent">Core Engine</span>
              </div>
              <h3 className="text-2xl font-black text-fg-0 tracking-tight mb-3">
                Generative Image Studio &amp; Smart Canvas
              </h3>
              <p className="text-fg-2 text-[14px] leading-relaxed max-w-xl mb-6">
                Generate images from natural language prompts using state-of-the-art models like Flux.1 Ultra and Gemini 3 Pro. Edit existing photos with generative inpainting, outpainting, and selective object manipulation.
              </p>

              {/* Feature bullet pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {[
                  "Multi-Model Switching (Gemini, Flux, SDXL)",
                  "Generative Inpainting & Object Erase",
                  "Preset Art, Photography & 3D Styles",
                  "Lossless Alpha Channel & Vector Masks",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-accent text-[13px] font-bold hover:underline"
              >
                <span>Launch Image Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-[12px] font-mono text-fg-3">Up to 8K Resolution</span>
            </div>
          </div>

          {/* Card 2: AI Video Studio */}
          <div id="video-studio" className="bg-bg-1 border border-line rounded-2xl p-7 lg:p-8 flex flex-col justify-between hover:border-purple-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-purple-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-105 transition-transform">
                <Video className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">Motion Synthesis</span>
              </div>
              <h3 className="text-xl font-black text-fg-0 tracking-tight mb-3">
                Cinematic AI Video Generation
              </h3>
              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Transform any text prompt or static image into fluid, high-frame-rate video sequences with controllable camera motion, pan, and cinematic lighting.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "Text-to-Video & Image-to-Video",
                  "60fps High-Motion Interpolation",
                  "Presets for TikTok, Reels & YouTube",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-purple-400 text-[13px] font-bold hover:underline"
              >
                <span>Explore Video Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 3: Multimodal AI Chat */}
          <div className="bg-bg-1 border border-line rounded-2xl p-7 lg:p-8 flex flex-col justify-between hover:border-blue-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-blue-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-105 transition-transform">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">Conversational AI</span>
              </div>
              <h3 className="text-xl font-black text-fg-0 tracking-tight mb-3">
                Multimodal Chat &amp; Vision Copilot
              </h3>
              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Brainstorm concepts, inspect artwork, analyze reference images, and refine prompt formulas with an intelligent conversational assistant that understands visual context.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "Image Attachment & Vision Analysis",
                  "Prompt Polish & Expansion",
                  "Multi-Turn Context & Knowledge Base",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-blue-400 text-[13px] font-bold hover:underline"
              >
                <span>Chat with AI</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 4: 8K Pro Upscaling & BG Remover */}
          <div className="bg-bg-1 border border-line rounded-2xl p-7 lg:p-8 flex flex-col justify-between hover:border-pink-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-pink-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-6 group-hover:scale-105 transition-transform">
                <Maximize2 className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-pink-400">Restoration</span>
              </div>
              <h3 className="text-xl font-black text-fg-0 tracking-tight mb-3">
                8K Upscaling &amp; Clean Cutout
              </h3>
              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Enlarge low-resolution imagery to pristine 8K with zero artifacting. Erase unwanted backgrounds with single-click sub-pixel edge detection.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "Up to 800% Lossless Upscaling",
                  "1-Click Subject Isolation",
                  "Face Restoration & Denoising",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-pink-400 text-[13px] font-bold hover:underline"
              >
                <span>Enhance Assets</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 5: Android Mobile App */}
          <div id="app" className="bg-bg-1 border border-line rounded-2xl p-7 lg:p-8 flex flex-col justify-between hover:border-emerald-500/50 transition-all duration-300 group shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-all" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-105 transition-transform">
                <Smartphone className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Mobile Native</span>
              </div>
              <h3 className="text-xl font-black text-fg-0 tracking-tight mb-3">
                Android App with Cloud Sync
              </h3>
              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Never lose creative momentum. Download the universal Android APK to generate images and videos on mobile with instant cloud synchronization.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "Offline Gallery & Quick Camera Capture",
                  "Instant Push Notifications on Completion",
                  "Shared Credits with Web Workspace",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-line flex items-center justify-between">
              <a
                href="/apk/yumpass-ai.apk"
                download="yumpass-ai.apk"
                className="inline-flex items-center gap-2 text-emerald-400 text-[13px] font-bold hover:underline"
              >
                <Download className="w-4 h-4" />
                <span>Download APK (Direct)</span>
              </a>
              <span className="text-[11px] text-fg-3">v1.0 Universal</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

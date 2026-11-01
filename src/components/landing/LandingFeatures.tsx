"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Wand2,
  Video,
  Maximize2,
  Sparkles,
  Smartphone,
  ExternalLink,
  ArrowRight,
  Languages,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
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
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const totalCards = 5;

  const scrollToSlide = (index: number) => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const cardWidth = container.children[0]?.clientWidth || 320;
    const gap = 16;
    container.scrollTo({
      left: index * (cardWidth + gap),
      behavior: "smooth",
    });
    setActiveSlide(index);
  };

  const handleScroll = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const cardWidth = container.children[0]?.clientWidth || 320;
    const gap = 16;
    const newIndex = Math.round(container.scrollLeft / (cardWidth + gap));
    if (newIndex !== activeSlide && newIndex >= 0 && newIndex < totalCards) {
      setActiveSlide(newIndex);
    }
  };

  return (
    <section id="features" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-18">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Unified Creative Ecosystem</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            Conversational Intelligence meets Creative Studio
          </h2>
          <p className="text-fg-2 text-base sm:text-lg leading-relaxed">
            Eliminate fractured subscriptions. Yumpass AI bridges intelligent conversational chat in Assamese &amp; English, document analysis, and cinematic generation into one fast workspace.
          </p>
        </div>

        {/* ─── MOBILE CAROUSEL (< md) ─── */}
        <div className="md:hidden">
          {/* Scrollable track */}
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-4 pt-1 px-4 -mx-4"
          >
            {/* Card 1: Assamese AI Chat */}
            <div className="w-[88vw] max-w-[340px] shrink-0 snap-center bg-bg-1/95 border border-line rounded-3xl p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent px-2 py-0.5 rounded bg-accent/10 border border-accent/20">
                      AI Chat
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                      অসমীয়া
                    </span>
                  </div>
                </div>

                <h3 className="text-xl font-black text-fg-0 tracking-tight mb-2.5">
                  Native Assamese (অসমীয়া) AI Assistant
                </h3>

                <p className="text-fg-2 text-[13px] leading-relaxed mb-4">
                  Ask questions, draft regional documents, analyze uploaded PDFs, and converse naturally in your mother tongue with zero translation degradation.
                </p>

                <div className="bg-bg-0/80 border border-line rounded-xl p-3 mb-4 space-y-1.5 text-[12px]">
                  <div className="font-semibold text-accent">User: &quot;অসমৰ চাহ উদ্যোগ...&quot;</div>
                  <div className="text-fg-2 text-[11px] leading-relaxed">
                    AI understands cultural idioms, regional geography, and Assamese linguistic nuances.
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between">
                <Link href="/register" className="inline-flex items-center gap-1.5 text-accent text-[13px] font-bold">
                  <span>Try Assamese Chat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-[10px] font-mono text-fg-3">Free 10 Credits</span>
              </div>
            </div>

            {/* Card 2: AI Image Studio */}
            <div className="w-[88vw] max-w-[340px] shrink-0 snap-center bg-bg-1/95 border border-line rounded-3xl p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-5">
                  <Wand2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 inline-block mb-2">
                  Generative Canvas
                </span>
                <h3 className="text-xl font-black text-fg-0 tracking-tight mb-2.5">
                  AI Image Studio &amp; Inpainting
                </h3>
                <p className="text-fg-2 text-[13px] leading-relaxed mb-4">
                  Photorealistic imagery with Flux Ultra and Gemini. Edit photos with precision generative inpainting, outpainting, and selective object erase.
                </p>
                <div className="space-y-1.5 mb-4 text-[12px] text-fg-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>50+ Curated Style Presets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>Brush Inpainting &amp; Fill</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-line">
                <Link href="/register" className="inline-flex items-center gap-1.5 text-purple-400 text-[13px] font-bold">
                  <span>Open Image Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 3: Cinematic Video Studio */}
            <div className="w-[88vw] max-w-[340px] shrink-0 snap-center bg-bg-1/95 border border-line rounded-3xl p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-5">
                  <Video className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-pink-400 px-2 py-0.5 rounded bg-pink-500/10 border border-pink-500/20 inline-block mb-2">
                  Motion Engine
                </span>
                <h3 className="text-xl font-black text-fg-0 tracking-tight mb-2.5">
                  Cinematic AI Video Generation
                </h3>
                <p className="text-fg-2 text-[13px] leading-relaxed mb-4">
                  Turn still images and text prompts into fluid motion sequences with camera pan, zoom, dynamic lighting, and format presets.
                </p>
                <div className="space-y-1.5 mb-4 text-[12px] text-fg-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                    <span>Text-to-Video &amp; Image-to-Video</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                    <span>60fps Motion Interpolation</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-line">
                <Link href="/register" className="inline-flex items-center gap-1.5 text-pink-400 text-[13px] font-bold">
                  <span>Animate Videos</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 4: 8K Pro Upscaling */}
            <div className="w-[88vw] max-w-[340px] shrink-0 snap-center bg-bg-1/95 border border-line rounded-3xl p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-5">
                  <Maximize2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 inline-block mb-2">
                  Precision Enhancement
                </span>
                <h3 className="text-xl font-black text-fg-0 tracking-tight mb-2.5">
                  8K Pro Upscaling &amp; Cutouts
                </h3>
                <p className="text-fg-2 text-[13px] leading-relaxed mb-4">
                  Enlarge outputs to ultra-crisp 8K print quality. Erase backgrounds with single-click edge detection and export transparent PNGs.
                </p>
                <div className="space-y-1.5 mb-4 text-[12px] text-fg-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Lossless 8K Enhancement</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Sub-Pixel Cutouts</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-line">
                <Link href="/register" className="inline-flex items-center gap-1.5 text-blue-400 text-[13px] font-bold">
                  <span>Enhance Assets</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 5: Official Android App */}
            <div className="w-[88vw] max-w-[340px] shrink-0 snap-center bg-bg-1/95 border border-line rounded-3xl p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-5">
                  <Smartphone className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 inline-block mb-2">
                  Google Play Store
                </span>
                <h3 className="text-xl font-black text-fg-0 tracking-tight mb-2.5">
                  Official Android App
                </h3>
                <p className="text-fg-2 text-[13px] leading-relaxed mb-4">
                  Install Yumpass AI on your phone. Chat in Assamese on the move, restyle camera photos, and sync projects across web &amp; mobile.
                </p>
                <div className="space-y-1.5 mb-4 text-[12px] text-fg-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Verified on Google Play</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Instant Push Notifications</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-line">
                <a
                  href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-400 text-[13px] font-bold"
                >
                  <GooglePlayIcon className="w-4 h-4" />
                  <span>Get on Google Play</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Carousel Navigation & Dot Indicators */}
          <div className="flex items-center justify-between pt-3 px-2">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalCards }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Go to feature slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    activeSlide === idx ? "w-6 bg-accent" : "w-2 bg-line-2 hover:bg-fg-3"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSlide(Math.max(0, activeSlide - 1))}
                disabled={activeSlide === 0}
                aria-label="Previous feature"
                className="w-8 h-8 rounded-full border border-line bg-bg-1 flex items-center justify-center text-fg-2 disabled:opacity-30 disabled:pointer-events-none active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(Math.min(totalCards - 1, activeSlide + 1))}
                disabled={activeSlide === totalCards - 1}
                aria-label="Next feature"
                className="w-8 h-8 rounded-full border border-line bg-bg-1 flex items-center justify-center text-fg-2 disabled:opacity-30 disabled:pointer-events-none active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ─── DESKTOP BENTO GRID (>= md) ─── */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Card 1: Flagship Multilingual AI Chat & Assamese (Span 2 on lg) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-2 bg-bg-1/90 border border-line rounded-3xl p-6 sm:p-9 flex flex-col justify-between hover:border-accent/40 transition-all duration-300 shadow-sm relative overflow-hidden group"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shadow-sm">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-accent px-2.5 py-1 rounded-md bg-accent/10 border border-accent/20">
                    Conversational AI
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 px-2.5 py-1 rounded-md bg-purple-500/10 border border-purple-500/20">
                    অসমীয়া Assamese
                  </span>
                </div>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black text-fg-0 tracking-tight mb-3">
                Native Assamese (অসমীয়া) &amp; Multilingual AI Assistant
              </h3>

              <p className="text-fg-2 text-[14px] sm:text-[15px] leading-relaxed max-w-2xl mb-6">
                Ask questions, draft regional documents, analyze uploaded PDFs, and converse naturally without translation degradation. Seamlessly switch between Assamese and English within the same conversation.
              </p>

              {/* Realistic Interactive UI preview snippet */}
              <div className="bg-bg-0/70 border border-line rounded-2xl p-4 mb-6 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-fg-3 border-b border-line/60 pb-2">
                  <div className="flex items-center gap-1.5 font-medium text-fg-2">
                    <Languages className="w-3.5 h-3.5 text-accent" />
                    <span>Real-time Language Fidelity</span>
                  </div>
                  <span className="font-mono text-emerald-400">Zero Translation Artifacts</span>
                </div>
                <div className="text-[13px] text-fg-1 leading-relaxed bg-bg-1/60 p-3 rounded-xl border border-line/40">
                  <span className="font-semibold text-accent">User: </span>
                  &quot;অসমৰ চাহ উদ্যোগ আৰু পৰ্যটনৰ বিকাশ সম্পৰ্কে এটি বিস্তৃত টোকা প্ৰস্তুত কৰক।&quot;
                </div>
                <div className="text-[12px] text-fg-2 leading-relaxed pl-2 border-l-2 border-accent">
                  AI understands cultural idioms, regional geography, and Assamese linguistic nuances with context retention.
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-accent text-[13px] sm:text-[14px] font-bold hover:underline"
              >
                <span>Experience Assamese Chat</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-[11px] font-mono text-fg-3">Free 10 Daily Credits</span>
            </div>
          </motion.div>

          {/* Card 2: AI Image Studio */}
          <motion.div
            id="image-studio"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="bg-bg-1/90 border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-purple-500/40 transition-all duration-300 shadow-sm relative overflow-hidden group"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 shadow-sm">
                <Wand2 className="w-6 h-6" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400 px-2.5 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20">
                  Generative Canvas
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-2.5">
                AI Image Studio &amp; Inpainting
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Photorealistic imagery with Flux Ultra and Gemini. Use brush-based inpainting to replace unwanted objects or adjust lighting seamlessly.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "50+ Curated Artistic Style Presets",
                  "Brush Inpainting & Generative Erase",
                  "Precise Aspect Ratios (16:9, 1:1, 9:16)",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-purple-400 text-[13px] font-bold hover:underline"
              >
                <span>Explore Image Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Card 3: Cinematic Video Studio */}
          <motion.div
            id="video-studio"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-bg-1/90 border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-pink-500/40 transition-all duration-300 shadow-sm relative overflow-hidden group"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-6 shadow-sm">
                <Video className="w-6 h-6" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-pink-400 px-2.5 py-0.5 rounded-md bg-pink-500/10 border border-pink-500/20">
                  Motion Engine
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-2.5">
                Cinematic AI Video Generation
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Turn static images and text prompts into fluid motion sequences with camera pan, zoom, dynamic lighting, and format presets.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "Text-to-Video & Image-to-Video",
                  "60fps Motion Interpolation",
                  "Landscape 16:9 & Mobile 9:16 Presets",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-pink-400 text-[13px] font-bold hover:underline"
              >
                <span>Animate Videos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Card 4: 8K Pro Upscaling */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="bg-bg-1/90 border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-blue-500/40 transition-all duration-300 shadow-sm relative overflow-hidden group"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 shadow-sm">
                <Maximize2 className="w-6 h-6" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                  Precision Enhancement
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-2.5">
                8K Pro Upscaling &amp; Cutouts
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Enlarge outputs to ultra-crisp 8K print quality. Remove backgrounds with single-click edge detection and export transparent PNGs.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "Lossless 8K Resolution Upscaler",
                  "Sub-pixel Subject Isolation",
                  "Face Restoration & Noise Reduction",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-line flex items-center justify-between">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-blue-400 text-[13px] font-bold hover:underline"
              >
                <span>Enhance Assets</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Card 5: Official Android App */}
          <motion.div
            id="app"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-bg-1/90 border border-line rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-emerald-500/40 transition-all duration-300 shadow-sm relative overflow-hidden group"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6 shadow-sm">
                <Smartphone className="w-6 h-6" />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                  Google Play Store
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-fg-0 tracking-tight mb-2.5">
                Official Google Play Android App
              </h3>

              <p className="text-fg-2 text-[14px] leading-relaxed mb-6">
                Install Yumpass AI on your phone. Chat in Assamese &amp; English on the go, snap photos for AI restyling, and enjoy automatic cloud synchronization.
              </p>

              <div className="space-y-2 mb-6">
                {[
                  "Verified on Google Play (com.yumpass.ai)",
                  "Instant Push Notifications for Finished Renders",
                  "Unified Cloud Credits & Shared Gallery",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[13px] text-fg-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-line flex items-center justify-between">
              <a
                href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-emerald-400 text-[13px] font-bold hover:underline"
              >
                <GooglePlayIcon className="w-4 h-4" />
                <span>Get on Google Play</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <span className="text-[11px] font-mono text-fg-3">v1.0 (Official)</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

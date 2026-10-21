"use client";

import { Sparkles, Wand2, Sliders, ArrowRight, Download, Play, Check } from "lucide-react";
import Link from "next/link";

export function LandingHowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Prompt or Upload",
      desc: "Type a descriptive prompt in plain English, choose from artistic style presets (Cyberpunk, Cinematic, Anime, 3D Render), or upload an existing image to edit.",
      badge: "Prompt Engineering",
    },
    {
      num: "02",
      title: "Direct & Refine with AI",
      desc: "Fine-tune aspect ratios (16:9, 1:1, 9:16), use the magic inpainting brush to isolate areas, or adjust camera motions for dynamic video animation.",
      badge: "Generative Canvas",
    },
    {
      num: "03",
      title: "Upscale & Export in 8K",
      desc: "Enhance details with AI upscaling, remove backgrounds with sub-pixel precision, and download high-resolution PNGs or 4K MP4 videos with commercial rights.",
      badge: "Production Assets",
    },
  ];

  return (
    <section className="py-24 bg-bg-1/40 border-y border-line relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4">
            <Sliders className="w-3.5 h-3.5 text-accent" />
            <span>Intuitive Workflow</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            From Concept to Masterpiece in 3 Steps
          </h2>
          <p className="text-fg-2 text-base sm:text-lg">
            No complex node graphs or confusing parameters. Yumpass gives you cinematic creative control through an elegant, human-centric interface.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-bg-1 border border-line rounded-2xl p-8 relative flex flex-col justify-between hover:border-accent/40 transition-all duration-300 group hover:-translate-y-1 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl font-black font-mono text-accent/80 group-hover:text-accent transition-colors">
                    {step.num}
                  </span>
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-bg-2 border border-line text-fg-2">
                    {step.badge}
                  </span>
                </div>
                <h3 className="text-xl font-black text-fg-0 tracking-tight mb-3">
                  {step.title}
                </h3>
                <p className="text-fg-2 text-[14px] leading-relaxed">
                  {step.desc}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-line/60 flex items-center gap-2 text-[12px] font-semibold text-fg-3 group-hover:text-fg-1 transition-colors">
                <span>Fast &amp; Automated</span>
                <Check className="w-4 h-4 text-accent" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-14 text-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 text-fg-0 bg-bg-1 border border-line hover:border-accent px-6 py-3 rounded-xl text-[14px] font-bold shadow-sm hover:scale-[1.02] transition-all cursor-pointer"
          >
            <span>Start your first project in seconds</span>
            <ArrowRight className="w-4 h-4 text-accent" />
          </Link>
        </div>
      </div>
    </section>
  );
}

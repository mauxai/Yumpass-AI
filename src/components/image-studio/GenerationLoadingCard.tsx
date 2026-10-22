"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/Icon";

interface GenerationLoadingCardProps {
  prompt: string;
  modelName?: string;
  aspectRatio?: string;
}

const GENERATION_STEPS = [
  { label: "Analyzing prompt & framing composition...", icon: "sparkles", progress: 20 },
  { label: "Diffusing color matrices & volumetric structures...", icon: "wand", progress: 45 },
  { label: "Synthesizing micro-textures, shadows & lighting...", icon: "cpu", progress: 75 },
  { label: "Polishing high-fidelity resolution & canvas render...", icon: "image", progress: 92 },
];

export function GenerationLoadingCard({
  prompt,
  modelName = "AI Model",
  aspectRatio = "1:1",
}: GenerationLoadingCardProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    const stepInterval = setInterval(() => {
      setCurrentStepIdx((prev) => (prev + 1) % GENERATION_STEPS.length);
    }, 3500);

    return () => {
      clearInterval(timer);
      clearInterval(stepInterval);
    };
  }, []);

  const currentStep = GENERATION_STEPS[currentStepIdx];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-accent/40 bg-bg-1/90 shadow-2xl p-6 md:p-8 flex flex-col items-center justify-center min-h-[420px] text-center select-none backdrop-blur-md">
      {/* Background ambient glowing gradients */}
      <div className="absolute inset-0 bg-gradient-to-tr from-accent/15 via-transparent to-purple-600/15 pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-accent/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Sweeping laser scan beam (uses ai-scan animation from globals.css) */}
      <div
        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent shadow-[0_0_15px_var(--accent)] pointer-events-none"
        style={{
          animation: "ai-scan 2.6s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        }}
      />

      {/* Central Holographic Pulsing Orb */}
      <div className="relative flex items-center justify-center mb-6">
        {/* Concentric expanding ripples */}
        <div
          className="absolute w-24 h-24 rounded-full border border-accent/40 pointer-events-none"
          style={{ animation: "ai-ring 2.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite" }}
        />
        <div
          className="absolute w-20 h-20 rounded-full border border-purple-500/30 pointer-events-none"
          style={{ animation: "ai-ring2 2.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite 0.7s" }}
        />

        {/* Core Glowing Orb */}
        <div
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_35px_rgba(236,72,153,0.5)] border border-white/20 z-10"
          style={{ animation: "ai-orb-pulse 2s ease-in-out infinite" }}
        >
          <Icon name="sparkles" size={28} className="animate-spin text-white drop-shadow" />
        </div>
      </div>

      {/* Generating Status & Dynamic Stepper */}
      <div className="z-10 max-w-md space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-[12px] font-semibold tracking-wide">
          <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
          <span>Generating AI Masterpiece</span>
          <span className="text-fg-4 mono text-[11px]">· {elapsedSeconds}s</span>
        </div>

        <h3 className="text-base md:text-lg font-bold text-fg-0 transition-all duration-300">
          {currentStep.label}
        </h3>

        {/* Active Prompt Preview */}
        <div className="p-3 rounded-xl bg-bg-2/80 border border-line-2 text-[12px] text-fg-2 line-clamp-2 italic text-left max-w-lg mx-auto shadow-inner">
          <span className="font-semibold text-accent not-italic mr-1.5">&ldquo;Prompt:</span>
          {prompt}
          <span className="not-italic">&rdquo;</span>
        </div>

        {/* Progress bar indication */}
        <div className="w-full max-w-xs mx-auto space-y-1.5 pt-2">
          <div className="h-1.5 w-full bg-bg-3 rounded-full overflow-hidden border border-line-2/50">
            <div
              className="h-full bg-gradient-to-r from-accent to-purple-500 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.min(96, currentStep.progress + elapsedSeconds * 2)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-fg-3">
            <span className="mono">{modelName}</span>
            <span className="mono">{aspectRatio} format</span>
          </div>
        </div>

        <p className="text-[11px] text-fg-4 pt-1">
          High-resolution rendering in progress. Please keep this tab open.
        </p>
      </div>
    </div>
  );
}

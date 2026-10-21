"use client";

import { Sparkles, Users, Zap, Star } from "lucide-react";

export function LandingMetrics() {
  const stats = [
    {
      icon: Sparkles,
      value: "10M+",
      label: "AI Images & Videos Rendered",
      desc: "Processed across our neural clusters",
    },
    {
      icon: Users,
      value: "50,000+",
      label: "Creators & Digital Studios",
      desc: "From solo designers to global agencies",
    },
    {
      icon: Zap,
      value: "< 3.8s",
      label: "Average Generation Latency",
      desc: "Optimized diffusion & inference pipeline",
    },
    {
      icon: Star,
      value: "4.9 / 5.0",
      label: "Creator Satisfaction Score",
      desc: "Verified on Android APK & Web App",
    },
  ];

  return (
    <section className="py-12 border-y border-line bg-bg-1/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center sm:items-start text-center sm:text-left p-4 rounded-xl hover:bg-bg-1/80 transition-all duration-200"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-fg-0 tracking-tight">
                  {s.value}
                </div>
                <div className="text-[13px] font-semibold text-fg-1 mt-1">
                  {s.label}
                </div>
                <div className="text-[11px] text-fg-3 mt-0.5">
                  {s.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

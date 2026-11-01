"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  MessageSquare,
  Wand2,
  Copy,
  Check,
  Zap,
  Globe,
  Sliders,
  Play,
  RotateCcw,
  CheckCircle2,
  Layers,
  Cpu
} from "lucide-react";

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

// Sample interactive chat presets for Assamese & English
const CHAT_DEMOS = [
  {
    title: "অসমীয়া ঐতিহ্য (Assamese Heritage)",
    userPrompt: "অসমৰ ব’হাগ বিহুৰ মহত্ব আৰু পৰম্পৰাগত ঢোল-পেঁপাৰ বিষয়ে কওক।",
    aiResponse:
      "ব’হাগ বিহু (ৰঙালী বিহু) অসমীয়া জাতীয় জীৱনৰ প্ৰাণস্পন্দন। চ’তৰ সংক্ৰান্তিত আৰম্ভ হোৱা এই উৎসৱ প্ৰকৃতিৰ নৱজাগৰণ আৰু উৰ্বৰতাৰ প্ৰতীক। পৰম্পৰাগত মহৰ শিঙৰ পেঁপাৰ সুৰ আৰু ঢোলৰ চাবে ডেকা-গাভৰুক ৰঙালী নৃত্যৰ বাবে উদ্বুদ্ধ কৰে।",
    tag: "Native Assamese (অসমীয়া)",
  },
  {
    title: "Business Summary (বাণিজ্যিক বিশ্লেষণ)",
    userPrompt: "Summarize Q3 creative campaign performance and suggest next month's localized video strategy.",
    aiResponse:
      "Campaign ROI rose 42% with localized Assamese & regional video assets. Recommendation: Deploy short-form 9:16 cultural narratives and interactive visual polls for +65% audience retention across mobile channels.",
    tag: "Creative Strategy",
  },
  {
    title: "Poetry & Story (সাহিত্য চৰ্চা)",
    userPrompt: "ব্ৰহ্মপুত্ৰৰ আবেলি আৰু কাৰ্বি পাহাৰৰ সূৰ্যাস্ত লৈ এটি ছন্দময় কবিতা লিখক।",
    aiResponse:
      "ব্ৰহ্মপুত্ৰৰ বুকুত নামি আহে সেন্দুৰীয়া বেলি,\nকাৰ্বি পাহাৰৰ কোলাত নীৰৱে বতাহ নাচি খেলি।\nসোণালী পানীৰ ঢৌৱে কয় কত অতীতৰ গান,\nলুইতৰ শীতল সান্নিধ্যত জুৰায় ভাগৰুৱা প্ৰাণ...",
    tag: "Creative Writing",
  },
];

// Sample interactive image presets
const IMAGE_DEMOS = [
  {
    title: "Assamese Muga Silk Portrait",
    prompt: "An elegant Assamese dancer in traditional golden Muga silk mekhela sador beside Brahmaputra river at sunrise, cinematic soft light, 8K ultra-detailed",
    aspect: "16:9",
    imageUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80",
    model: "Flux.1 Ultra / Gemini Pro",
    renderTime: "2.1s",
  },
  {
    title: "Futuristic Rainforest Sanctuary",
    prompt: "Eco-futuristic glass botanical studio nestled in mist-shrouded rainforest, bioluminescent flora, volumetric morning rays, architectural photograph",
    aspect: "16:9",
    imageUrl: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1000&q=80",
    model: "SDXL Turbo HQ",
    renderTime: "1.8s",
  },
];

export function LandingHero({ brandName = "Yumpass AI" }: LandingHeroProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "image">("chat");
  const [chatDemoIdx, setChatDemoIdx] = useState(0);
  const [imageDemoIdx, setImageDemoIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [aspect, setAspect] = useState<"16:9" | "1:1" | "9:16">("16:9");
  const [isSimulating, setIsSimulating] = useState(false);

  const activeChat = CHAT_DEMOS[chatDemoIdx];
  const activeImage = IMAGE_DEMOS[imageDemoIdx];

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulate = () => {
    setIsSimulating(true);
    setTimeout(() => setIsSimulating(false), 700);
  };

  return (
    <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-24 overflow-hidden">
      {/* ─── DYNAMIC MULTI-LAYER HERO BACKGROUND ─── */}
      
      {/* Layer 1: Radiant Top Spotlight Aura */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] sm:w-[1000px] h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/25 via-purple-500/15 to-transparent blur-3xl pointer-events-none -z-10 animate-hero-glow" />

      {/* Layer 2: Dual Colorful Ambient Light Blooms */}
      <div className="absolute top-16 left-1/4 -translate-x-1/2 w-80 h-80 bg-emerald-500/15 dark:bg-emerald-400/10 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute top-20 right-1/4 translate-x-1/2 w-96 h-96 bg-purple-500/20 dark:bg-purple-600/15 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-48 left-1/2 -translate-x-1/2 w-[600px] h-[250px] bg-accent/10 dark:bg-accent/15 rounded-full blur-[90px] pointer-events-none -z-10" />

      {/* Layer 3: Crisp Dot Matrix Blueprint Pattern (Visible in both Light & Dark modes) */}
      <div
        className="absolute inset-0 bg-[radial-gradient(#64748b_1.25px,transparent_1.25px)] dark:bg-[radial-gradient(#94a3b8_1.25px,transparent_1.25px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_30%,#000_70%,transparent_100%)] opacity-25 dark:opacity-30 pointer-events-none -z-10"
      />

      {/* Layer 4: Subtle floating studio badges (Desktop depth enhancement) */}
      <div className="hidden xl:flex absolute top-36 left-8 2xl:left-16 animate-float-slow pointer-events-none z-10">
        <div className="bg-bg-1/80 backdrop-blur-md border border-line-2 rounded-2xl p-3 shadow-xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-accent/15 flex items-center justify-center text-accent">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="text-left leading-tight">
            <div className="text-[12px] font-bold text-fg-0 flex items-center gap-1.5">
              <span>অসমীয়া AI Chat</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-[10px] text-fg-3 font-mono">Gemini 3.8 LLM</div>
          </div>
        </div>
      </div>

      <div className="hidden xl:flex absolute top-40 right-8 2xl:right-16 animate-float-reverse pointer-events-none z-10">
        <div className="bg-bg-1/80 backdrop-blur-md border border-line-2 rounded-2xl p-3 shadow-xl flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400">
            <Wand2 className="w-4 h-4" />
          </div>
          <div className="text-left leading-tight">
            <div className="text-[12px] font-bold text-fg-0 flex items-center gap-1.5">
              <span>Flux Ultra 8K</span>
              <Sparkles className="w-3 h-3 text-purple-400" />
            </div>
            <div className="text-[10px] text-fg-3 font-mono">Diffusion Latents • 1.9s</div>
          </div>
        </div>
      </div>

      {/* ─── MAIN HERO CONTENT ─── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Release Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-line bg-bg-1/90 shadow-sm text-fg-2 text-[12px] sm:text-[13px] font-medium mb-5 backdrop-blur-sm"
        >
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-fg-0">Now Live:</span>
          <span>Native Assamese (অসমীয়া) &amp; Android App</span>
        </motion.div>

        {/* Main Title - Confident & Studio-grade */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-fg-0 max-w-4xl mx-auto leading-[1.12] mb-4 sm:mb-6"
        >
          Multilingual AI Assistant &amp;{" "}
          <span className="bg-gradient-to-r from-accent via-emerald-600 to-purple-600 dark:from-accent dark:via-lime-400 dark:to-purple-400 bg-clip-text text-transparent">
            Creative Studio
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="text-[15px] sm:text-lg md:text-xl text-fg-2 max-w-2xl mx-auto leading-relaxed mb-7 sm:mb-9 font-normal px-2"
        >
          Converse naturally in <strong>Assamese (অসমীয়া)</strong> &amp; English. Ask questions, analyze documents, and generate cinematic visuals on Web and Android.
        </motion.p>

        {/* CTA Button Group - Ergonomic on mobile */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto mb-10 sm:mb-12"
        >
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[14px] sm:text-[15px] h-12 px-7 rounded-xl shadow-lg shadow-accent/25 transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Sparkles className="w-4 h-4 fill-current/30 shrink-0" />
            <span>Start Free • 10 Daily Credits</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>

          <a
            href="https://play.google.com/store/apps/details?id=com.yumpass.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 border border-line bg-bg-1/90 hover:bg-bg-2 text-fg-0 font-bold text-[14px] h-12 px-6 rounded-xl transition-all hover:border-fg-3 shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <GooglePlayIcon className="w-4 h-4 shrink-0" />
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-fg-3 uppercase font-medium">Get on</span>
              <span className="text-[14px] font-extrabold text-fg-0">Google Play</span>
            </div>
          </a>
        </motion.div>

        {/* Interactive Live Studio Demo Widget (Visible in mobile viewport) */}
        <motion.div
          id="demo"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-4xl mx-auto text-left"
        >
          <div className="bg-bg-1/95 border border-line-2 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl ring-1 ring-white/10">
            {/* Widget Top Bar with Tab Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-line bg-bg-2/60">
              {/* Mode Switcher Tabs */}
              <div className="inline-flex p-1 rounded-xl bg-bg-0/80 border border-line">
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-all ${
                    activeTab === "chat"
                      ? "bg-accent text-[var(--accent-fg)] shadow-sm"
                      : "text-fg-2 hover:text-fg-0"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>অসমীয়া AI Chat</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("image")}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-all ${
                    activeTab === "image"
                      ? "bg-accent text-[var(--accent-fg)] shadow-sm"
                      : "text-fg-2 hover:text-fg-0"
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Image Studio</span>
                </button>
              </div>

              {/* Status / Model Badge */}
              <div className="flex items-center gap-2 text-[11px] sm:text-[12px] text-fg-3 font-mono">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {activeTab === "chat" ? "Assamese LLM / Gemini 3.8" : "Flux.1 / SDXL Ultra Studio"}
                </span>
              </div>
            </div>

            {/* TAB CONTENT: CHAT MODE */}
            {activeTab === "chat" && (
              <div className="p-4 sm:p-6 space-y-4">
                {/* Preset Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-[12px]">
                  <span className="text-fg-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider">Try Demo:</span>
                  {CHAT_DEMOS.map((demo, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setChatDemoIdx(idx);
                        handleSimulate();
                      }}
                      className={`px-3 py-1 rounded-full border text-[12px] font-medium whitespace-nowrap transition-all ${
                        chatDemoIdx === idx
                          ? "bg-accent/15 border-accent text-accent font-semibold"
                          : "bg-bg-0 border-line text-fg-2 hover:text-fg-0"
                      }`}
                    >
                      {demo.title}
                    </button>
                  ))}
                </div>

                {/* Simulated Chat Dialogue */}
                <div className="space-y-3.5 bg-bg-0/70 p-4 sm:p-5 rounded-2xl border border-line/70">
                  {/* User Message */}
                  <div className="flex items-start gap-2.5 sm:gap-3 max-w-xl">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fg-3/20 flex items-center justify-center text-fg-0 text-[12px] font-bold shrink-0 mt-0.5">
                      U
                    </div>
                    <div className="bg-bg-2 border border-line px-3.5 py-2.5 rounded-2xl rounded-tl-sm text-fg-0 text-[13px] sm:text-[14px] leading-relaxed">
                      {activeChat.userPrompt}
                    </div>
                  </div>

                  {/* AI Response Message */}
                  <div className="flex items-start gap-2.5 sm:gap-3 max-w-2xl ml-auto flex-row-reverse">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-accent flex items-center justify-center text-[var(--accent-fg)] text-[12px] font-bold shrink-0 mt-0.5 shadow-sm">
                      <Sparkles className="w-4 h-4" />
                    </div>

                    <div className="bg-bg-1 border border-accent/30 p-4 rounded-2xl rounded-tr-sm text-fg-0 text-[13px] sm:text-[14px] leading-relaxed relative group">
                      <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-line/60 text-[11px] text-fg-3">
                        <span className="font-semibold text-accent">{activeChat.tag}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(activeChat.aiResponse)}
                          className="hover:text-fg-0 flex items-center gap-1 transition-colors"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {isSimulating ? (
                        <div className="flex items-center gap-1.5 py-2 text-fg-3 text-[13px]">
                          <span className="inline-block w-2 h-2 rounded-full bg-accent animate-ping" />
                          <span>AI is generating response in Assamese...</span>
                        </div>
                      ) : (
                        <p className="whitespace-pre-line text-fg-1">{activeChat.aiResponse}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Input Simulation */}
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex-1 bg-bg-0 border border-line rounded-xl px-4 py-2.5 text-[13px] text-fg-3 flex items-center justify-between">
                    <span>Type in Assamese (অসমীয়া) or English...</span>
                    <span className="text-[11px] font-mono text-fg-3">Enter ↵</span>
                  </div>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[13px] px-4 py-2.5 rounded-xl shadow-sm transition-all"
                  >
                    <span>Try Live</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* TAB CONTENT: IMAGE STUDIO MODE */}
            {activeTab === "image" && (
              <div className="p-4 sm:p-6 space-y-4">
                {/* Preset Switcher */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-[12px]">
                  <span className="text-fg-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider">Style Presets:</span>
                  {IMAGE_DEMOS.map((demo, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setImageDemoIdx(idx);
                        handleSimulate();
                      }}
                      className={`px-3 py-1 rounded-full border text-[12px] font-medium whitespace-nowrap transition-all ${
                        imageDemoIdx === idx
                          ? "bg-accent/15 border-accent text-accent font-semibold"
                          : "bg-bg-0 border-line text-fg-2 hover:text-fg-0"
                      }`}
                    >
                      {demo.title}
                    </button>
                  ))}
                </div>

                {/* Image Preview & Controls */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  {/* Visual Render Canvas */}
                  <div className="md:col-span-7 relative rounded-2xl overflow-hidden bg-bg-0 border border-line aspect-video group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeImage.imageUrl}
                      alt={activeImage.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Overlay Tag */}
                    <div className="absolute bottom-3 left-3 bg-bg-0/80 backdrop-blur-md border border-line px-2.5 py-1 rounded-lg text-[11px] font-mono text-fg-1">
                      Rendered in {activeImage.renderTime} • 8K Res
                    </div>
                  </div>

                  {/* Studio Parameters Panel */}
                  <div className="md:col-span-5 space-y-3 bg-bg-0/50 p-4 rounded-2xl border border-line">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-fg-3">Prompt</span>
                      <p className="text-[13px] text-fg-1 line-clamp-3 italic">
                        &quot;{activeImage.prompt}&quot;
                      </p>
                    </div>

                    <div className="pt-2 border-t border-line/60">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-fg-3 block mb-1.5">
                        Aspect Ratio
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(["16:9", "1:1", "9:16"] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setAspect(r)}
                            className={`flex-1 py-1 rounded-lg text-[12px] font-mono font-semibold border transition-all ${
                              aspect === r
                                ? "bg-accent text-[var(--accent-fg)] border-accent"
                                : "bg-bg-1 border-line text-fg-2 hover:text-fg-0"
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-[11px] text-fg-3">
                      <span>Engine: {activeImage.model}</span>
                      <span className="text-accent font-semibold">1 Credit</span>
                    </div>

                    <Link
                      href="/register"
                      className="w-full inline-flex items-center justify-center gap-2 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[13px] py-2.5 rounded-xl shadow-md shadow-accent/25 transition-transform active:scale-95"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate with this Preset</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

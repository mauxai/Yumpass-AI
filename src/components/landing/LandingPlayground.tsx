"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Wand2, Video, Image as ImageIcon, Sliders, Play, RefreshCw, ArrowRight, Check, Eye } from "lucide-react";

interface PromptPreset {
  id: string;
  category: "image" | "video" | "edit";
  title: string;
  prompt: string;
  model: string;
  aspect: string;
  previewUrl: string;
  beforeUrl?: string;
  stats: { steps: number; time: string; res: string };
}

const PRESETS: PromptPreset[] = [
  {
    id: "cyberpunk",
    category: "image",
    title: "Cyberpunk Metropolis",
    prompt: "Cyberpunk neon street at twilight with rain reflections, holographic koi fish, and volumetric haze, 8k resolution, cinematic lighting",
    model: "Flux.1 Ultra / Gemini Pro",
    aspect: "16:9",
    previewUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80",
    stats: { steps: 30, time: "3.2s", res: "3840 × 2160" },
  },
  {
    id: "nordic",
    category: "image",
    title: "Nordic Glass Sanctuary",
    prompt: "Hyper-realistic architectural glass villa nestled in snow-dusted pine forest under emerald aurora borealis, architectural digest, warm hearth glow",
    model: "SDXL Turbo HQ",
    aspect: "16:9",
    previewUrl: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
    stats: { steps: 35, time: "2.8s", res: "3840 × 2160" },
  },
  {
    id: "cinema-panther",
    category: "video",
    title: "Jungle Wildlife Motion",
    prompt: "Cinematic 60fps tracking shot of a black jaguar stepping across mossy stone in mist-shrouded rainforest, dynamic camera pan, 4K depth of field",
    model: "Yumpass VideoV2",
    aspect: "16:9",
    previewUrl: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1200&q=80",
    stats: { steps: 50, time: "6.4s", res: "3840 × 2160 (60fps)" },
  },
  {
    id: "inpaint-portrait",
    category: "edit",
    title: "Generative Fill & Inpaint",
    prompt: "Smart object removal and lighting restyle: seamlessly erase background clutter and replace with minimal studio gradient",
    model: "Magic Inpaint Pro",
    aspect: "1:1",
    previewUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80",
    beforeUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=40&blur=20",
    stats: { steps: 25, time: "1.9s", res: "2048 × 2048" },
  },
  {
    id: "product-watch",
    category: "image",
    title: "Luxury Product Studio",
    prompt: "Commercial luxury timepiece resting on black obsidian stone with pristine water droplets, soft dramatic rim lighting, macro photography",
    model: "Gemini 3 Pro Vision",
    aspect: "1:1",
    previewUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80",
    stats: { steps: 28, time: "2.4s", res: "2048 × 2048" },
  },
];

export function LandingPlayground() {
  const [activeTab, setActiveTab] = useState<"all" | "image" | "video" | "edit">("all");
  const [selectedPreset, setSelectedPreset] = useState<PromptPreset>(PRESETS[0]);
  const [customPrompt, setCustomPrompt] = useState<string>(PRESETS[0].prompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(100);
  const [aspect, setAspect] = useState(PRESETS[0].aspect);
  const [showBefore, setShowBefore] = useState(false);

  const filteredPresets = activeTab === "all"
    ? PRESETS
    : PRESETS.filter((p) => p.category === activeTab);

  const selectPreset = (p: PromptPreset) => {
    setSelectedPreset(p);
    setCustomPrompt(p.prompt);
    setAspect(p.aspect);
    setShowBefore(false);
  };

  const handleSimulateGenerate = () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setProgress(15);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            setProgress(100);
          }, 300);
          return 95;
        }
        return prev + 20;
      });
    }, 180);
  };

  return (
    <section id="playground" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line bg-bg-1 text-fg-2 text-[12px] font-semibold mb-4">
            <Wand2 className="w-3.5 h-3.5 text-accent" />
            <span>Interactive Studio Sandbox</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-fg-0 tracking-tight mb-4">
            Experience the AI Canvas in Real-Time
          </h2>
          <p className="text-fg-2 text-base sm:text-lg">
            Choose a creative direction below, tweak the natural language instructions, and inspect high-fidelity generation in action.
          </p>
        </div>

        {/* Playground Container Card */}
        <div className="bg-bg-1 border border-line-2 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm">
          {/* Top Control Bar */}
          <div className="border-b border-line px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-bg-2/50">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-bg-0 border border-line rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "all" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
                }`}
              >
                All Modes
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("image")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "image" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Text to Image</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("video")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "video" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>AI Video</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeTab === "edit" ? "bg-accent text-[var(--accent-fg)]" : "text-fg-2 hover:text-fg-0"
                }`}
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Inpaint &amp; Fill</span>
              </button>
            </div>

            {/* Model & Aspect Ratio Pills */}
            <div className="flex items-center gap-2 text-[12px]">
              <span className="hidden sm:inline text-fg-3 font-medium">Model:</span>
              <span className="px-2.5 py-1 rounded-md bg-bg-3 border border-line text-fg-1 font-mono text-[11px]">
                {selectedPreset.model}
              </span>
              <div className="flex items-center gap-1 bg-bg-0 border border-line p-0.5 rounded-lg">
                {(["16:9", "1:1", "9:16"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAspect(r)}
                    className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                      aspect === r ? "bg-accent text-[var(--accent-fg)] font-bold" : "text-fg-3 hover:text-fg-1"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preset Prompts Selector Strip */}
          <div className="px-5 py-3 border-b border-line bg-bg-0/60 overflow-x-auto scrollbar-none flex items-center gap-2">
            <span className="text-[12px] text-fg-3 font-medium whitespace-nowrap mr-1">Presets:</span>
            {filteredPresets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                  selectedPreset.id === p.id
                    ? "bg-accent/15 border border-accent/40 text-accent font-semibold shadow-sm"
                    : "bg-bg-1 border border-line text-fg-2 hover:text-fg-0 hover:bg-bg-2"
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>

          {/* Main Playground Workspace (Prompt Bar + Canvas) */}
          <div className="p-5 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Prompt & Control Column */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <label className="text-[12px] font-semibold text-fg-1 flex items-center justify-between">
                  <span>Prompt Instruction</span>
                  <span className="text-fg-3 text-[11px] font-normal">Natural Language Vision</span>
                </label>
                <div className="relative">
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    rows={4}
                    className="w-full rounded-xl bg-bg-0 border border-line p-3.5 text-fg-0 text-[13px] leading-relaxed focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-none transition-all"
                    placeholder="Describe what you want to generate in full cinematic detail..."
                  />
                  <div className="absolute right-3 bottom-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomPrompt(selectedPreset.prompt)}
                      title="Reset prompt"
                      className="p-1.5 rounded-md hover:bg-bg-2 text-fg-3 hover:text-fg-1 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Meta Parameters Panel */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-bg-0 border border-line text-center">
                <div>
                  <div className="text-[10px] text-fg-3 uppercase tracking-wider">Inference</div>
                  <div className="text-[13px] font-bold text-fg-0 mt-0.5">{selectedPreset.stats.time}</div>
                </div>
                <div className="border-x border-line">
                  <div className="text-[10px] text-fg-3 uppercase tracking-wider">Diffusion Steps</div>
                  <div className="text-[13px] font-bold text-fg-0 mt-0.5">{selectedPreset.stats.steps}</div>
                </div>
                <div>
                  <div className="text-[10px] text-fg-3 uppercase tracking-wider">Resolution</div>
                  <div className="text-[13px] font-bold text-fg-0 mt-0.5 truncate">{selectedPreset.stats.res}</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleSimulateGenerate}
                  disabled={isGenerating}
                  className="w-full inline-flex items-center justify-center gap-2 bg-accent hover:brightness-110 text-[var(--accent-fg)] font-bold text-[14px] h-12 rounded-xl shadow-md shadow-accent/25 transition-all cursor-pointer disabled:opacity-75"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating Latents ({progress}%)...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 fill-current/30" />
                      <span>Generate Sample</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between text-[12px] text-fg-3 px-1">
                  <span>Cost: <strong className="text-fg-1">1 Credit</strong></span>
                  <Link href="/register" className="text-accent hover:underline inline-flex items-center gap-1 font-semibold">
                    <span>Unlock Studio Full Mode</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Canvas Output Preview */}
            <div className="lg:col-span-7">
              <div className="relative rounded-xl overflow-hidden border border-line bg-bg-0 aspect-video flex items-center justify-center group shadow-inner">
                {/* Simulated Generation Overlay */}
                {isGenerating && (
                  <div className="absolute inset-0 z-20 bg-bg-0/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-accent/20 border border-accent/40 flex items-center justify-center mb-4">
                      <Sparkles className="w-7 h-7 text-accent animate-pulse" />
                    </div>
                    <div className="text-[15px] font-bold text-fg-0 mb-2">Synthesizing High-Res Output</div>
                    <div className="w-64 max-w-full h-2 rounded-full bg-bg-2 overflow-hidden mb-3">
                      <div
                        className="h-full bg-accent transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-[12px] text-fg-2 font-mono">
                      Diffusion steps: {Math.floor((progress / 100) * selectedPreset.stats.steps)} / {selectedPreset.stats.steps}
                    </p>
                  </div>
                )}

                {/* Canvas Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={showBefore && selectedPreset.beforeUrl ? selectedPreset.beforeUrl : selectedPreset.previewUrl}
                  alt={selectedPreset.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />

                {/* Floating Aspect Pill Badge */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-bg-0/80 backdrop-blur-md border border-line text-[11px] font-mono text-fg-1">
                  {aspect} • {selectedPreset.category.toUpperCase()}
                </div>

                {/* Before / After toggle if applicable */}
                {selectedPreset.beforeUrl && (
                  <button
                    type="button"
                    onClick={() => setShowBefore((v) => !v)}
                    className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-bg-0/90 backdrop-blur-md border border-line text-[12px] font-semibold text-fg-1 hover:text-accent transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showBefore ? "Showing: Before" : "Compare: Before/After"}</span>
                  </button>
                )}

                {/* Fullscreen / Open in Studio Pill */}
                <div className="absolute bottom-3 right-3 opacity-90 group-hover:opacity-100 transition-opacity">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-0/90 backdrop-blur-md border border-line hover:border-accent text-[12px] font-semibold text-fg-1 hover:text-accent transition-colors shadow-md"
                  >
                    <span>Remix in Studio</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import {
  STYLE_PRESETS,
  ASPECT_RATIO_OPTIONS,
  SURPRISE_PROMPTS,
  type StylePreset,
  type AspectRatioOption,
} from "./stylePresets";

export type ImageModelInfo = {
  dbId: string;
  id: string;
  name: string;
  provider: string;
  creditCost: number;
  isDefault: boolean;
  notes?: string;
  aspectRatios: string[];
};

export type GenerateImageFormValues = {
  prompt: string;
  aiModelId: string;
  aspectRatio: "1:1" | "16:9" | "9:16";
};

interface ImagePromptBarProps {
  models: ImageModelInfo[];
  generating: boolean;
  onGenerate: (values: GenerateImageFormValues) => Promise<void>;
  userCredits: number;
  externalPrompt?: string;
  onExternalPromptLoaded?: () => void;
}

const ENHANCEMENT_DESCRIPTORS = [
  "photorealistic, 8k resolution, cinematic lighting, volumetric atmosphere, octane render quality",
  "exquisite studio portrait, natural textures, warm rim light, sharp focus, award-winning photography",
  "hyper-detailed digital art, rich color palette, dramatic highlights, masterpieces, highly trending",
  "dramatic natural daylight, high visual fidelity, photorealistic depth, realistic shadows",
  "ultra-high-definition, masterwork composition, Unreal Engine 5 render, global illumination",
];

export function ImagePromptBar({
  models,
  generating,
  onGenerate,
  userCredits,
  externalPrompt,
  onExternalPromptLoaded,
}: ImagePromptBarProps) {
  const [prompt, setPrompt] = useState("");
  const defaultModel = models.find((m) => m.isDefault) || models[0];
  const [selectedModelId, setSelectedModelId] = useState(defaultModel?.dbId || "");
  const [selectedRatio, setSelectedRatio] = useState<AspectRatioOption>(ASPECT_RATIO_OPTIONS[0]);
  const [selectedStyle, setSelectedStyle] = useState<StylePreset | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync default model when models load
  useEffect(() => {
    if (models.length > 0 && !selectedModelId) {
      const def = models.find((m) => m.isDefault) || models[0];
      setSelectedModelId(def.dbId);
    }
  }, [models, selectedModelId]);

  // Support Remix / External prompt loading
  useEffect(() => {
    if (externalPrompt) {
      setPrompt(externalPrompt);
      textareaRef.current?.focus();
      onExternalPromptLoaded?.();
    }
  }, [externalPrompt, onExternalPromptLoaded]);

  const currentModel = models.find((m) => m.dbId === selectedModelId) || defaultModel;
  const cost = currentModel?.creditCost ?? 1;
  const hasEnoughCredits = userCredits >= cost;
  const canGenerate = prompt.trim().length > 0 && !generating && hasEnoughCredits;

  function handleEnhance() {
    if (!prompt.trim() || isEnhancing) return;
    setIsEnhancing(true);
    const randomDesc =
      ENHANCEMENT_DESCRIPTORS[Math.floor(Math.random() * ENHANCEMENT_DESCRIPTORS.length)];
    setPrompt((prev) => `${prev.trim()}, ${randomDesc}`);
    setTimeout(() => setIsEnhancing(false), 1200);
  }

  function handleSurpriseMe() {
    const randomItem = SURPRISE_PROMPTS[Math.floor(Math.random() * SURPRISE_PROMPTS.length)];
    setPrompt(randomItem.prompt);
    if (randomItem.styleId) {
      const matchingStyle = STYLE_PRESETS.find((s) => s.id === randomItem.styleId);
      if (matchingStyle) {
        setSelectedStyle(matchingStyle);
      }
    }
    textareaRef.current?.focus();
  }

  function handleToggleStyle(style: StylePreset) {
    if (selectedStyle?.id === style.id) {
      setSelectedStyle(null);
    } else {
      setSelectedStyle(style);
    }
  }

  // Handle Ctrl+Enter / Cmd+Enter hotkey
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (canGenerate) {
        submitGeneration();
      }
    }
  }

  function submitGeneration() {
    if (!canGenerate) return;

    let finalPrompt = prompt.trim();
    if (selectedStyle && !finalPrompt.toLowerCase().includes(selectedStyle.name.toLowerCase())) {
      finalPrompt = `${finalPrompt}, ${selectedStyle.promptSuffix}`;
    }

    onGenerate({
      prompt: finalPrompt,
      aiModelId: currentModel?.dbId || "",
      aspectRatio: selectedRatio.apiRatio,
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitGeneration();
  }

  return (
    <div className="bg-bg-1 border border-line-2 rounded-2xl p-4 md:p-6 shadow-sm flex flex-col gap-5">
      {/* Studio Header / Model Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <h2 className="text-[14px] font-bold tracking-tight text-fg-0">Creative Console</h2>
          </div>
          <p className="text-[11px] text-fg-3 mt-0.5">Configure prompt, aesthetic presets & render model</p>
        </div>

        {/* Model Selector Pill */}
        <div className="flex items-center gap-2">
          <label className="text-[11px] font-semibold text-fg-3 uppercase tracking-wider flex items-center gap-1">
            <Icon name="cpu" size={12} className="text-accent" />
            Model:
          </label>
          <div className="relative">
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              disabled={generating || models.length === 0}
              className="bg-bg-2 border border-line-2 hover:border-accent-line rounded-xl px-3 py-1.5 text-[12px] font-medium text-fg-0 focus:outline-none focus:border-accent cursor-pointer disabled:opacity-50 transition-colors shadow-sm"
            >
              {models.map((m) => (
                <option key={m.dbId} value={m.dbId}>
                  {m.name} ({m.creditCost} cr){m.isDefault ? " ★" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Prompt Input Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-semibold text-fg-1 flex items-center gap-1.5">
              <Icon name="wand" size={13} className="text-accent" />
              <span>Prompt Description</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSurpriseMe}
                disabled={generating}
                className="text-[11px] text-accent hover:text-accent/80 font-medium inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                title="Generate an inspirational creative prompt"
              >
                <Icon name="sparkles" size={12} />
                <span>Surprise Me</span>
              </button>
            </div>
          </div>

          <div className="relative bg-bg-2 border border-line-2 rounded-2xl p-3.5 focus-within:border-accent-line focus-within:ring-2 focus-within:ring-accent/10 transition-all shadow-sm">
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={generating}
              rows={4}
              placeholder="Describe your creative vision in vivid detail... (e.g. A solitary cybernetic samurai gazing across a neon Tokyo skyline in rain, dramatic cinematic volumetric light)"
              className="w-full bg-transparent border-0 outline-none text-fg-0 text-[13px] md:text-[14px] placeholder:text-fg-4 resize-none leading-relaxed"
            />

            {/* Prompt bar footer with actions & hotkey hints */}
            <div className="flex items-center justify-between pt-2.5 border-t border-line/40 mt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleEnhance}
                  disabled={generating || !prompt.trim()}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all ${
                    isEnhancing
                      ? "bg-accent text-white"
                      : "bg-accent/10 hover:bg-accent/20 text-accent border border-accent/25"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                  title="Enhance prompt with professional visual descriptors"
                >
                  <Icon name="sparkles" size={12} className={isEnhancing ? "animate-spin" : ""} />
                  <span>{isEnhancing ? "Enhanced!" : "Enhance"}</span>
                </button>

                <span className="hidden sm:inline text-[11px] text-fg-4">
                  Press <kbd className="px-1.5 py-0.5 rounded bg-bg-3 border border-line-2 text-[10px] mono">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-bg-3 border border-line-2 text-[10px] mono">Enter</kbd> to render
                </span>
              </div>

              <span className="text-[11px] text-fg-4 mono">{prompt.length} / 5000</span>
            </div>
          </div>
        </div>

        {/* Visual Style Presets Carousel / Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-fg-1 flex items-center gap-1.5">
              <Icon name="palette" size={13} className="text-accent" />
              <span>Aesthetic Style Presets</span>
            </span>
            {selectedStyle && (
              <button
                type="button"
                onClick={() => setSelectedStyle(null)}
                className="text-[11px] text-fg-3 hover:text-fg-0 transition-colors"
              >
                Clear style
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1">
            {STYLE_PRESETS.map((style) => {
              const isSelected = selectedStyle?.id === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => handleToggleStyle(style)}
                  disabled={generating}
                  className={`relative p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between overflow-hidden group ${
                    isSelected
                      ? "border-accent bg-accent/10 shadow-sm ring-1 ring-accent"
                      : "border-line-2 bg-bg-2 hover:bg-bg-3 hover:border-accent/40"
                  }`}
                >
                  {/* Subtle gradient backdrop */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${style.gradient} opacity-40 group-hover:opacity-70 transition-opacity`}
                  />

                  <div className="relative z-10 flex items-center justify-between w-full">
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${style.iconBg}`}
                    >
                      {style.badge}
                    </span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-accent text-[var(--accent-fg)] flex items-center justify-center text-[10px] font-bold shadow-sm">
                        ✓
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 mt-2">
                    <div className="text-[12px] font-semibold text-fg-0 truncate">{style.name}</div>
                    <div className="text-[10px] text-fg-3 line-clamp-1 mt-0.5">{style.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Aspect Ratio Selector with Visual Frames */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-fg-1 flex items-center gap-1.5">
              <Icon name="crop" size={13} className="text-accent" />
              <span>Aspect Ratio</span>
            </span>
            <span className="text-[11px] text-fg-4 mono">{selectedRatio.dimensions}</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {ASPECT_RATIO_OPTIONS.map((ratio) => {
              const isSelected = selectedRatio.id === ratio.id;
              return (
                <button
                  key={ratio.id}
                  type="button"
                  onClick={() => setSelectedRatio(ratio)}
                  disabled={generating}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-center ${
                    isSelected
                      ? "border-accent bg-accent/10 shadow-sm ring-1 ring-accent text-accent"
                      : "border-line-2 bg-bg-2 hover:bg-bg-3 text-fg-2 hover:text-fg-0"
                  }`}
                  title={`${ratio.name} (${ratio.description})`}
                >
                  {/* Miniature Visual Aspect Ratio Frame */}
                  <div className="w-7 h-7 flex items-center justify-center">
                    <div
                      className={`border-2 rounded-[3px] transition-colors ${
                        isSelected ? "border-accent bg-accent/20" : "border-fg-4/60"
                      }`}
                      style={{
                        width: `${Math.round((ratio.widthPercent / 100) * 20)}px`,
                        height: `${Math.round((ratio.heightPercent / 100) * 20)}px`,
                      }}
                    />
                  </div>

                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold mono leading-none">{ratio.label}</span>
                    <span className="text-[9px] text-fg-4 mt-0.5">{ratio.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cost Breakdown & Primary Generate CTA */}
        <div className="pt-3 border-t border-line-2 space-y-3">
          <div className="flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-2 text-fg-3">
              <span>Required:</span>
              <span className="font-semibold text-fg-1 mono bg-bg-2 px-2 py-0.5 rounded border border-line-2">
                {cost} credit{cost > 1 ? "s" : ""}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-fg-3">Balance:</span>
              <span
                className={`font-semibold mono px-2 py-0.5 rounded ${
                  hasEnoughCredits
                    ? "text-accent bg-accent/10 border border-accent/20"
                    : "text-[var(--danger)] bg-red-500/10 border border-red-500/20"
                }`}
              >
                {userCredits} credits
              </span>
            </div>
          </div>

          {!hasEnoughCredits && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-[11px] flex items-center justify-between">
              <span>You don&apos;t have enough credits for this model.</span>
              <Link href="/billing" className="font-semibold underline ml-2">
                Top up now
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={!canGenerate}
            className="w-full h-11 px-6 rounded-xl bg-gradient-to-r from-accent to-purple-600 hover:from-accent/90 hover:to-purple-600/90 text-white font-semibold text-[13px] flex items-center justify-center gap-2 shadow-lg shadow-accent/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            <Icon
              name="sparkles"
              size={16}
              className={generating ? "animate-spin" : "drop-shadow"}
            />
            <span>
              {generating
                ? "Synthesizing AI Artwork..."
                : `Generate Image (${cost} cr)`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";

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
}

const INSPIRATION_CHIPS = [
  "Futuristic sports car in neon rain, 8k photorealistic",
  "Studio portrait of an elderly watchmaker, dramatic rim lighting",
  "Whimsical watercolor fairy cottage in a misty forest",
  "3D animated fluffy baby red panda, cinematic depth of field",
  "Cozy retro coffee shop interior on a rainy afternoon, warm ambient glow",
];

const ENHANCEMENT_DESCRIPTORS = [
  "photorealistic, 8k resolution, cinematic lighting, volumetric atmosphere, octane render quality",
  "exquisite studio portrait, natural textures, warm rim light, sharp focus, award-winning photography",
  "hyper-detailed digital art, rich color palette, dramatic highlights, masterpieces, highly trending",
  "dramatic natural daylight, high visual fidelity, photorealistic depth, realistic shadows",
];

export function ImagePromptBar({
  models,
  generating,
  onGenerate,
  userCredits,
}: ImagePromptBarProps) {
  const [prompt, setPrompt] = useState("");
  const defaultModel = models.find((m) => m.isDefault) || models[0];
  const [selectedModelId, setSelectedModelId] = useState(defaultModel?.dbId || "");
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");

  const currentModel = models.find((m) => m.dbId === selectedModelId) || defaultModel;
  const cost = currentModel?.creditCost ?? 1;
  const hasEnoughCredits = userCredits >= cost;
  const canGenerate = prompt.trim().length > 0 && !generating && hasEnoughCredits;

  function handleEnhance() {
    if (!prompt.trim()) return;
    const randomDesc =
      ENHANCEMENT_DESCRIPTORS[Math.floor(Math.random() * ENHANCEMENT_DESCRIPTORS.length)];
    setPrompt((prev) => `${prev.trim()}, ${randomDesc}`);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canGenerate) return;

    await onGenerate({
      prompt: prompt.trim(),
      aiModelId: currentModel?.dbId || "",
      aspectRatio,
    });
  }

  return (
    <div className="bg-bg-1 border border-line-2 rounded-2xl p-4 md:p-6 shadow-sm">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Top Controls Row: Model Selector & Aspect Ratio */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line-2">
          {/* Dynamic Model Selector (Configured in Admin) */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-fg-3 uppercase tracking-wider flex items-center gap-1.5">
              <Icon name="cpu" size={13} className="text-accent" />
              AI Model:
            </span>
            <div className="relative">
              <select
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                disabled={generating || models.length === 0}
                className="bg-bg-2 border border-line-2 rounded-lg px-3 py-1.5 text-[12px] font-medium text-fg-0 focus:outline-none focus:border-accent-line cursor-pointer disabled:opacity-50"
              >
                {models.map((m) => (
                  <option key={m.dbId} value={m.dbId}>
                    {m.name} ({m.creditCost} credit{m.creditCost > 1 ? "s" : ""}){m.isDefault ? " ★ Default" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-fg-3 uppercase tracking-wider mr-1">
              Aspect:
            </span>
            {(
              [
                { id: "1:1", label: "1:1", desc: "Square" },
                { id: "16:9", label: "16:9", desc: "Landscape" },
                { id: "9:16", label: "9:16", desc: "Portrait" },
              ] as const
            ).map((ratio) => (
              <button
                key={ratio.id}
                type="button"
                onClick={() => setAspectRatio(ratio.id)}
                disabled={generating}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                  aspectRatio === ratio.id
                    ? "bg-accent text-[var(--accent-fg)] shadow-sm"
                    : "bg-bg-2 text-fg-2 hover:text-fg-0 border border-line-2"
                }`}
                title={ratio.desc}
              >
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt Input Textarea */}
        <div className="relative bg-bg-2 border border-line-2 rounded-xl p-3 focus-within:border-accent-line transition-all">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={generating}
            rows={3}
            placeholder="Describe what you want to create in detail... (e.g. A hyperrealistic futuristic sports car at night in neon rain, 8k resolution)"
            className="w-full bg-transparent border-0 outline-none text-fg-0 text-[14px] placeholder:text-fg-4 resize-none leading-relaxed"
          />

          <div className="flex items-center justify-between pt-2 border-t border-line/40 mt-1">
            {/* Quick Action: Prompt Enhancer */}
            <button
              type="button"
              onClick={handleEnhance}
              disabled={generating || !prompt.trim()}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-accent hover:opacity-80 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              title="Enhance prompt with professional photographic descriptors"
            >
              <Icon name="wand" size={12} />
              <span>Enhance Prompt</span>
            </button>

            <span className="text-[11px] text-fg-4 mono">{prompt.length} / 5000</span>
          </div>
        </div>

        {/* Inspiration Starter Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-fg-4 font-medium mr-1 flex items-center gap-1">
            <Icon name="sparkles" size={11} className="text-accent" />
            Ideas:
          </span>
          {INSPIRATION_CHIPS.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPrompt(chip)}
              disabled={generating}
              className="text-[11px] px-2.5 py-1 rounded-full bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-2 hover:text-fg-0 transition-colors truncate max-w-[260px]"
              title={chip}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Submit & Credit Notification */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-[12px] text-fg-3 flex items-center gap-1.5">
            <span>Cost:</span>
            <span className="font-semibold text-fg-1 mono">
              {cost} credit{cost > 1 ? "s" : ""}
            </span>
            <span className="text-fg-4">·</span>
            <span>Balance:</span>
            <span
              className={`font-semibold mono ${
                hasEnoughCredits ? "text-accent" : "text-[var(--danger)]"
              }`}
            >
              {userCredits} left
            </span>
          </div>

          <button
            type="submit"
            disabled={!canGenerate}
            className="h-10 px-6 inline-flex items-center gap-2 rounded-xl bg-accent text-[var(--accent-fg)] text-[13px] font-semibold hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          >
            <Icon name="sparkles" size={15} className={generating ? "animate-spin" : ""} />
            <span>
              {generating ? "Creating Image..." : `Generate (${cost} cr)`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

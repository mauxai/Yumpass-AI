"use client";
import { useState, useRef } from "react";
import { Icon } from "@/components/Icon";
import { FAL_VIDEO_MODELS } from "@/lib/fal";

export type GenerateFormValues = {
  prompt: string;
  negativePrompt?: string;
  sourceImageUrl?: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
  modelKey: string;
  duration: number;
};

interface PromptBarProps {
  generating: boolean;
  onGenerate: (values: GenerateFormValues) => Promise<void>;
  userCredits: number;
}

export function PromptBar({ generating, onGenerate, userCredits }: PromptBarProps) {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [showNegative, setShowNegative] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [modelKey, setModelKey] = useState("kling-v1-5");
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedModel = FAL_VIDEO_MODELS[modelKey] || FAL_VIDEO_MODELS["kling-v1-5"];
  const cost = selectedModel.creditCost;
  const canGenerate = prompt.trim().length > 0 && !generating && userCredits >= cost;

  // Enhance prompt with evocative motion descriptors
  function handleEnhancePrompt() {
    if (!prompt.trim()) return;
    const enhancements = [
      "cinematic dynamic camera pan, volumetric natural lighting, photorealistic details, 8k resolution, smooth motion",
      "slow-motion fluid motion, exquisite appetizing textures, macro food commercial aesthetics, warm studio glow",
      "dramatic orbital camera movement, high visual fidelity, seamless lighting transitions, hyperrealistic depth",
    ];
    const picked = enhancements[Math.floor(Math.random() * enhancements.length)];
    setPrompt((prev) => `${prev.trim()}, ${picked}`);
  }

  // Handle source image upload for Image-to-Video
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (PNG, JPEG, WebP).");
      return;
    }

    setUploadingImage(true);
    try {
      // Read as base64 data URL for instant upload
      const reader = new FileReader();
      reader.onload = () => {
        setSourceImageUrl(reader.result as string);
        setUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canGenerate) return;

    await onGenerate({
      prompt: prompt.trim(),
      negativePrompt: showNegative ? negativePrompt.trim() : undefined,
      sourceImageUrl: sourceImageUrl || undefined,
      aspectRatio,
      modelKey,
      duration: selectedModel.durations[0] || 5,
    });
  }

  return (
    <div className="bg-bg-1 border border-line rounded-xl p-4 lg:p-5 shadow-sm">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Model & Aspect Ratio Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
          {/* Model Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-fg-3 uppercase tracking-wider">AI Model:</span>
            <select
              value={modelKey}
              onChange={(e) => setModelKey(e.target.value)}
              disabled={generating}
              aria-label="AI Model"
              className="bg-bg-2 border border-line rounded-lg px-3 py-1.5 text-xs font-medium text-fg-0 focus:outline-none focus:ring-1 focus:ring-accent"
            >
              {Object.entries(FAL_VIDEO_MODELS).map(([key, def]) => (
                <option key={key} value={key}>
                  {def.name} ({def.creditCost} credits)
                </option>
              ))}
            </select>
          </div>

          {/* Aspect Ratio Switcher */}
          <div className="flex items-center gap-1 bg-bg-2 p-1 rounded-lg border border-line">
            {(["16:9", "9:16", "1:1"] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspectRatio(ratio)}
                disabled={generating}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                  aspectRatio === ratio
                    ? "bg-bg-0 text-fg-0 shadow-sm"
                    : "text-fg-2 hover:text-fg-0"
                }`}
              >
                {ratio === "16:9" ? "16:9 Landscape" : ratio === "9:16" ? "9:16 Reel" : "1:1 Square"}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt Input Area */}
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={generating}
            rows={3}
            placeholder={
              sourceImageUrl
                ? "Describe motion, camera movement, and atmosphere to animate your image..."
                : "Describe your scene in detail (e.g., A gourmet burger with melting cheese sizzling under warm studio lighting, 4k cinematic slow motion)..."
            }
            className="w-full bg-bg-2 border border-line rounded-lg p-3.5 text-sm text-fg-0 placeholder:text-fg-3 focus:outline-none focus:ring-1 focus:ring-accent resize-none transition"
          />

          <div className="absolute right-2.5 bottom-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleEnhancePrompt}
              disabled={generating || !prompt.trim()}
              title="Enhance prompt with cinematic motion keywords"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-bg-1 border border-line text-xs font-medium text-fg-2 hover:text-fg-0 hover:bg-bg-3 transition disabled:opacity-50"
            >
              <Icon name="wand" size={13} />
              <span>Enhance</span>
            </button>
          </div>
        </div>

        {/* Negative Prompt Toggle */}
        <div>
          <button
            type="button"
            onClick={() => setShowNegative(!showNegative)}
            className="text-xs text-fg-2 hover:text-fg-0 flex items-center gap-1 transition"
          >
            <Icon name={showNegative ? "arrowLeft" : "plus"} size={11} />
            <span>{showNegative ? "Hide negative prompt" : "+ Add negative prompt"}</span>
          </button>
          {showNegative && (
            <input
              type="text"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="blur, distortion, static, low quality, artifacts, watermark..."
              className="mt-2 w-full bg-bg-2 border border-line rounded-lg px-3 py-2 text-xs text-fg-0 placeholder:text-fg-3 focus:outline-none focus:ring-1 focus:ring-accent"
            />
          )}
        </div>

        {/* Image-to-Video Upload Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-line">
          <div className="flex items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />

            {sourceImageUrl ? (
              <div className="relative group w-14 h-14 rounded-lg overflow-hidden border border-line shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sourceImageUrl} alt="Source" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setSourceImageUrl(null)}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs transition"
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={generating || uploadingImage || !selectedModel.supportsI2V}
                className="flex items-center gap-2 px-3 py-2 bg-bg-2 border border-line rounded-lg text-xs font-medium text-fg-1 hover:bg-bg-3 hover:text-fg-0 transition disabled:opacity-50"
              >
                <Icon name="upload" size={14} />
                <span>{uploadingImage ? "Uploading..." : "Animate an Image (I2V)"}</span>
              </button>
            )}

            {sourceImageUrl && (
              <span className="text-xs text-fg-2">
                Image loaded for animation. Click image to remove.
              </span>
            )}
          </div>

          {/* Action Button & Cost Badge */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs font-semibold text-fg-1">Cost: {cost} credits</span>
              <div className="text-[11px] text-fg-3">Balance: {userCredits}</div>
            </div>

            <button
              type="submit"
              disabled={!canGenerate}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-[var(--accent-fg)] text-xs font-semibold hover:opacity-90 transition shadow disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Icon name="film" size={14} />
                  <span>Generate Video</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

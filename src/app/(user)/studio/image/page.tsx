"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { toast } from "@/lib/toast";
import {
  ImagePromptBar,
  type ImageModelInfo,
  type GenerateImageFormValues,
} from "@/components/image-studio/ImagePromptBar";
import {
  ImageGallery,
  type ImageGalleryItem,
} from "@/components/image-studio/ImageGallery";
import { GenerationLoadingCard } from "@/components/image-studio/GenerationLoadingCard";
import { ImageLightbox } from "@/components/image-studio/ImageLightbox";
import { SURPRISE_PROMPTS } from "@/components/image-studio/stylePresets";

export default function ImageStudioPage() {
  const [generating, setGenerating] = useState(false);
  const [generatingInfo, setGeneratingInfo] = useState<{
    prompt: string;
    modelName: string;
    aspectRatio: string;
  } | null>(null);

  const [models, setModels] = useState<ImageModelInfo[]>([]);
  const [gallery, setGallery] = useState<ImageGalleryItem[]>([]);
  const [activeImage, setActiveImage] = useState<ImageGalleryItem | null>(null);
  const [lightboxImage, setLightboxImage] = useState<ImageGalleryItem | null>(null);
  const [userCredits, setUserCredits] = useState<number>(10);
  const [remixPrompt, setRemixPrompt] = useState<string>("");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    Promise.all([fetchModels(), fetchGallery(), fetchCredits()]);
  }, []);

  async function fetchModels() {
    try {
      const res = await fetch("/api/v1/image/models");
      if (res.ok) {
        const data = await res.json();
        setModels(data.models || []);
      }
    } catch (err) {
      console.error("Failed to load image models:", err);
    }
  }

  async function fetchGallery() {
    try {
      const res = await fetch("/api/v1/image/gallery?limit=40");
      if (res.ok) {
        const data = await res.json();
        setGallery(data.items || []);
        if (data.items?.length && !activeImage) {
          setActiveImage(data.items[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load gallery:", err);
    }
  }

  async function fetchCredits() {
    try {
      const res = await fetch("/api/v1/user/credits");
      if (res.ok) {
        const data = await res.json();
        setUserCredits(
          data.creditsRemaining ?? Math.max(0, data.creditsTotal - data.creditsUsed),
        );
        return;
      }
      const pRes = await fetch("/api/v1/user/profile");
      if (pRes.ok) {
        const pData = await pRes.json();
        if (pData.user) {
          setUserCredits(
            Math.max(0, pData.user.creditsTotal - pData.user.creditsUsed),
          );
        }
      }
    } catch {
      // Fallback credit value
    }
  }

  async function handleGenerate(values: GenerateImageFormValues) {
    const selectedModel = models.find((m) => m.dbId === values.aiModelId);
    setGeneratingInfo({
      prompt: values.prompt,
      modelName: selectedModel?.name || "AI Engine",
      aspectRatio: values.aspectRatio,
    });
    setGenerating(true);

    const toastId = toast.loading(
      "Synthesizing your image...",
      "AI model is diffusing latent pixels and rendering composition.",
    );

    try {
      const res = await fetch("/api/v1/image/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Generation failed.");
      }

      toast.resolve(
        toastId,
        "success",
        "Image generated successfully!",
        "Your new creation has been rendered and added to the gallery.",
      );

      const newItem: ImageGalleryItem = {
        id: data.project.id,
        name: data.project.name,
        imageUrl: data.project.imageUrl,
        prompt: values.prompt,
        modelLabel: selectedModel?.name || "AI Generated",
        createdAt: data.project.createdAt || new Date().toISOString(),
      };

      setActiveImage(newItem);
      setGallery((prev) => [newItem, ...prev]);

      if (typeof data.creditsRemaining === "number") {
        setUserCredits(data.creditsRemaining);
      } else {
        fetchCredits();
      }
    } catch (err: any) {
      toast.resolve(
        toastId,
        "error",
        "Generation failed",
        err.message || "An unexpected error occurred during rendering.",
      );
    } finally {
      setGenerating(false);
      setGeneratingInfo(null);
    }
  }

  function handleDownloadActive() {
    if (!activeImage) return;
    const a = document.createElement("a");
    a.href = activeImage.imageUrl;
    a.download = `${activeImage.name.replace(/[^a-z0-9]/gi, "_").toLowerCase() || "ai_image"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success("Downloading image in original resolution");
  }

  function handleCopyActivePrompt() {
    if (!activeImage) return;
    navigator.clipboard.writeText(activeImage.prompt);
    setCopiedPrompt(true);
    toast.success("Prompt copied to clipboard");
    setTimeout(() => setCopiedPrompt(false), 2000);
  }

  function handleRemix(item: ImageGalleryItem) {
    setRemixPrompt(item.prompt);
    setActiveImage(item);
    // Smooth scroll to the prompt console on mobile
    if (typeof window !== "undefined") {
      const el = document.getElementById("console");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto select-none">
      {/* Studio Navigation & Creative Suite Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-bg-1 border border-line-2 rounded-2xl p-2.5 sm:p-3 shadow-xs">
        {/* Breadcrumb & Studio Mode Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
          <Link
            href="/studio/image"
            className="px-3.5 py-1.5 rounded-xl bg-accent text-[var(--accent-fg)] text-[12px] font-semibold flex items-center gap-2 shadow-xs shrink-0"
          >
            <Icon name="image" size={13} />
            <span>Image Studio</span>
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          </Link>

          <Link
            href="/projects"
            className="px-3.5 py-1.5 rounded-xl text-fg-2 hover:text-fg-0 hover:bg-bg-2 text-[12px] font-medium flex items-center gap-2 transition-colors shrink-0"
            title="Open Canvas Photo Editor"
          >
            <Icon name="brush" size={13} />
            <span>Canvas Editor</span>
          </Link>

          <Link
            href="/studio/video"
            className="px-3.5 py-1.5 rounded-xl text-fg-2 hover:text-fg-0 hover:bg-bg-2 text-[12px] font-medium flex items-center gap-2 transition-colors shrink-0"
            title="Open AI Video Generation Studio"
          >
            <Icon name="film" size={13} />
            <span>Video Studio</span>
          </Link>

          <Link
            href="/gallery"
            className="px-3.5 py-1.5 rounded-xl text-fg-2 hover:text-fg-0 hover:bg-bg-2 text-[12px] font-medium flex items-center gap-2 transition-colors shrink-0"
            title="Browse all creations across projects"
          >
            <Icon name="grid" size={13} />
            <span>Creations Vault</span>
          </Link>
        </div>

        {/* Quick In-Page Anchors & Credit Summary */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
          <a
            href="#console"
            className="px-2.5 py-1 rounded-lg text-fg-3 hover:text-fg-0 hover:bg-bg-2 text-[11px] font-medium transition-colors hidden md:inline-flex items-center gap-1"
          >
            <Icon name="wand" size={12} />
            <span>Console</span>
          </a>

          <a
            href="#gallery"
            className="px-2.5 py-1 rounded-lg text-fg-3 hover:text-fg-0 hover:bg-bg-2 text-[11px] font-medium transition-colors hidden md:inline-flex items-center gap-1"
          >
            <Icon name="history" size={12} />
            <span>Creations</span>
          </a>

          <div className="h-4 w-px bg-line-2 hidden md:block" />

          <div className="px-3 py-1 rounded-xl bg-bg-2 border border-line-2 flex items-center gap-2 text-[11px]">
            <span className="text-fg-3">Balance:</span>
            <span className="font-semibold text-accent mono">{userCredits} cr</span>
          </div>

          <Link
            href="/billing"
            className="h-7 px-3 inline-flex items-center gap-1.5 rounded-lg bg-accent text-[var(--accent-fg)] hover:opacity-90 text-[11px] font-semibold transition-opacity shadow-xs"
          >
            <Icon name="credit" size={12} />
            <span>Top up</span>
          </Link>
        </div>
      </div>

      {/* Main Pro Split-Pane Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Studio Control Dock (Col 5) */}
        <div id="console" className="lg:col-span-5 xl:col-span-5 space-y-6 scroll-mt-6">
          <ImagePromptBar
            models={models}
            generating={generating}
            onGenerate={handleGenerate}
            userCredits={userCredits}
            externalPrompt={remixPrompt}
            onExternalPromptLoaded={() => setRemixPrompt("")}
          />
        </div>

        {/* Right Column: Viewport Canvas Showcase (Col 7) */}
        <div className="lg:col-span-7 xl:col-span-7">
          {generating ? (
            <GenerationLoadingCard
              prompt={generatingInfo?.prompt || "Generating image..."}
              modelName={generatingInfo?.modelName}
              aspectRatio={generatingInfo?.aspectRatio}
            />
          ) : activeImage ? (
            <div className="bg-bg-1 border border-line-2 rounded-2xl p-4 md:p-6 shadow-sm space-y-4">
              {/* Canvas Viewport Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-fg-3 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                    <span>Canvas Preview</span>
                    <span className="text-fg-4">·</span>
                    <span className="mono text-fg-2 lowercase">{activeImage.modelLabel}</span>
                  </div>
                  <h3
                    className="text-[14px] md:text-[15px] font-semibold text-fg-0 line-clamp-1 mt-0.5"
                    title={activeImage.prompt}
                  >
                    {activeImage.prompt}
                  </h3>
                </div>

                {/* Viewport Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRemix(activeImage)}
                    className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-xl bg-accent/10 hover:bg-accent/20 border border-accent/25 text-accent text-[11px] font-semibold transition-colors"
                    title="Remix prompt into Creative Console"
                  >
                    <Icon name="sparkles" size={12} />
                    <span>Remix</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyActivePrompt}
                    className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-1 text-[11px] font-medium transition-colors"
                    title="Copy Prompt"
                  >
                    <Icon name={copiedPrompt ? "bolt" : "wand"} size={12} className={copiedPrompt ? "text-accent" : ""} />
                    <span className="hidden sm:inline">{copiedPrompt ? "Copied" : "Copy"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLightboxImage(activeImage)}
                    className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-1 text-[11px] font-medium transition-colors"
                    title="Inspect in Fullscreen Lightbox"
                  >
                    <Icon name="zoomIn" size={12} />
                    <span className="hidden sm:inline">Inspect</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadActive}
                    className="h-8 px-2.5 inline-flex items-center gap-1.5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-1 text-[11px] font-medium transition-colors"
                    title="Download original PNG"
                  >
                    <Icon name="download" size={12} />
                    <span className="hidden sm:inline">Download</span>
                  </button>

                  <Link
                    href={`/editor/${activeImage.id}`}
                    className="h-8 px-3.5 inline-flex items-center gap-1.5 rounded-xl bg-accent text-[var(--accent-fg)] text-[11px] font-semibold hover:opacity-90 transition-opacity shadow-xs"
                    title="Open in Canvas Photo Editor"
                  >
                    <Icon name="brush" size={12} />
                    <span>Canvas Editor</span>
                  </Link>
                </div>
              </div>

              {/* High-Resolution Viewport Canvas */}
              <div
                className="group relative w-full min-h-[420px] max-h-[640px] rounded-xl overflow-hidden bg-gradient-to-b from-black/60 to-black/90 border border-line-2 flex items-center justify-center p-3 cursor-zoom-in"
                onClick={() => setLightboxImage(activeImage)}
                title="Click to open Fullscreen Lightbox"
              >
                {/* Subtle checkered canvas pattern */}
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage:
                      "linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%)",
                    backgroundSize: "20px 20px",
                    backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                  }}
                />

                <img
                  src={activeImage.imageUrl}
                  alt={activeImage.prompt}
                  className="max-h-[600px] w-auto max-w-full object-contain rounded-lg shadow-2xl relative z-10 transition-transform duration-300 group-hover:scale-[1.01]"
                />

                {/* Floating click to inspect indicator on hover */}
                <div className="absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 shadow-lg">
                  <Icon name="zoomIn" size={13} />
                  <span>Click for Fullscreen View</span>
                </div>
              </div>
            </div>
          ) : (
            /* Empty Canvas State with Starter Inspiration */
            <div className="bg-bg-1 border border-line-2 rounded-2xl p-6 md:p-8 shadow-sm text-center flex flex-col items-center justify-center min-h-[440px] space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shadow-inner">
                <Icon name="sparkles" size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-fg-0">Ready to Create Something Beautiful?</h3>
                <p className="text-[13px] text-fg-3 max-w-md mx-auto">
                  Type a prompt on the left, pick an aesthetic style preset, or click any starter concept below to load it instantly.
                </p>
              </div>

              {/* Starter Inspiration Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl text-left pt-2">
                {SURPRISE_PROMPTS.slice(0, 4).map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleRemix({
                      id: `sample-${idx}`,
                      name: item.category,
                      imageUrl: "",
                      prompt: item.prompt,
                      modelLabel: "Inspiration",
                      createdAt: new Date().toISOString(),
                    })}
                    className="p-3 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 hover:border-accent/40 text-left transition-all group"
                  >
                    <div className="text-[10px] font-bold text-accent uppercase tracking-wider mb-1">
                      {item.category}
                    </div>
                    <div className="text-[12px] text-fg-1 line-clamp-2 group-hover:text-fg-0">
                      {item.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Creations Hub */}
      <div id="gallery" className="scroll-mt-6">
        <ImageGallery
          items={gallery}
          activeItemId={activeImage?.id}
          onSelect={(item) => setActiveImage(item)}
          onInspect={(item) => setLightboxImage(item)}
          onRemix={(item) => handleRemix(item)}
        />
      </div>

      {/* Fullscreen Interactive Lightbox Modal */}
      <ImageLightbox
        item={lightboxImage}
        onClose={() => setLightboxImage(null)}
        onRemix={(item) => handleRemix(item)}
      />
    </div>
  );
}

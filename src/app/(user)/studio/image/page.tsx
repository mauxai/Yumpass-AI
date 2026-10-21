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

export default function ImageStudioPage() {
  const [generating, setGenerating] = useState(false);
  const [models, setModels] = useState<ImageModelInfo[]>([]);
  const [gallery, setGallery] = useState<ImageGalleryItem[]>([]);
  const [activeImage, setActiveImage] = useState<ImageGalleryItem | null>(null);
  const [userCredits, setUserCredits] = useState<number>(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchModels(), fetchGallery(), fetchCredits()]).finally(() =>
      setLoading(false),
    );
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
      const res = await fetch("/api/v1/image/gallery?limit=30");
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
    setGenerating(true);
    const toastId = toast.loading(
      "Generating your image...",
      "Connecting to AI model to render your prompt.",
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
        "Image generated!",
        "Your new creation is ready.",
      );

      const newItem: ImageGalleryItem = {
        id: data.project.id,
        name: data.project.name,
        imageUrl: data.project.imageUrl,
        prompt: values.prompt,
        modelLabel: "AI Generated",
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
        err.message || "An unexpected error occurred.",
      );
    } finally {
      setGenerating(false);
    }
  }

  function handleDownloadActive() {
    if (!activeImage) return;
    const a = document.createElement("a");
    a.href = activeImage.imageUrl;
    a.download = `${activeImage.name.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-line-2">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <Icon name="sparkles" size={16} />
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-fg-0">
              Image Studio
            </h1>
          </div>
          <p className="text-[13px] text-fg-2 mt-1">
            Generate high-resolution images from text prompts using your configured AI models.
          </p>
        </div>

        {/* Credit Balance & Top Up */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="px-3 py-1.5 rounded-xl bg-bg-2 border border-line-2 flex items-center gap-2 text-[12px]">
            <span className="text-fg-3">Credits:</span>
            <span className="font-semibold text-accent mono">{userCredits}</span>
          </div>
          <Link
            href="/billing"
            className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-accent text-[var(--accent-fg)] text-[12px] font-medium hover:opacity-90 transition-opacity"
          >
            <Icon name="credit" size={13} />
            <span>Top up</span>
          </Link>
        </div>
      </div>

      {/* Main Prompt Bar */}
      <ImagePromptBar
        models={models}
        generating={generating}
        onGenerate={handleGenerate}
        userCredits={userCredits}
      />

      {/* Active Preview Showcase */}
      {activeImage && (
        <div className="bg-bg-1 border border-line-2 rounded-2xl p-4 md:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold text-fg-3 uppercase tracking-wider">
                Current Preview
              </span>
              <h3 className="text-[15px] font-semibold text-fg-0 line-clamp-1 mt-0.5">
                {activeImage.prompt}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadActive}
                className="h-9 px-3.5 inline-flex items-center gap-2 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-1 text-[12px] font-medium transition-colors"
              >
                <Icon name="download" size={14} />
                <span>Download</span>
              </button>

              <Link
                href={`/editor/${activeImage.id}`}
                className="h-9 px-4 inline-flex items-center gap-2 rounded-xl bg-accent text-[var(--accent-fg)] text-[12px] font-semibold hover:opacity-90 transition-opacity shadow-sm"
              >
                <Icon name="brush" size={14} />
                <span>Open in Canvas Editor</span>
              </Link>
            </div>
          </div>

          <div className="relative w-full max-h-[600px] aspect-auto rounded-xl overflow-hidden bg-black/40 border border-line-2 flex items-center justify-center p-2">
            <img
              src={activeImage.imageUrl}
              alt={activeImage.prompt}
              className="max-h-[580px] w-auto max-w-full object-contain rounded-lg shadow-md"
            />
          </div>
        </div>
      )}

      {/* History / Recent Generations Gallery */}
      <ImageGallery items={gallery} onSelect={(item) => setActiveImage(item)} />
    </div>
  );
}

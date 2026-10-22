"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { toast } from "@/lib/toast";
import type { ImageGalleryItem } from "./ImageGallery";

interface ImageLightboxProps {
  item: ImageGalleryItem | null;
  onClose: () => void;
  onRemix?: (item: ImageGalleryItem) => void;
}

export function ImageLightbox({ item, onClose, onRemix }: ImageLightboxProps) {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isCopied, setIsCopied] = useState(false);

  // Reset zoom whenever a new image is loaded
  useEffect(() => {
    setZoomLevel(1);
    setIsCopied(false);
  }, [item?.id]);

  // Handle ESC key to close modal
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "+" || e.key === "=") {
        setZoomLevel((prev) => Math.min(prev + 0.25, 3));
      } else if (e.key === "-") {
        setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));
      } else if (e.key === "0") {
        setZoomLevel(1);
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!item) return;
    document.addEventListener("keydown", handleKeyDown);
    // Prevent body background scroll while modal is open
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [item, handleKeyDown]);

  if (!item) return null;

  function handleCopyPrompt() {
    if (!item) return;
    navigator.clipboard.writeText(item.prompt);
    setIsCopied(true);
    toast.success("Prompt copied to clipboard");
    setTimeout(() => setIsCopied(false), 2200);
  }

  function handleDownload() {
    if (!item) return;
    const a = document.createElement("a");
    a.href = item.imageUrl;
    a.download = `${item.name.replace(/[^a-z0-9]/gi, "_").toLowerCase() || "ai_image"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success("Downloading original high-res image");
  }

  function handleRemix() {
    if (!item) return;
    onRemix?.(item);
    onClose();
    toast.success("Prompt and configuration loaded into Studio!");
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-between p-3 md:p-6 select-none animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Top Header Bar */}
      <div
        className="w-full max-w-7xl flex items-center justify-between gap-4 py-2 z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center text-accent shrink-0">
            <Icon name="image" size={16} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm md:text-base font-semibold text-white truncate max-w-md md:max-w-xl">
              {item.name || "AI Generated Artwork"}
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-white/60">
              <span className="mono bg-white/10 px-2 py-0.5 rounded text-white/80">
                {item.modelLabel || "AI Model"}
              </span>
              <span>·</span>
              <span>{new Date(item.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Top Control Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Zoom controls */}
          <div className="hidden sm:flex items-center bg-white/10 border border-white/15 rounded-xl p-1 gap-1">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.5))}
              className="w-7 h-7 rounded-lg text-white/80 hover:text-white hover:bg-white/15 flex items-center justify-center text-xs transition-colors"
              title="Zoom Out (-)"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(1)}
              className="px-2 h-7 rounded-lg text-white/80 hover:text-white hover:bg-white/15 text-[11px] mono transition-colors"
              title="Reset Zoom (0)"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 3))}
              className="w-7 h-7 rounded-lg text-white/80 hover:text-white hover:bg-white/15 flex items-center justify-center text-xs transition-colors"
              title="Zoom In (+)"
            >
              +
            </button>
          </div>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors"
            title="Close Lightbox (Esc)"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>

      {/* Center Image Viewport */}
      <div
        className="relative flex-1 w-full max-w-7xl flex items-center justify-center overflow-hidden my-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative max-h-full max-w-full flex items-center justify-center transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <img
            src={item.imageUrl}
            alt={item.prompt}
            className="max-h-[70vh] md:max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border border-white/10 pointer-events-auto"
          />
        </div>
      </div>

      {/* Bottom Floating Metadata & Actions Drawer */}
      <div
        className="w-full max-w-4xl bg-bg-1/90 border border-line-2 rounded-2xl p-4 shadow-2xl backdrop-blur-xl z-20 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Prompt View with Copy Button */}
        <div className="flex items-start justify-between gap-3 bg-bg-2/80 border border-line-2 p-3 rounded-xl">
          <div className="text-[12px] md:text-[13px] text-fg-1 leading-relaxed max-h-20 overflow-y-auto pr-2">
            <span className="font-semibold text-accent mr-1.5">Prompt:</span>
            {item.prompt}
          </div>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="shrink-0 h-8 px-3 rounded-lg bg-bg-3 hover:bg-bg-0 border border-line-2 text-fg-1 text-[11px] font-medium flex items-center gap-1.5 transition-colors"
            title="Copy full prompt text"
          >
            <Icon name={isCopied ? "bolt" : "wand"} size={13} className={isCopied ? "text-accent" : ""} />
            <span>{isCopied ? "Copied!" : "Copy Prompt"}</span>
          </button>
        </div>

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRemix}
              className="h-9 px-3.5 rounded-xl bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent text-[12px] font-semibold flex items-center gap-2 transition-colors"
              title="Load prompt into Studio to generate variations"
            >
              <Icon name="sparkles" size={14} />
              <span>Remix into Studio</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="h-9 px-3.5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-1 text-[12px] font-medium flex items-center gap-2 transition-colors"
              title="Download image file locally"
            >
              <Icon name="download" size={14} />
              <span>Download PNG</span>
            </button>
          </div>

          <Link
            href={`/editor/${item.id}`}
            onClick={onClose}
            className="h-9 px-4 rounded-xl bg-accent text-[var(--accent-fg)] hover:opacity-90 text-[12px] font-semibold flex items-center gap-2 transition-opacity shadow-sm"
          >
            <Icon name="brush" size={14} />
            <span>Open in Canvas Editor</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

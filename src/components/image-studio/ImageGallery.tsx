"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { toast } from "@/lib/toast";

export type ImageGalleryItem = {
  id: string;
  name: string;
  imageUrl: string;
  prompt: string;
  modelLabel: string;
  createdAt: string;
};

interface ImageGalleryProps {
  items: ImageGalleryItem[];
  onSelect?: (item: ImageGalleryItem) => void;
}

export function ImageGallery({ items, onSelect }: ImageGalleryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function handleCopy(promptText: string, id: string, e: React.MouseEvent) {
    e.stopPropagation();
    navigator.clipboard.writeText(promptText);
    setCopiedId(id);
    toast.success("Prompt copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleDownload(imageUrl: string, name: string, e: React.MouseEvent) {
    e.stopPropagation();
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `${name.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line-2 bg-bg-1 p-12 text-center flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-bg-2 border border-line-2 flex items-center justify-center text-accent">
          <Icon name="image" size={24} />
        </div>
        <div className="text-[15px] font-semibold text-fg-0">No generated images yet</div>
        <div className="text-[12px] text-fg-3 max-w-sm">
          Enter a prompt above and press Generate to create your first AI image.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[14px] font-semibold text-fg-0 flex items-center gap-2">
          <Icon name="history" size={15} className="text-accent" />
          <span>Recent Generations ({items.length})</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelect?.(item)}
            className="group relative rounded-xl overflow-hidden bg-bg-1 border border-line-2 hover:border-accent-line transition-all cursor-pointer flex flex-col shadow-sm"
          >
            {/* Image Preview */}
            <div className="relative aspect-square w-full bg-bg-2 overflow-hidden">
              <img
                src={item.imageUrl}
                alt={item.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />

              {/* Hover Action Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2.5">
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => handleCopy(item.prompt, item.id, e)}
                    className="w-7 h-7 rounded-lg bg-black/50 hover:bg-black text-white flex items-center justify-center transition-colors"
                    title="Copy prompt"
                  >
                    <Icon name={copiedId === item.id ? "bolt" : "wand"} size={12} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDownload(item.imageUrl, item.name, e)}
                    className="w-7 h-7 rounded-lg bg-black/50 hover:bg-black text-white flex items-center justify-center transition-colors"
                    title="Download image"
                  >
                    <Icon name="download" size={12} />
                  </button>
                </div>

                <Link
                  href={`/editor/${item.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full py-1.5 px-2 rounded-lg bg-accent text-[var(--accent-fg)] text-[11px] font-semibold text-center hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Icon name="brush" size={11} />
                  <span>Open in Editor</span>
                </Link>
              </div>
            </div>

            {/* Card Meta */}
            <div className="p-2.5 flex flex-col gap-1">
              <div className="text-[12px] font-medium text-fg-0 line-clamp-1" title={item.prompt}>
                {item.prompt}
              </div>
              <div className="flex items-center justify-between text-[10px] text-fg-3">
                <span className="mono">{item.modelLabel}</span>
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

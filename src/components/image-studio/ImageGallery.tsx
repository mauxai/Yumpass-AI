"use client";

import { useState, useMemo } from "react";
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
  activeItemId?: string;
  onSelect?: (item: ImageGalleryItem) => void;
  onInspect?: (item: ImageGalleryItem) => void;
  onRemix?: (item: ImageGalleryItem) => void;
}

export function ImageGallery({
  items,
  activeItemId,
  onSelect,
  onInspect,
  onRemix,
}: ImageGalleryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPeriod, setFilterPeriod] = useState<"all" | "today" | "older">("all");
  const [viewMode, setViewMode] = useState<"grid" | "compact">("grid");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter items based on search query and time range
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // 1. Keyword search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesPrompt = item.prompt?.toLowerCase().includes(q);
        const matchesName = item.name?.toLowerCase().includes(q);
        const matchesModel = item.modelLabel?.toLowerCase().includes(q);
        if (!matchesPrompt && !matchesName && !matchesModel) return false;
      }

      // 2. Period filter
      if (filterPeriod !== "all") {
        const itemDate = new Date(item.createdAt);
        const today = new Date();
        const isToday =
          itemDate.getDate() === today.getDate() &&
          itemDate.getMonth() === today.getMonth() &&
          itemDate.getFullYear() === today.getFullYear();

        if (filterPeriod === "today" && !isToday) return false;
        if (filterPeriod === "older" && isToday) return false;
      }

      return true;
    });
  }, [items, searchQuery, filterPeriod]);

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
    a.download = `${name.replace(/[^a-z0-9]/gi, "_").toLowerCase() || "ai_image"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success("Image downloading...");
  }

  function handleRemixClick(item: ImageGalleryItem, e: React.MouseEvent) {
    e.stopPropagation();
    onRemix?.(item);
    toast.success("Prompt loaded into Studio!");
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line-2 bg-bg-1 p-12 text-center flex flex-col items-center justify-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
          <Icon name="image" size={28} />
        </div>
        <div className="text-[16px] font-bold text-fg-0">No Generated Images Yet</div>
        <div className="text-[13px] text-fg-3 max-w-sm leading-relaxed">
          Enter a prompt in the Creative Console above and press Generate to create your first masterpiece.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Gallery Header, Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-bg-1 border border-line-2 p-3 sm:p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-accent/10 text-accent flex items-center justify-center border border-accent/20">
            <Icon name="history" size={14} />
          </div>
          <div>
            <h3 className="text-[14px] font-bold text-fg-0 flex items-center gap-2">
              <span>Creations Gallery</span>
              <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-bg-2 border border-line-2 text-fg-3 mono">
                {filteredItems.length} {filteredItems.length === 1 ? "image" : "images"}
              </span>
            </h3>
          </div>
        </div>

        {/* Search & View Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Search */}
          <div className="relative min-w-[180px] sm:min-w-[220px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by prompt..."
              className="w-full bg-bg-2 border border-line-2 hover:border-accent-line focus:border-accent rounded-xl pl-8 pr-7 py-1.5 text-[12px] text-fg-0 placeholder:text-fg-4 outline-none transition-colors"
            />
            <div className="absolute left-2.5 top-2 text-fg-4 pointer-events-none">
              <Icon name="search" size={12} />
            </div>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-2 text-fg-4 hover:text-fg-1"
              >
                <Icon name="close" size={12} />
              </button>
            )}
          </div>

          {/* Time Filter Pills */}
          <div className="flex items-center bg-bg-2 border border-line-2 rounded-xl p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setFilterPeriod("all")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                filterPeriod === "all"
                  ? "bg-accent text-[var(--accent-fg)] font-semibold shadow-xs"
                  : "text-fg-3 hover:text-fg-0"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilterPeriod("today")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                filterPeriod === "today"
                  ? "bg-accent text-[var(--accent-fg)] font-semibold shadow-xs"
                  : "text-fg-3 hover:text-fg-0"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setFilterPeriod("older")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                filterPeriod === "older"
                  ? "bg-accent text-[var(--accent-fg)] font-semibold shadow-xs"
                  : "text-fg-3 hover:text-fg-0"
              }`}
            >
              Earlier
            </button>
          </div>

          {/* Grid vs Compact View Toggle */}
          <div className="flex items-center bg-bg-2 border border-line-2 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-fg-2 transition-colors ${
                viewMode === "grid" ? "bg-bg-0 text-accent shadow-xs" : "hover:text-fg-0"
              }`}
              title="Standard Grid View"
            >
              <Icon name="grid" size={13} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("compact")}
              className={`p-1.5 rounded-lg text-fg-2 transition-colors ${
                viewMode === "compact" ? "bg-bg-0 text-accent shadow-xs" : "hover:text-fg-0"
              }`}
              title="Compact Gallery View"
            >
              <Icon name="list" size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Empty Search Filter State */}
      {filteredItems.length === 0 && (
        <div className="rounded-2xl border border-line-2 bg-bg-1 p-8 text-center flex flex-col items-center justify-center gap-2">
          <div className="text-[13px] font-semibold text-fg-1">No matching creations found</div>
          <p className="text-[12px] text-fg-4">
            Try searching for a different keyword or reset your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setFilterPeriod("all");
            }}
            className="mt-2 text-[12px] text-accent font-semibold hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Grid of Creations */}
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
            : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3"
        }
      >
        {filteredItems.map((item) => {
          const isActive = activeItemId === item.id;
          return (
            <div
              key={item.id}
              onClick={() => onSelect?.(item)}
              className={`group relative rounded-2xl overflow-hidden bg-bg-1 border transition-all cursor-pointer flex flex-col shadow-sm hover:shadow-md ${
                isActive
                  ? "border-accent ring-2 ring-accent/30 shadow-accent/10"
                  : "border-line-2 hover:border-accent-line"
              }`}
            >
              {/* Image Preview & Hover Actions */}
              <div className="relative aspect-square w-full bg-bg-2 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Active Indicator Badge */}
                {isActive && (
                  <div className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-accent text-[var(--accent-fg)] text-[10px] font-bold shadow-md flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    <span>Active</span>
                  </div>
                )}

                {/* Hover Action Overlay */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                  <div className="flex items-center justify-between w-full">
                    {/* Lightbox / Zoom trigger */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspect?.(item);
                      }}
                      className="h-7 px-2 rounded-lg bg-black/60 hover:bg-black text-white text-[11px] font-medium flex items-center gap-1 transition-colors border border-white/10"
                      title="Inspect in Fullscreen Lightbox"
                    >
                      <Icon name="zoomIn" size={12} />
                      <span className="hidden sm:inline">Inspect</span>
                    </button>

                    {/* Quick utility buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => handleRemixClick(item, e)}
                        className="w-7 h-7 rounded-lg bg-black/60 hover:bg-accent text-white flex items-center justify-center transition-colors border border-white/10"
                        title="Remix prompt in Studio"
                      >
                        <Icon name="sparkles" size={12} />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleCopy(item.prompt, item.id, e)}
                        className="w-7 h-7 rounded-lg bg-black/60 hover:bg-black text-white flex items-center justify-center transition-colors border border-white/10"
                        title="Copy prompt"
                      >
                        <Icon name={copiedId === item.id ? "bolt" : "wand"} size={12} />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDownload(item.imageUrl, item.name, e)}
                        className="w-7 h-7 rounded-lg bg-black/60 hover:bg-black text-white flex items-center justify-center transition-colors border border-white/10"
                        title="Download image"
                      >
                        <Icon name="download" size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Primary card link to canvas editor */}
                  <Link
                    href={`/editor/${item.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full py-1.5 px-3 rounded-xl bg-accent text-[var(--accent-fg)] text-[11px] font-semibold text-center hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Icon name="brush" size={12} />
                    <span>Open in Canvas Editor</span>
                  </Link>
                </div>
              </div>

              {/* Card Meta & Prompt Snippet */}
              <div className="p-3 flex flex-col gap-1.5 flex-1 justify-between">
                <div
                  className="text-[12px] font-medium text-fg-0 line-clamp-2 leading-snug group-hover:text-accent transition-colors"
                  title={item.prompt}
                >
                  {item.prompt}
                </div>

                <div className="flex items-center justify-between text-[10px] text-fg-3 pt-1 border-t border-line/40">
                  <span className="mono font-medium truncate max-w-[120px]">{item.modelLabel}</span>
                  <span className="shrink-0">{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

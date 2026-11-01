"use client";

import { EditClipItem, TextOverlayItem, TransitionType, FilterType, MotionEffectType } from "../types";
import { Input, Label, Button } from "@/components/ui";
import {
  Sliders,
  Type,
  Film,
  Sparkles,
  Layers,
  ChevronRight,
  ChevronLeft,
  Copy,
  Trash2,
  X,
} from "lucide-react";

interface ContextualInspectorProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  // Selected items
  selectedClip: EditClipItem | null;
  selectedText: TextOverlayItem | null;
  // Canvas / Project settings
  title: string;
  onChangeTitle: (title: string) => void;
  aspectRatio: "16:9" | "9:16" | "1:1" | "4:5" | "4:3";
  onChangeAspectRatio: (ratio: any) => void;
  exportFormat: "mp4" | "gif";
  onChangeExportFormat: (fmt: any) => void;
  resolution: "sd" | "hd" | "1080";
  onChangeResolution: (res: any) => void;
  userCredits: number | null;
  // Clip editing handlers
  onUpdateClip: (id: string, updates: Partial<EditClipItem>) => void;
  onDuplicateClip: (clip: EditClipItem) => void;
  onRemoveClip: (id: string) => void;
  // Text editing handlers
  onUpdateText: (id: string, updates: Partial<TextOverlayItem>) => void;
  onRemoveText: (id: string) => void;
  onDeselect: () => void;
}

export function ContextualInspector({
  isOpen,
  onToggleOpen,
  selectedClip,
  selectedText,
  title,
  onChangeTitle,
  aspectRatio,
  onChangeAspectRatio,
  exportFormat,
  onChangeExportFormat,
  resolution,
  onChangeResolution,
  userCredits,
  onUpdateClip,
  onDuplicateClip,
  onRemoveClip,
  onUpdateText,
  onRemoveText,
  onDeselect,
}: ContextualInspectorProps) {
  if (!isOpen) {
    return (
      <div className="w-10 bg-bg-1 border-l border-line flex flex-col items-center py-3 shrink-0 select-none">
        <button
          type="button"
          onClick={onToggleOpen}
          className="p-1.5 rounded-lg text-fg-3 hover:text-fg-0 hover:bg-bg-2"
          title="Open Inspector"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="[writing-mode:vertical-rl] text-[10px] font-semibold text-fg-3 uppercase tracking-wider mt-4">
          Inspector
        </span>
      </div>
    );
  }

  return (
    <div className="w-72 sm:w-80 bg-bg-1 border-l border-line flex flex-col h-full shrink-0 select-none z-10 transition-all text-xs">
      {/* Inspector Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-line">
        <div className="flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-accent" />
          <span className="font-bold tracking-wide uppercase text-fg-0">
            {selectedClip
              ? (selectedClip.isImage ? "Photo Properties" : "Clip Properties")
              : selectedText
              ? "Title Properties"
              : "Canvas & Project"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {(selectedClip || selectedText) && (
            <button
              type="button"
              onClick={onDeselect}
              className="text-[10px] text-fg-3 hover:text-fg-0 px-1.5 py-0.5 rounded hover:bg-bg-2"
              title="Deselect to view project settings"
            >
              Deselect
            </button>
          )}
          <button
            type="button"
            onClick={onToggleOpen}
            className="p-1 rounded text-fg-3 hover:text-fg-0 hover:bg-bg-2"
            title="Collapse Inspector"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inspector Body Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* VIEW 1: CLIP INSPECTOR */}
        {selectedClip ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <span className="text-[11px] font-mono text-fg-2 truncate max-w-[170px]">
                {selectedClip.videoUrl.split("/").pop() || "Clip Asset"}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onDuplicateClip(selectedClip)}
                  className="p-1 text-fg-2 hover:text-fg-0 rounded hover:bg-bg-2"
                  title="Duplicate"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveClip(selectedClip.id)}
                  className="p-1 text-fg-2 hover:text-rose-500 rounded hover:bg-bg-2"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Trimming & Duration */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] text-fg-2">Duration (s)</Label>
                <Input
                  type="number"
                  min="0.5"
                  max="60"
                  step="0.5"
                  value={selectedClip.length}
                  onChange={(e) => onUpdateClip(selectedClip.id, { length: Math.max(0.5, Number(e.target.value) || 1) })}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-[11px] text-fg-2">Trim In-point (s)</Label>
                <Input
                  type="number"
                  min="0"
                  max="60"
                  step="0.5"
                  value={selectedClip.trim || 0}
                  onChange={(e) => onUpdateClip(selectedClip.id, { trim: Math.max(0, Number(e.target.value) || 0) })}
                  className="text-xs mt-1"
                />
              </div>
            </div>

            {/* Color Filter Swatches */}
            <div>
              <Label className="text-[11px] text-fg-2">Color Filter</Label>
              <select
                value={selectedClip.filter || "none"}
                onChange={(e) => onUpdateClip(selectedClip.id, { filter: e.target.value as FilterType })}
                className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
              >
                <option value="none">None (Natural)</option>
                <option value="greyscale">Greyscale (B&W)</option>
                <option value="sepia">Vintage Sepia</option>
                <option value="boost">Vibrant Boost</option>
                <option value="contrast">High Contrast</option>
                <option value="blur">Soft Blur</option>
                <option value="darken">Moody Darken</option>
                <option value="lighten">Brighten</option>
              </select>
            </div>

            {/* Ken-Burns Motion Effect */}
            <div>
              <Label className="text-[11px] text-fg-2">Ken Burns Motion Effect</Label>
              <select
                value={selectedClip.effect || "none"}
                onChange={(e) => onUpdateClip(selectedClip.id, { effect: e.target.value as MotionEffectType })}
                className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
              >
                <option value="none">Static (None)</option>
                <option value="zoomIn">Cinematic Zoom In</option>
                <option value="zoomOut">Cinematic Zoom Out</option>
                <option value="slideLeftSlow">Slow Pan Left</option>
                <option value="slideRightSlow">Slow Pan Right</option>
                <option value="slideUpSlow">Slow Pan Up</option>
                <option value="slideDownSlow">Slow Pan Down</option>
              </select>
            </div>

            {/* Transitions In & Out */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] text-fg-2">Transition In</Label>
                <select
                  value={selectedClip.transitionIn || "none"}
                  onChange={(e) => onUpdateClip(selectedClip.id, { transitionIn: e.target.value === "none" ? undefined : (e.target.value as any) })}
                  className="w-full mt-1 px-2 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="none">Cut</option>
                  <option value="fade">Fade</option>
                  <option value="wipeLeft">Wipe L</option>
                  <option value="wipeRight">Wipe R</option>
                  <option value="slideLeft">Slide L</option>
                  <option value="slideRight">Slide R</option>
                  <option value="slideUp">Slide Up</option>
                  <option value="carouselLeft">Carousel</option>
                </select>
              </div>

              <div>
                <Label className="text-[11px] text-fg-2">Transition Out</Label>
                <select
                  value={selectedClip.transitionOut || "none"}
                  onChange={(e) => onUpdateClip(selectedClip.id, { transitionOut: e.target.value === "none" ? undefined : (e.target.value as any) })}
                  className="w-full mt-1 px-2 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="none">Cut</option>
                  <option value="fade">Fade</option>
                  <option value="wipeLeft">Wipe L</option>
                  <option value="wipeRight">Wipe R</option>
                  <option value="slideLeft">Slide L</option>
                  <option value="slideRight">Slide R</option>
                  <option value="slideDown">Slide Dn</option>
                </select>
              </div>
            </div>

            {/* Fit Mode & Speed */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] text-fg-2">Fit Mode</Label>
                <select
                  value={selectedClip.fit || "cover"}
                  onChange={(e) => onUpdateClip(selectedClip.id, { fit: e.target.value as any })}
                  className="w-full mt-1 px-2 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="cover">Cover (Fill)</option>
                  <option value="contain">Letterbox</option>
                  <option value="crop">Center Crop</option>
                </select>
              </div>

              <div>
                <Label className="text-[11px] text-fg-2">Speed</Label>
                <select
                  value={selectedClip.speed || 1}
                  onChange={(e) => onUpdateClip(selectedClip.id, { speed: Number(e.target.value) || 1 })}
                  className="w-full mt-1 px-2 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="0.25">0.25x</option>
                  <option value="0.5">0.5x</option>
                  <option value="1">1.0x (Normal)</option>
                  <option value="1.5">1.5x</option>
                  <option value="2">2.0x</option>
                </select>
              </div>
            </div>

            {/* Audio Volume */}
            {!selectedClip.isImage && (
              <div>
                <div className="flex items-center justify-between text-[11px] text-fg-2">
                  <span>Clip Audio Volume</span>
                  <span className="font-mono">{Math.round((selectedClip.volume !== undefined ? selectedClip.volume : 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={selectedClip.volume !== undefined ? selectedClip.volume : 1}
                  onChange={(e) => onUpdateClip(selectedClip.id, { volume: Number(e.target.value) })}
                  className="w-full mt-1.5"
                />
              </div>
            )}
          </div>
        ) : selectedText ? (
          /* VIEW 2: TYPOGRAPHY INSPECTOR */
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <span className="font-semibold text-fg-0">Title Overlay</span>
              <button
                type="button"
                onClick={() => onRemoveText(selectedText.id)}
                className="p-1 text-fg-2 hover:text-rose-500 rounded hover:bg-bg-2"
                title="Delete Title"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <Label className="text-[11px] text-fg-2">Overlay Text</Label>
              <Input
                value={selectedText.text}
                onChange={(e) => onUpdateText(selectedText.id, { text: e.target.value })}
                className="text-xs mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] text-fg-2">Start Time (s)</Label>
                <Input
                  type="number"
                  min="0"
                  max="120"
                  step="0.5"
                  value={selectedText.start}
                  onChange={(e) => onUpdateText(selectedText.id, { start: Math.max(0, Number(e.target.value) || 0) })}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-[11px] text-fg-2">Duration (s)</Label>
                <Input
                  type="number"
                  min="0.5"
                  max="30"
                  step="0.5"
                  value={selectedText.length}
                  onChange={(e) => onUpdateText(selectedText.id, { length: Math.max(0.5, Number(e.target.value) || 1) })}
                  className="text-xs mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] text-fg-2">Style Preset</Label>
                <select
                  value={selectedText.style}
                  onChange={(e) => onUpdateText(selectedText.id, { style: e.target.value as any })}
                  className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="minimal">Minimal Clean</option>
                  <option value="block">Black Box Pill</option>
                  <option value="future">Cyber Future</option>
                  <option value="marker">Marker Highlight</option>
                </select>
              </div>

              <div>
                <Label className="text-[11px] text-fg-2">Text Color</Label>
                <div className="flex items-center gap-1.5 mt-1">
                  <input
                    type="color"
                    value={selectedText.color || "#ffffff"}
                    onChange={(e) => onUpdateText(selectedText.id, { color: e.target.value })}
                    className="w-7 h-7 rounded border border-line cursor-pointer bg-transparent"
                  />
                  <Input
                    value={selectedText.color || "#ffffff"}
                    onChange={(e) => onUpdateText(selectedText.id, { color: e.target.value })}
                    className="text-xs h-7"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* VIEW 3: CANVAS & PROJECT SETTINGS */
          <div className="space-y-4">
            <span className="text-[11px] text-fg-3 block pb-1 border-b border-line">
              No clip selected. Adjusting canvas and export settings:
            </span>

            <div>
              <Label className="text-[11px] text-fg-2">Project Title</Label>
              <Input
                value={title}
                onChange={(e) => onChangeTitle(e.target.value)}
                className="text-xs mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <Label className="text-[11px] text-fg-2">Aspect Ratio</Label>
                <select
                  value={aspectRatio}
                  onChange={(e) => onChangeAspectRatio(e.target.value)}
                  className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs font-medium"
                >
                  <option value="16:9">16:9 YouTube</option>
                  <option value="9:16">9:16 TikTok/Reels</option>
                  <option value="1:1">1:1 Square</option>
                  <option value="4:5">4:5 Social Portrait</option>
                  <option value="4:3">4:3 Standard</option>
                </select>
              </div>

              <div>
                <Label className="text-[11px] text-fg-2">Format</Label>
                <select
                  value={exportFormat}
                  onChange={(e) => onChangeExportFormat(e.target.value)}
                  className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs font-semibold"
                >
                  <option value="mp4">MP4 Video</option>
                  <option value="gif">Animated GIF</option>
                </select>
              </div>
            </div>

            <div>
              <Label className="text-[11px] text-fg-2">Output Resolution</Label>
              <select
                value={resolution}
                onChange={(e) => onChangeResolution(e.target.value)}
                className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
              >
                <option value="sd">480p SD (Fast Preview)</option>
                <option value="hd">720p HD</option>
                <option value="1080">1080p Full HD</option>
              </select>
            </div>

            <div className="pt-2 border-t border-line flex items-center justify-between text-[11px] text-fg-2">
              <span>Account Credits:</span>
              <span className="font-semibold text-fg-0 font-mono">
                {userCredits !== null ? `${userCredits} Credits` : "Loading..."}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

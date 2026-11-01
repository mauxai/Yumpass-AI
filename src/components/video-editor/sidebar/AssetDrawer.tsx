"use client";

import { useRef, useState } from "react";
import { SidebarTabType, VideoEditRecord, TransitionType } from "../types";
import { Button, Input, Label } from "@/components/ui";
import {
  Upload,
  Film,
  Music,
  Type,
  Sparkles,
  Sliders,
  Clock,
  X,
  Plus,
  RefreshCw,
  Download,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";

interface AssetDrawerProps {
  isOpen: boolean;
  activeTab: SidebarTabType;
  onClose: () => void;
  // Media props
  availableVideos: { id: string; url: string; prompt: string }[];
  onAddClip: (url: string, duration?: number, isImage?: boolean) => void;
  onUploadMedia: (files: File[]) => void;
  uploadingMedia: boolean;
  onRefreshAvailableVideos: () => void;
  // Audio props
  soundtrackUrl: string;
  soundtrackVolume: number;
  soundtrackStart: number;
  soundtrackFade: "none" | "fadeIn" | "fadeOut" | "fadeInFadeOut";
  onSetSoundtrack: (url: string) => void;
  onSetVolume: (vol: number) => void;
  onSetStart: (start: number) => void;
  onSetFade: (fade: any) => void;
  onUploadAudio: (file: File) => void;
  uploadingAudio: boolean;
  // Text props
  onAddTextOverlay: (presetStyle?: "minimal" | "block" | "marker" | "future") => void;
  // Transitions props
  onApplyTransition: (trans: TransitionType) => void;
  // Branding props
  watermarkUrl: string;
  watermarkOpacity: number;
  watermarkScale: number;
  watermarkPosition: "topRight" | "topLeft" | "bottomRight" | "bottomLeft" | "center";
  onUploadWatermark: (file: File) => void;
  onSetWatermarkOpacity: (opacity: number) => void;
  onSetWatermarkScale: (scale: number) => void;
  onSetWatermarkPosition: (pos: any) => void;
  onRemoveWatermark: () => void;
  uploadingWatermark: boolean;
  // History props
  editHistory: VideoEditRecord[];
  activeEdit: VideoEditRecord | null;
  onSelectEdit: (edit: VideoEditRecord) => void;
  onDeleteEdit: (id: string) => void;
  onRefreshHistory: () => void;
}

export function AssetDrawer({
  isOpen,
  activeTab,
  onClose,
  availableVideos,
  onAddClip,
  onUploadMedia,
  uploadingMedia,
  onRefreshAvailableVideos,
  soundtrackUrl,
  soundtrackVolume,
  soundtrackStart,
  soundtrackFade,
  onSetSoundtrack,
  onSetVolume,
  onSetStart,
  onSetFade,
  onUploadAudio,
  uploadingAudio,
  onAddTextOverlay,
  onApplyTransition,
  watermarkUrl,
  watermarkOpacity,
  watermarkScale,
  watermarkPosition,
  onUploadWatermark,
  onSetWatermarkOpacity,
  onSetWatermarkScale,
  onSetWatermarkPosition,
  onRemoveWatermark,
  uploadingWatermark,
  editHistory,
  activeEdit,
  onSelectEdit,
  onDeleteEdit,
  onRefreshHistory,
}: AssetDrawerProps) {
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const watermarkInputRef = useRef<HTMLInputElement>(null);
  const [customUrl, setCustomUrl] = useState("");

  if (!isOpen) return null;

  return (
    <div className="w-72 sm:w-80 bg-bg-1 border-r border-line flex flex-col h-full shrink-0 select-none z-10 transition-all">
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-line">
        <span className="text-xs font-bold tracking-wide uppercase text-fg-0">
          {activeTab === "media" && "Media Library"}
          {activeTab === "audio" && "Audio Soundtrack"}
          {activeTab === "text" && "Text & Titles"}
          {activeTab === "transitions" && "Transition Effects"}
          {activeTab === "branding" && "Brand & Logo"}
          {activeTab === "history" && "Export History"}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-fg-3 hover:text-fg-0 hover:bg-bg-2"
          title="Collapse Panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drawer Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* TAB 1: MEDIA */}
        {activeTab === "media" && (
          <div className="space-y-4">
            <input
              ref={mediaInputRef}
              type="file"
              multiple
              accept="video/mp4,video/quicktime,video/webm,image/png,image/jpeg,image/webp"
              onChange={(e) => {
                if (e.target.files) onUploadMedia(Array.from(e.target.files));
                e.target.value = "";
              }}
              className="hidden"
            />
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={uploadingMedia}
              onClick={() => mediaInputRef.current?.click()}
              className="w-full gap-2 text-xs"
            >
              <Upload className={`w-3.5 h-3.5 ${uploadingMedia ? "animate-spin" : ""}`} />
              {uploadingMedia ? "Uploading Media..." : "Upload Videos / Photos"}
            </Button>

            {/* Custom URL Input */}
            <div className="space-y-1.5 pt-1">
              <Label className="text-[11px] text-fg-2">Direct Media URL</Label>
              <div className="flex gap-1.5">
                <Input
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://...mp4 or .png"
                  className="text-xs h-8"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs shrink-0"
                  onClick={() => {
                    if (customUrl.trim()) {
                      const url = customUrl.trim();
                      const isImg = /\.(jpe?g|png|webp|bmp)$/i.test(url);
                      onAddClip(url, 5, isImg);
                      setCustomUrl("");
                    }
                  }}
                >
                  Add
                </Button>
              </div>
            </div>

            {/* AI Gallery Section */}
            <div className="pt-2 border-t border-line space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-fg-1 text-[11px]">AI Video Studio Generations</span>
                <button
                  type="button"
                  onClick={onRefreshAvailableVideos}
                  className="text-[10px] text-accent hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  Refresh
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {availableVideos.length === 0 ? (
                  <p className="text-[11px] text-fg-3 col-span-2 py-4 text-center">
                    No generated AI videos found.
                  </p>
                ) : (
                  availableVideos.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onAddClip(v.url, 5, false)}
                      className="group relative rounded-lg overflow-hidden border border-line hover:border-accent aspect-video bg-black flex items-center justify-center transition-all text-left"
                    >
                      <video src={v.url} className="w-full h-full object-cover" muted />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-semibold gap-1">
                        <Plus className="w-4 h-4" />
                        Add
                      </div>
                      <div className="absolute bottom-0 inset-x-0 p-1 bg-gradient-to-t from-black/80 to-transparent text-[9px] text-white truncate px-1">
                        {v.prompt}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AUDIO */}
        {activeTab === "audio" && (
          <div className="space-y-4">
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/mp3,audio/wav,audio/m4a"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadAudio(file);
                e.target.value = "";
              }}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploadingAudio}
              onClick={() => audioInputRef.current?.click()}
              className="w-full gap-2 text-xs"
            >
              <Upload className={`w-3.5 h-3.5 ${uploadingAudio ? "animate-spin" : ""}`} />
              {uploadingAudio ? "Uploading Audio..." : "Upload MP3 / WAV Track"}
            </Button>

            <div className="space-y-1">
              <Label className="text-[11px] text-fg-2">Soundtrack Audio URL</Label>
              <Input
                value={soundtrackUrl}
                onChange={(e) => onSetSoundtrack(e.target.value)}
                placeholder="https://example.com/audio.mp3"
                className="text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] text-fg-2">
                <span>Master Volume</span>
                <span className="font-mono">{Math.round(soundtrackVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={soundtrackVolume}
                onChange={(e) => onSetVolume(Number(e.target.value))}
                className="w-full mt-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-[11px] text-fg-2">Start Delay (s)</Label>
                <Input
                  type="number"
                  min="0"
                  max="60"
                  step="0.5"
                  value={soundtrackStart}
                  onChange={(e) => onSetStart(Math.max(0, Number(e.target.value) || 0))}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-[11px] text-fg-2">Fade Mode</Label>
                <select
                  value={soundtrackFade}
                  onChange={(e) => onSetFade(e.target.value)}
                  className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="none">None (Cut)</option>
                  <option value="fadeIn">Fade In</option>
                  <option value="fadeOut">Fade Out</option>
                  <option value="fadeInFadeOut">Fade In & Out</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TEXT PRESETS */}
        {activeTab === "text" && (
          <div className="space-y-3">
            <span className="text-[11px] text-fg-2">
              Click a preset style to insert a title card into the timeline at the playhead:
            </span>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onAddTextOverlay("minimal")}
                className="p-3 rounded-lg border border-line hover:border-accent bg-bg-2/40 text-left transition-all group"
              >
                <div className="font-bold text-fg-0 group-hover:text-accent">Minimal Clean</div>
                <div className="text-[10px] text-fg-3 mt-0.5">Subtle white text with crisp drop-shadow</div>
              </button>

              <button
                type="button"
                onClick={() => onAddTextOverlay("block")}
                className="p-3 rounded-lg border border-line hover:border-accent bg-bg-2/40 text-left transition-all group"
              >
                <div className="font-bold text-fg-0 group-hover:text-accent">Black Box Pill</div>
                <div className="text-[10px] text-fg-3 mt-0.5">High-contrast solid background badge for captions</div>
              </button>

              <button
                type="button"
                onClick={() => onAddTextOverlay("future")}
                className="p-3 rounded-lg border border-line hover:border-accent bg-bg-2/40 text-left transition-all group"
              >
                <div className="font-bold text-cyan-400 font-mono tracking-wider">CYBER FUTURE</div>
                <div className="text-[10px] text-fg-3 mt-0.5">Cyan neon glow with tech typography</div>
              </button>

              <button
                type="button"
                onClick={() => onAddTextOverlay("marker")}
                className="p-3 rounded-lg border border-line hover:border-accent bg-bg-2/40 text-left transition-all group"
              >
                <div className="font-bold text-amber-300">Marker Highlighter</div>
                <div className="text-[10px] text-fg-3 mt-0.5">Bold expressive marker aesthetic</div>
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: TRANSITIONS */}
        {activeTab === "transitions" && (
          <div className="space-y-3">
            <span className="text-[11px] text-fg-2">
              Click a transition to apply it to the selected clip:
            </span>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "fade", label: "Fade" },
                { id: "wipeLeft", label: "Wipe Left" },
                { id: "wipeRight", label: "Wipe Right" },
                { id: "slideLeft", label: "Slide Left" },
                { id: "slideRight", label: "Slide Right" },
                { id: "slideUp", label: "Slide Up" },
                { id: "slideDown", label: "Slide Down" },
                { id: "carouselLeft", label: "Carousel" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onApplyTransition(t.id as TransitionType)}
                  className="p-2.5 rounded-lg border border-line hover:border-accent bg-bg-2/30 hover:bg-accent/10 flex flex-col items-center justify-center gap-1 transition-all text-center"
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span className="font-medium text-fg-0 text-[11px]">{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: BRANDING */}
        {activeTab === "branding" && (
          <div className="space-y-4">
            <input
              ref={watermarkInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadWatermark(file);
                e.target.value = "";
              }}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploadingWatermark}
              onClick={() => watermarkInputRef.current?.click()}
              className="w-full gap-2 text-xs"
            >
              <Upload className={`w-3.5 h-3.5 ${uploadingWatermark ? "animate-spin" : ""}`} />
              {uploadingWatermark ? "Uploading Logo..." : "Upload Logo (PNG)"}
            </Button>

            {watermarkUrl && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-fg-1">Active Watermark</span>
                  <button
                    type="button"
                    onClick={onRemoveWatermark}
                    className="text-[11px] text-rose-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div>
                  <Label className="text-[11px] text-fg-2">Position Anchor</Label>
                  <select
                    value={watermarkPosition}
                    onChange={(e) => onSetWatermarkPosition(e.target.value)}
                    className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                  >
                    <option value="topRight">Top Right</option>
                    <option value="topLeft">Top Left</option>
                    <option value="bottomRight">Bottom Right</option>
                    <option value="bottomLeft">Bottom Left</option>
                    <option value="center">Center</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] text-fg-2">
                    <span>Opacity</span>
                    <span className="font-mono">{Math.round(watermarkOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={watermarkOpacity}
                    onChange={(e) => onSetWatermarkOpacity(Number(e.target.value))}
                    className="w-full mt-1.5"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] text-fg-2">
                    <span>Scale</span>
                    <span className="font-mono">{Math.round(watermarkScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.4"
                    step="0.01"
                    value={watermarkScale}
                    onChange={(e) => onSetWatermarkScale(Number(e.target.value))}
                    className="w-full mt-1.5"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: HISTORY */}
        {activeTab === "history" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-line">
              <span className="text-[11px] text-fg-2">Exported Video Edits ({editHistory.length})</span>
              <button
                type="button"
                onClick={onRefreshHistory}
                className="text-[10px] text-accent hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-2.5 h-2.5" />
                Refresh
              </button>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {editHistory.length === 0 ? (
                <p className="text-[11px] text-fg-3 py-4 text-center">No exported videos yet.</p>
              ) : (
                editHistory.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectEdit(item)}
                    className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      activeEdit?.id === item.id
                        ? "border-accent bg-accent/10"
                        : "border-line bg-bg-2/30 hover:border-fg-3"
                    }`}
                  >
                    <div className="truncate max-w-[150px]">
                      <div className="font-medium text-fg-0 truncate">{item.title}</div>
                      <div className="text-[10px] text-fg-3 mt-0.5">
                        {item.aspectRatio} • {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.videoUrl && (
                        <a
                          href={item.videoUrl}
                          download
                          onClick={(e) => e.stopPropagation()}
                          className="p-1 text-fg-2 hover:text-accent"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteEdit(item.id);
                        }}
                        className="p-1 text-fg-2 hover:text-rose-500"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

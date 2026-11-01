"use client";

import { useRef } from "react";
import { EditClipItem, TextOverlayItem, VideoEditRecord, CSS_FILTER_MAP } from "../types";
import { BoundingBoxOverlay } from "./BoundingBoxOverlay";
import { Film } from "lucide-react";

interface PreviewCanvasProps {
  aspectRatio: "16:9" | "9:16" | "1:1" | "4:5" | "4:3";
  resolution: string;
  currentTime: number;
  totalDuration: number;
  activeClipInfo: (EditClipItem & { start: number; end: number }) | null;
  activeTextOverlays: TextOverlayItem[];
  watermarkUrl: string;
  watermarkPosition: "topRight" | "topLeft" | "bottomRight" | "bottomLeft" | "center";
  watermarkOpacity: number;
  watermarkScale: number;
  activeEdit: VideoEditRecord | null;
  activeSlot: 0 | 1;
  videoSlotARef: React.RefObject<HTMLVideoElement>;
  videoSlotBRef: React.RefObject<HTMLVideoElement>;
  isPlaying: boolean;
  selectedText: TextOverlayItem | null;
  onSelectText: (id: string) => void;
  onUpdateTextPosition: (id: string, x: number, y: number) => void;
  onUpdateTextScale: (id: string, scale: number) => void;
}

export function PreviewCanvas({
  aspectRatio,
  resolution,
  currentTime,
  totalDuration,
  activeClipInfo,
  activeTextOverlays,
  watermarkUrl,
  watermarkPosition,
  watermarkOpacity,
  watermarkScale,
  activeEdit,
  activeSlot,
  videoSlotARef,
  videoSlotBRef,
  isPlaying,
  selectedText,
  onSelectText,
  onUpdateTextPosition,
  onUpdateTextScale,
}: PreviewCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const aspectClass =
    aspectRatio === "9:16"
      ? "max-w-[270px] aspect-[9/16]"
      : aspectRatio === "4:5"
      ? "max-w-[310px] aspect-[4/5]"
      : aspectRatio === "1:1"
      ? "max-w-[350px] aspect-square"
      : aspectRatio === "4:3"
      ? "max-w-[460px] aspect-[4/3]"
      : "max-w-[540px] aspect-video";

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-4 bg-bg-0 relative overflow-hidden select-none">
      {/* Top Floating Badge: Timecode & Resolution info */}
      <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-xs text-fg-3 font-mono pointer-events-none z-20">
        <span className="px-2 py-0.5 rounded bg-bg-1/80 border border-line backdrop-blur-xs">
          {aspectRatio} • {resolution.toUpperCase()}
        </span>
        <span className="px-2 py-0.5 rounded bg-bg-1/80 border border-line backdrop-blur-xs">
          {activeEdit?.status === "COMPLETED" ? "Cloud Output" : "Live Viewport"}
        </span>
      </div>

      {/* Floating Canvas Screen */}
      <div
        ref={containerRef}
        className={`w-full ${aspectClass} bg-black rounded-xl overflow-hidden relative shadow-xl border border-line/60 flex items-center justify-center transition-all duration-200 my-auto`}
      >
        {activeEdit?.status === "COMPLETED" && activeEdit.videoUrl ? (
          <video
            src={activeEdit.videoUrl}
            controls
            playsInline
            className="w-full h-full object-contain"
          />
        ) : activeClipInfo ? (
          <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
            {/* Slot A Player */}
            <video
              ref={videoSlotARef}
              playsInline
              muted={activeSlot === 0 ? activeClipInfo.volume === 0 : true}
              style={{
                filter: CSS_FILTER_MAP[activeClipInfo.filter || "none"],
                objectFit: activeClipInfo.fit === "crop" ? "cover" : (activeClipInfo.fit || "cover"),
              }}
              className={`absolute inset-0 w-full h-full transition-opacity duration-75 ${
                activeSlot === 0 && !activeClipInfo.isImage
                  ? "opacity-100 z-10"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
            />

            {/* Slot B Player */}
            <video
              ref={videoSlotBRef}
              playsInline
              muted={activeSlot === 1 ? activeClipInfo.volume === 0 : true}
              style={{
                filter: CSS_FILTER_MAP[activeClipInfo.filter || "none"],
                objectFit: activeClipInfo.fit === "crop" ? "cover" : (activeClipInfo.fit || "cover"),
              }}
              className={`absolute inset-0 w-full h-full transition-opacity duration-75 ${
                activeSlot === 1 && !activeClipInfo.isImage
                  ? "opacity-100 z-10"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
            />

            {/* Still Image with Ken-Burns pan/zoom if isImage is true */}
            {activeClipInfo.isImage && (
              <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden z-10 bg-black">
                <img
                  src={activeClipInfo.previewUrl || activeClipInfo.videoUrl}
                  alt="Photo clip"
                  style={{
                    filter: CSS_FILTER_MAP[activeClipInfo.filter || "none"],
                    objectFit: activeClipInfo.fit === "crop" ? "cover" : (activeClipInfo.fit || "cover"),
                  }}
                  className={`w-full h-full transition-transform duration-[5000ms] ease-out ${
                    isPlaying ? "scale-110" : "scale-100"
                  }`}
                />
              </div>
            )}

            {/* Interactive Bounding Box Overlay for Selected Text */}
            {selectedText && (
              <BoundingBoxOverlay
                selectedText={selectedText}
                onUpdateTextPosition={onUpdateTextPosition}
                onUpdateTextScale={onUpdateTextScale}
                containerRef={containerRef}
              />
            )}

            {/* Active Text Overlays */}
            {activeTextOverlays.map((t) => {
              if (selectedText?.id === t.id) return null; // Rendered by BoundingBoxOverlay

              const x = t.x !== undefined ? `${t.x}%` : "50%";
              const y =
                t.y !== undefined
                  ? `${t.y}%`
                  : t.position === "top"
                  ? "15%"
                  : t.position === "bottom"
                  ? "82%"
                  : "50%";

              return (
                <div
                  key={t.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectText(t.id);
                  }}
                  style={{
                    left: x,
                    top: y,
                    color: t.color,
                    transform: `translate(-50%, -50%) scale(${t.scale || 1.0})`,
                  }}
                  className={`absolute px-4 py-1 text-center font-bold tracking-wide cursor-pointer transition-all z-20 hover:ring-1 hover:ring-accent/60 rounded ${
                    t.style === "block"
                      ? "bg-black/75 rounded shadow-lg backdrop-blur-xs text-sm sm:text-base"
                      : t.style === "future"
                      ? "uppercase tracking-widest text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] text-base font-mono"
                      : "text-base sm:text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                  }`}
                >
                  {t.text}
                </div>
              );
            })}

            {/* Brand Watermark Overlay */}
            {watermarkUrl && (
              <img
                src={watermarkUrl}
                alt="Watermark"
                style={{
                  opacity: watermarkOpacity,
                  width: `${watermarkScale * 100}%`,
                }}
                className={`absolute pointer-events-none z-30 m-3 ${
                  watermarkPosition === "topRight"
                    ? "top-0 right-0"
                    : watermarkPosition === "topLeft"
                    ? "top-0 left-0"
                    : watermarkPosition === "bottomRight"
                    ? "bottom-0 right-0"
                    : watermarkPosition === "bottomLeft"
                    ? "bottom-0 left-0"
                    : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                }`}
              />
            )}
          </div>
        ) : (
          <div className="text-center p-6 text-fg-3 text-xs space-y-2">
            <Film className="w-8 h-8 mx-auto opacity-30" />
            <p>Add video clips or photos to start previewing</p>
          </div>
        )}
      </div>
    </div>
  );
}

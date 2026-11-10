"use client";

import { useRef, useState } from "react";
import { EditClipItem, TextOverlayItem, TransitionType } from "../types";
import { Button } from "@/components/ui";
import {
  Layers,
  Type,
  Scissors,
  Copy,
  Trash2,
  ZoomIn,
  ZoomOut,
  Magnet,
  Music,
  Plus,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface TimelineWorkspaceProps {
  clips: EditClipItem[];
  clipsWithTiming: (EditClipItem & { start: number; end: number })[];
  textOverlays: TextOverlayItem[];
  soundtrackUrl: string;
  soundtrackVolume: number;
  soundtrackStart: number;
  soundtrackFade: string;
  currentTime: number;
  totalDuration: number;
  zoom: number;
  onSetZoom: (zoom: number) => void;
  selectedClipId: string | null;
  selectedTextId: string | null;
  activeClipInfo: (EditClipItem & { start: number; end: number }) | null;
  onSelectClip: (id: string) => void;
  onSelectText: (id: string) => void;
  onSeek: (seconds: number) => void;
  onSplitClip: () => void;
  onDuplicateClip: (clip: EditClipItem) => void;
  onMoveClip: (index: number, direction: "left" | "right") => void;
  onAddTextOverlay: () => void;
  onOpenMediaDrawer: () => void;
  onClipTrimDrag: (e: React.MouseEvent, clipId: string, edge: "left" | "right") => void;
  onDropFiles: (files: File[]) => void;
  onSetTransitionBetween: (clipIndex: number, transition: TransitionType | "none") => void;
}

export function TimelineWorkspace({
  clips,
  clipsWithTiming,
  textOverlays,
  soundtrackUrl,
  soundtrackVolume,
  soundtrackStart,
  soundtrackFade,
  currentTime,
  totalDuration,
  zoom,
  onSetZoom,
  selectedClipId,
  selectedTextId,
  activeClipInfo,
  onSelectClip,
  onSelectText,
  onSeek,
  onSplitClip,
  onDuplicateClip,
  onMoveClip,
  onAddTextOverlay,
  onOpenMediaDrawer,
  onClipTrimDrag,
  onDropFiles,
  onSetTransitionBetween,
}: TimelineWorkspaceProps) {
  const [snappingEnabled, setSnappingEnabled] = useState(true);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [transitionPopoverIndex, setTransitionPopoverIndex] = useState<number | null>(null);
  const timelineRulerRef = useRef<HTMLDivElement>(null);
  const isDraggingRulerRef = useRef(false);

  // Magnetic snapping helper
  function applySnapping(rawTime: number): number {
    if (!snappingEnabled) return rawTime;
    const SNAP_THRESHOLD = 0.2; // seconds

    // Snap to 0
    if (Math.abs(rawTime) < SNAP_THRESHOLD) return 0;
    // Snap to total duration
    if (Math.abs(rawTime - totalDuration) < SNAP_THRESHOLD) return totalDuration;

    // Snap to any clip cut boundaries
    for (const c of clipsWithTiming) {
      if (Math.abs(rawTime - c.start) < SNAP_THRESHOLD) return c.start;
      if (Math.abs(rawTime - c.end) < SNAP_THRESHOLD) return c.end;
    }

    // Snap to text overlay boundaries
    for (const t of textOverlays) {
      if (Math.abs(rawTime - t.start) < SNAP_THRESHOLD) return t.start;
      if (Math.abs(rawTime - (t.start + t.length)) < SNAP_THRESHOLD) return t.start + t.length;
    }

    return rawTime;
  }

  function updateSeekFromX(clientX: number) {
    if (!timelineRulerRef.current) return;
    const rect = timelineRulerRef.current.getBoundingClientRect();
    const clickX = clientX - rect.left;
    const rawTime = Math.max(0, Math.min(totalDuration, clickX / zoom));
    const snappedTime = applySnapping(rawTime);
    onSeek(Math.round(snappedTime * 10) / 10);
  }

  function handleRulerMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    isDraggingRulerRef.current = true;
    updateSeekFromX(e.clientX);

    const handleMouseMove = (ev: MouseEvent) => {
      if (isDraggingRulerRef.current) updateSeekFromX(ev.clientX);
    };

    const handleMouseUp = () => {
      isDraggingRulerRef.current = false;
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  const timelineWidth = Math.max(750, totalDuration * zoom + 160);

  return (
    <div className="bg-bg-1 border-t border-line flex flex-col shrink-0 select-none z-10">
      {/* Top Timeline Action Toolbar */}
      <div className="h-10 px-4 border-b border-line flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-fg-0">
            <Layers className="w-3.5 h-3.5 text-accent" />
            <span>Timeline</span>
          </div>
          <span className="text-[11px] text-fg-3 font-mono">
            {clips.length} clips • {totalDuration.toFixed(1)}s
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Snapping Toggle */}
          <button
            type="button"
            onClick={() => setSnappingEnabled((s) => !s)}
            className={`p-1.5 rounded flex items-center gap-1 text-[11px] transition-colors ${
              snappingEnabled ? "bg-accent/15 text-accent font-semibold" : "text-fg-3 hover:text-fg-0"
            }`}
            title="Toggle Magnetic Snapping"
          >
            <Magnet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Snap</span>
          </button>

          {/* Add Title Button */}
          <Button
            size="sm"
            variant="outline"
            onClick={onAddTextOverlay}
            className="h-7 text-[11px] gap-1 px-2.5"
          >
            <Type className="w-3 h-3 text-accent" />
            <span>+ Title</span>
          </Button>

          {/* Add Media Button */}
          <Button
            size="sm"
            variant="outline"
            onClick={onOpenMediaDrawer}
            className="h-7 text-[11px] gap-1 px-2.5"
          >
            <Plus className="w-3 h-3 text-accent" />
            <span>+ Media</span>
          </Button>
        </div>
      </div>

      {/* Horizontal Multi-Track Canvas Scroll Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onDropFiles(Array.from(e.dataTransfer.files));
          }
        }}
        className={`overflow-x-auto pb-4 pt-1 transition-colors ${
          isDraggingOver ? "bg-accent/10 ring-2 ring-accent" : ""
        }`}
      >
        <div className="relative min-w-[750px]" style={{ width: `${timelineWidth}px` }}>
          {/* Playhead Needle */}
          <div
            style={{ left: `${currentTime * zoom}px` }}
            className="absolute top-0 bottom-0 w-[2px] bg-accent z-30 pointer-events-none shadow-[0_0_8px_rgba(var(--accent-rgb),0.8)]"
          >
            <div className="w-3.5 h-4 -ml-[6px] bg-accent rounded-b flex items-center justify-center shadow">
              <div className="w-1 h-1 bg-white rounded-full" />
            </div>
          </div>

          {/* Time Ruler */}
          <div
            ref={timelineRulerRef}
            onMouseDown={handleRulerMouseDown}
            className="h-7 border-b border-line flex items-end cursor-pointer relative bg-bg-2/30"
          >
            {Array.from({ length: Math.ceil(totalDuration) + 6 }).map((_, sec) => (
              <div
                key={sec}
                style={{ left: `${sec * zoom}px` }}
                className="absolute bottom-0 flex flex-col items-start pointer-events-none"
              >
                <div className={`w-[1px] bg-line ${sec % 5 === 0 ? "h-3" : "h-1.5"}`} />
                {sec % 2 === 0 && (
                  <span className="text-[9px] font-mono text-fg-3 -ml-2 -mt-0.5">
                    {sec}s
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* TRACK 1: Text Overlays */}
          <div className="h-8 border-b border-line/60 relative bg-bg-2/20 flex items-center my-1 rounded">
            <div className="absolute left-1 text-[9px] font-bold text-fg-3 uppercase tracking-wider px-1 bg-bg-1/90 rounded z-10 pointer-events-none">
              Titles
            </div>
            {textOverlays.map((t) => {
              const isSelected = selectedTextId === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => onSelectText(t.id)}
                  style={{
                    left: `${t.start * zoom}px`,
                    width: `${t.length * zoom}px`,
                  }}
                  className={`absolute h-6 rounded px-2 text-[10px] font-medium flex items-center justify-between cursor-pointer border shadow-xs transition-all overflow-hidden truncate ${
                    isSelected
                      ? "bg-amber-500/25 border-amber-500 text-amber-300 ring-1 ring-amber-500"
                      : "bg-amber-500/10 border-amber-500/30 text-fg-1 hover:border-amber-500/60"
                  }`}
                >
                  <span className="truncate font-semibold">{t.text}</span>
                  <span className="text-[9px] font-mono opacity-60 ml-1">{t.length}s</span>
                </div>
              );
            })}
          </div>

          {/* TRACK 2: Video & Photos Track */}
          <div className="h-16 border-b border-line/60 relative bg-bg-2/30 flex items-center my-1 rounded">
            <div className="absolute left-1 text-[9px] font-bold text-fg-3 uppercase tracking-wider px-1 bg-bg-1/90 rounded z-10 pointer-events-none">
              Video
            </div>

            {clipsWithTiming.map((clip, idx) => {
              const isSelected = selectedClipId === clip.id;
              const isActive = activeClipInfo?.id === clip.id;

              return (
                <div key={clip.id} className="contents">
                  {/* Clip Card */}
                  <div
                    onClick={() => onSelectClip(clip.id)}
                    style={{
                      left: `${clip.start * zoom}px`,
                      width: `${clip.length * zoom}px`,
                    }}
                    className={`group/clip absolute h-14 rounded-lg px-2 flex flex-col justify-between cursor-pointer border shadow-sm transition-all overflow-hidden select-none ${
                      isSelected
                        ? "bg-accent/20 border-accent ring-2 ring-accent/30 z-10"
                        : isActive
                        ? "bg-bg-2 border-accent/40"
                        : "bg-bg-2/90 border-line hover:border-fg-3"
                    }`}
                  >
                    {/* Visual Filmstrip Pattern Simulation */}
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none" />

                    {/* Left Trim Handle */}
                    <div
                      onMouseDown={(e) => onClipTrimDrag(e, clip.id, "left")}
                      className="absolute left-0 top-0 bottom-0 w-2.5 cursor-ew-resize opacity-0 group-hover/clip:opacity-100 bg-accent/30 hover:!bg-accent transition-all z-20 flex items-center justify-center"
                      title="Drag to trim start"
                    >
                      <div className="w-0.5 h-3 bg-white/80 rounded-full" />
                    </div>

                    {/* Header */}
                    <div className="flex items-center justify-between pt-1 relative z-10">
                      <div className="flex items-center gap-1 overflow-hidden">
                        <span className="w-4 h-4 rounded-full bg-accent/20 text-accent font-bold text-[9px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-[11px] font-mono font-medium text-fg-0 truncate">
                          {clip.isImage ? "Photo" : `Clip #${idx + 1}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveClip(idx, "left");
                            }}
                            className="p-0.5 text-fg-3 hover:text-fg-0"
                            title="Move Left"
                          >
                            <ArrowLeft className="w-2.5 h-2.5" />
                          </button>
                        )}
                        {idx < clips.length - 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveClip(idx, "right");
                            }}
                            className="p-0.5 text-fg-3 hover:text-fg-0"
                            title="Move Right"
                          >
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Footer Info */}
                    <div className="flex items-center justify-between pb-1 text-[10px] text-fg-3 font-mono relative z-10">
                      <span>{clip.length}s</span>
                      {clip.isImage && (
                        <span className="text-emerald-400 text-[9px]">📷 Ken-Burns</span>
                      )}
                      {clip.uploading && (
                        <span className="text-amber-400 text-[9px] animate-pulse">☁ Uploading...</span>
                      )}
                      {clip.uploadError && (
                        <span className="text-rose-400 text-[9px] font-semibold" title={clip.uploadError}>⚠ Failed</span>
                      )}
                      {clip.filter && clip.filter !== "none" && (
                        <span className="text-accent text-[9px] capitalize">{clip.filter}</span>
                      )}
                    </div>

                    {/* Right Length Handle */}
                    <div
                      onMouseDown={(e) => onClipTrimDrag(e, clip.id, "right")}
                      className="absolute right-0 top-0 bottom-0 w-2.5 cursor-ew-resize opacity-0 group-hover/clip:opacity-100 bg-accent/30 hover:!bg-accent transition-all z-20 flex items-center justify-center"
                      title="Drag to adjust duration"
                    >
                      <div className="w-0.5 h-3 bg-white/80 rounded-full" />
                    </div>
                  </div>

                  {/* Cut-Point Transition Badge (Between adjacent clips) */}
                  {idx < clipsWithTiming.length - 1 && (
                    <div
                      style={{ left: `${clip.end * zoom - 9}px` }}
                      className="absolute top-1/2 -translate-y-1/2 z-20"
                    >
                      <button
                        type="button"
                        onClick={() => setTransitionPopoverIndex(transitionPopoverIndex === idx ? null : idx)}
                        className={`w-4.5 h-4.5 rounded-full flex items-center justify-center border shadow-xs transition-transform hover:scale-125 ${
                          clip.transitionOut || clipsWithTiming[idx + 1]?.transitionIn
                            ? "bg-accent text-white border-accent"
                            : "bg-bg-1 text-fg-3 border-line hover:text-fg-0"
                        }`}
                        title="Configure Cut Transition (⧓)"
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                      </button>

                      {/* Transition Quick Popover */}
                      {transitionPopoverIndex === idx && (
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-6 z-40 bg-bg-1 border border-line rounded-lg p-2 shadow-xl w-36 space-y-1 text-xs">
                          <span className="text-[10px] font-bold text-fg-2 block pb-1 border-b border-line">
                            Cut Transition
                          </span>
                          {(["none", "fade", "wipeLeft", "slideLeft", "carouselLeft"] as (TransitionType | "none")[]).map((tr) => (
                            <button
                              key={tr}
                              type="button"
                              onClick={() => {
                                onSetTransitionBetween(idx, tr);
                                setTransitionPopoverIndex(null);
                              }}
                              className="w-full text-left px-2 py-1 rounded hover:bg-accent/15 hover:text-accent text-[11px] capitalize"
                            >
                              {tr === "none" ? "Cut (None)" : tr}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* TRACK 3: Audio Soundtrack Track with Waveform Visualizer */}
          <div className="h-9 relative bg-bg-2/20 flex items-center my-1 rounded">
            <div className="absolute left-1 text-[9px] font-bold text-fg-3 uppercase tracking-wider px-1 bg-bg-1/90 rounded z-10 pointer-events-none">
              Audio
            </div>

            {soundtrackUrl && (
              <div
                style={{
                  left: `${soundtrackStart * zoom}px`,
                  width: `${Math.max(1, totalDuration - soundtrackStart) * zoom}px`,
                }}
                className="absolute h-7 rounded px-2 text-[11px] font-medium flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 overflow-hidden"
              >
                {/* Simulated SVG Audio Waveform */}
                <div className="absolute inset-0 flex items-center gap-[2px] opacity-25 px-2 pointer-events-none overflow-hidden">
                  {Array.from({ length: 120 }).map((_, i) => (
                    <div
                      key={i}
                      style={{ height: `${((Math.sin(i * 0.7) + 1.2) * 45).toFixed(0)}%` }}
                      className="w-[2px] bg-emerald-400 rounded-full shrink-0"
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5 truncate relative z-10">
                  <Music className="w-3 h-3" />
                  <span className="truncate">
                    Soundtrack ({Math.round(soundtrackVolume * 100)}%
                    {soundtrackFade !== "none" ? `, ${soundtrackFade}` : ""})
                  </span>
                </div>
                <span className="text-[9px] font-mono relative z-10">
                  {soundtrackStart > 0 ? `+${soundtrackStart}s` : "Loop"}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

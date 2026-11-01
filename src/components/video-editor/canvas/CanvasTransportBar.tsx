"use client";

import { Play, Pause, Scissors, ZoomIn, ZoomOut, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";

interface CanvasTransportBarProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRewind: () => void;
  currentTime: number;
  totalDuration: number;
  canSplit: boolean;
  onSplit: () => void;
  canDelete: boolean;
  onDelete: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export function CanvasTransportBar({
  isPlaying,
  onTogglePlay,
  onRewind,
  currentTime,
  totalDuration,
  canSplit,
  onSplit,
  canDelete,
  onDelete,
  zoom,
  onZoomIn,
  onZoomOut,
}: CanvasTransportBarProps) {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${ms}`;
  };

  return (
    <div className="h-11 bg-bg-1 border-t border-line px-4 flex items-center justify-between select-none shrink-0 z-10 text-xs">
      {/* Left: Playback Controls */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="default"
          onClick={onTogglePlay}
          className="h-7 px-3 gap-1.5 text-xs font-semibold shadow-xs"
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Play
            </>
          )}
        </Button>

        <button
          type="button"
          onClick={onRewind}
          className="p-1.5 text-fg-2 hover:text-fg-0 rounded hover:bg-bg-2"
          title="Rewind to start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* Timecode Readout */}
        <div className="flex items-center gap-1 font-mono text-[11px] text-fg-1 ml-2 bg-bg-2/50 px-2 py-0.5 rounded border border-line/60">
          <span className="font-semibold text-accent">{formatTime(currentTime)}</span>
          <span className="text-fg-3">/</span>
          <span className="text-fg-3">{formatTime(totalDuration)}</span>
        </div>
      </div>

      {/* Center / Right: Editing Tools */}
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={onSplit}
          disabled={!canSplit}
          className="h-7 text-[11px] gap-1 px-2.5 text-fg-1 hover:text-accent hover:border-accent"
          title="Split clip at playhead (S)"
        >
          <Scissors className="w-3 h-3" />
          <span>Split (S)</span>
        </Button>

        {canDelete && (
          <Button
            size="sm"
            variant="outline"
            onClick={onDelete}
            className="h-7 text-[11px] gap-1 px-2.5 text-rose-400 hover:text-rose-500 hover:border-rose-500"
            title="Delete selected item (Del)"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete</span>
          </Button>
        )}

        {/* Timeline Zoom Slider / Stepper */}
        <div className="flex items-center gap-1 border-l border-line pl-2 ml-1">
          <button
            type="button"
            onClick={onZoomOut}
            className="p-1 text-fg-3 hover:text-fg-0 rounded hover:bg-bg-2"
            title="Zoom Out Timeline"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono text-fg-3 w-8 text-center">{zoom}px</span>
          <button
            type="button"
            onClick={onZoomIn}
            className="p-1 text-fg-3 hover:text-fg-0 rounded hover:bg-bg-2"
            title="Zoom In Timeline"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

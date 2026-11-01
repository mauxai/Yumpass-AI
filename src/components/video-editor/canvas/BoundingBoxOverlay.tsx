"use client";

import { useRef } from "react";
import { TextOverlayItem } from "../types";

interface BoundingBoxOverlayProps {
  selectedText: TextOverlayItem | null;
  onUpdateTextPosition: (id: string, x: number, y: number) => void;
  onUpdateTextScale: (id: string, scale: number) => void;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function BoundingBoxOverlay({
  selectedText,
  onUpdateTextPosition,
  onUpdateTextScale,
  containerRef,
}: BoundingBoxOverlayProps) {
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ startX: number; startY: number; initX: number; initY: number }>({
    startX: 0,
    startY: 0,
    initX: 50,
    initY: 50,
  });

  if (!selectedText) return null;

  // Calculate coordinates (default to anchor preset if x, y are undefined)
  const x = selectedText.x !== undefined ? selectedText.x : 50;
  const y =
    selectedText.y !== undefined
      ? selectedText.y
      : selectedText.position === "top"
      ? 15
      : selectedText.position === "bottom"
      ? 82
      : 50;

  function handleMouseDown(e: React.MouseEvent) {
    e.stopPropagation();
    e.preventDefault();
    isDraggingRef.current = true;
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initX: x,
      initY: y,
    };

    const handleMouseMove = (ev: MouseEvent) => {
      if (!isDraggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const deltaXPercent = ((ev.clientX - dragStartRef.current.startX) / rect.width) * 100;
      const deltaYPercent = ((ev.clientY - dragStartRef.current.startY) / rect.height) * 100;

      const newX = Math.max(5, Math.min(95, Math.round((dragStartRef.current.initX + deltaXPercent) * 10) / 10));
      const newY = Math.max(5, Math.min(95, Math.round((dragStartRef.current.initY + deltaYPercent) * 10) / 10));

      onUpdateTextPosition(selectedText!.id, newX, newY);
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  function handleCornerScale(e: React.MouseEvent, corner: "nw" | "ne" | "se" | "sw") {
    e.stopPropagation();
    e.preventDefault();
    const startY = e.clientY;
    const initialScale = selectedText?.scale || 1.0;

    const handleMouseMove = (ev: MouseEvent) => {
      const deltaY = (startY - ev.clientY) * 0.01;
      const newScale = Math.max(0.5, Math.min(2.5, Math.round((initialScale + deltaY) * 20) / 20));
      if (selectedText) {
        onUpdateTextScale(selectedText.id, newScale);
      }
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(-50%, -50%) scale(${selectedText.scale || 1.0})`,
      }}
      className="absolute cursor-move select-none z-30 group p-1 pointer-events-auto"
    >
      {/* Selection Bounding Box Outline */}
      <div className="border-2 border-accent border-dashed rounded px-3 py-1 shadow-sm bg-accent/5 backdrop-blur-[1px] relative">
        <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-5 left-1/2 -translate-x-1/2 bg-accent text-[9px] text-white font-mono px-1.5 py-0.2 rounded shadow">
          Drag to Move
        </span>

        {/* 4 Corner Scale Grips */}
        <div
          onMouseDown={(e) => handleCornerScale(e, "nw")}
          className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nwse-resize shadow hover:scale-125 transition-transform"
        />
        <div
          onMouseDown={(e) => handleCornerScale(e, "ne")}
          className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nesw-resize shadow hover:scale-125 transition-transform"
        />
        <div
          onMouseDown={(e) => handleCornerScale(e, "sw")}
          className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nesw-resize shadow hover:scale-125 transition-transform"
        />
        <div
          onMouseDown={(e) => handleCornerScale(e, "se")}
          className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-accent rounded-full cursor-nwse-resize shadow hover:scale-125 transition-transform"
        />

        {/* Text representation inside bounding box */}
        <div className="font-bold tracking-wide pointer-events-none text-center">
          {selectedText.text}
        </div>
      </div>
    </div>
  );
}

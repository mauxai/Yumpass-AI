"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui";
import {
  EditClipItem,
  TextOverlayItem,
  VideoEditRecord,
  SidebarTabType,
  TransitionType,
} from "./types";
import { IconRail } from "./sidebar/IconRail";
import { AssetDrawer } from "./sidebar/AssetDrawer";
import { PreviewCanvas } from "./canvas/PreviewCanvas";
import { CanvasTransportBar } from "./canvas/CanvasTransportBar";
import { ContextualInspector } from "./inspector/ContextualInspector";
import { TimelineWorkspace } from "./timeline/TimelineWorkspace";
import {
  Sparkles,
  Download,
  RefreshCw,
  Clock,
  X,
  Layers,
} from "lucide-react";

export function VideoEditorStudio({
  initialVideoUrl,
}: {
  initialVideoUrl?: string;
}) {
  // Master Studio State
  const [title, setTitle] = useState("My Video Edit");
  const [clips, setClips] = useState<EditClipItem[]>([]);
  const [soundtrackUrl, setSoundtrackUrl] = useState("");
  const [soundtrackVolume, setSoundtrackVolume] = useState(0.5);
  const [soundtrackStart, setSoundtrackStart] = useState<number>(0);
  const [soundtrackFade, setSoundtrackFade] = useState<"none" | "fadeIn" | "fadeOut" | "fadeInFadeOut">("fadeInFadeOut");
  const [textOverlays, setTextOverlays] = useState<TextOverlayItem[]>([]);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1" | "4:5" | "4:3">("16:9");
  const [resolution, setResolution] = useState<"sd" | "hd" | "1080">("hd");
  const [exportFormat, setExportFormat] = useState<"mp4" | "gif">("mp4");

  // Watermark state
  const [watermarkUrl, setWatermarkUrl] = useState("");
  const [watermarkPosition, setWatermarkPosition] = useState<
    "topRight" | "topLeft" | "bottomRight" | "bottomLeft" | "center"
  >("topRight");
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.85);
  const [watermarkScale, setWatermarkScale] = useState(0.15);

  // Panels & Workspace state
  const [sidebarTab, setSidebarTab] = useState<SidebarTabType | null>("media");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);

  // Selection state
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);

  // Playhead & Transport state
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(24);

  // A/B Dual-Player Ping-Pong Engine Refs
  const videoSlotARef = useRef<HTMLVideoElement>(null);
  const videoSlotBRef = useRef<HTMLVideoElement>(null);
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const currentSlotSrcRef = useRef<{ 0: string; 1: string }>({ 0: "", 1: "" });
  const audioPreviewRef = useRef<HTMLAudioElement>(null);

  // Server History & Cloud Rendering
  const [availableVideos, setAvailableVideos] = useState<{ id: string; url: string; prompt: string }[]>([]);
  const [editHistory, setEditHistory] = useState<VideoEditRecord[]>([]);
  const [activeEdit, setActiveEdit] = useState<VideoEditRecord | null>(null);
  const [rendering, setRendering] = useState(false);
  const [userCredits, setUserCredits] = useState<number | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingWatermark, setUploadingWatermark] = useState(false);

  // Local draft auto-save and restore
  const DRAFT_KEY = "6amstudio_video_editor_draft";
  const [draftAvailable, setDraftAvailable] = useState(false);
  const [draftTimestamp, setDraftTimestamp] = useState<string | null>(null);

  // Computed total duration
  const totalDuration = useMemo(() => {
    return clips.reduce((acc, c) => acc + (Number(c.length) || 0), 0);
  }, [clips]);

  // Compute timing start for each clip
  const clipsWithTiming = useMemo(() => {
    let accumulated = 0;
    return clips.map((clip) => {
      const start = accumulated;
      accumulated += clip.length;
      return { ...clip, start, end: accumulated };
    });
  }, [clips]);

  // Find active clip at current playhead
  const activeClipInfo = useMemo(() => {
    if (clipsWithTiming.length === 0) return null;
    return (
      clipsWithTiming.find((c) => currentTime >= c.start && currentTime < c.end) ||
      clipsWithTiming[clipsWithTiming.length - 1]
    );
  }, [clipsWithTiming, currentTime]);

  // Find next clip in sequence for A/B player preloading
  const nextClipInfo = useMemo(() => {
    if (!activeClipInfo) return null;
    const currentIdx = clipsWithTiming.findIndex((c) => c.id === activeClipInfo.id);
    if (currentIdx >= 0 && currentIdx < clipsWithTiming.length - 1) {
      return clipsWithTiming[currentIdx + 1];
    }
    return null;
  }, [clipsWithTiming, activeClipInfo]);

  // Find active text overlays at current playhead
  const activeTextOverlays = useMemo(() => {
    return textOverlays.filter(
      (t) => currentTime >= t.start && currentTime < t.start + t.length
    );
  }, [textOverlays, currentTime]);

  // Selected clip object
  const selectedClip = useMemo(() => {
    return clips.find((c) => c.id === selectedClipId) || null;
  }, [clips, selectedClipId]);

  // Selected text object
  const selectedText = useMemo(() => {
    return textOverlays.find((t) => t.id === selectedTextId) || null;
  }, [textOverlays, selectedTextId]);

  // -------------------------------------------------------------
  // Draft Autosave & Restore Mechanism
  // -------------------------------------------------------------
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.clips && parsed.clips.length > 0 && !initialVideoUrl) {
          setDraftAvailable(true);
          setDraftTimestamp(parsed.savedAt ? new Date(parsed.savedAt).toLocaleTimeString() : null);
        }
      }
    } catch {}
  }, [initialVideoUrl]);

  useEffect(() => {
    if (clips.length === 0) return;
    const timeout = setTimeout(() => {
      try {
        const draftData = {
          title,
          clips: clips.filter((c) => !c.uploading && c.videoUrl && !c.videoUrl.startsWith("blob:")),
          soundtrackUrl: soundtrackUrl.startsWith("blob:") ? "" : soundtrackUrl,
          soundtrackVolume,
          soundtrackStart,
          soundtrackFade,
          textOverlays,
          watermarkUrl: watermarkUrl.startsWith("blob:") ? "" : watermarkUrl,
          watermarkPosition,
          watermarkOpacity,
          watermarkScale,
          aspectRatio,
          resolution,
          format: exportFormat,
          savedAt: new Date().toISOString(),
        };
        if (draftData.clips.length > 0) {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
        }
      } catch {}
    }, 1200);

    return () => clearTimeout(timeout);
  }, [
    title,
    clips,
    soundtrackUrl,
    soundtrackVolume,
    soundtrackStart,
    soundtrackFade,
    textOverlays,
    watermarkUrl,
    watermarkPosition,
    watermarkOpacity,
    watermarkScale,
    aspectRatio,
    resolution,
    exportFormat,
  ]);

  function restoreDraft() {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (!saved) return;
      const data = JSON.parse(saved);
      if (data.title) setTitle(data.title);
      if (data.clips?.length) setClips(data.clips);
      if (data.soundtrackUrl) setSoundtrackUrl(data.soundtrackUrl);
      if (data.soundtrackVolume !== undefined) setSoundtrackVolume(data.soundtrackVolume);
      if (data.soundtrackStart !== undefined) setSoundtrackStart(data.soundtrackStart);
      if (data.soundtrackFade) setSoundtrackFade(data.soundtrackFade);
      if (data.textOverlays?.length) setTextOverlays(data.textOverlays);
      if (data.watermarkUrl) setWatermarkUrl(data.watermarkUrl);
      if (data.watermarkPosition) setWatermarkPosition(data.watermarkPosition);
      if (data.watermarkOpacity !== undefined) setWatermarkOpacity(data.watermarkOpacity);
      if (data.watermarkScale !== undefined) setWatermarkScale(data.watermarkScale);
      if (data.aspectRatio) setAspectRatio(data.aspectRatio);
      if (data.resolution) setResolution(data.resolution);
      if (data.format) setExportFormat(data.format);
      setDraftAvailable(false);
    } catch {}
  }

  function discardDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
    setDraftAvailable(false);
  }

  // -------------------------------------------------------------
  // Keyboard Shortcuts (Space, Split, Delete, Nudge)
  // -------------------------------------------------------------
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.tagName === "SELECT")
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === "s" || e.key === "S" || e.key === "c" || e.key === "C") {
        e.preventDefault();
        splitClipAtPlayhead();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedClipId) {
          e.preventDefault();
          removeClip(selectedClipId);
        } else if (selectedTextId) {
          e.preventDefault();
          removeTextOverlay(selectedTextId);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentTime((t) => Math.max(0, Math.round((t - 0.1) * 10) / 10));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentTime((t) => Math.min(totalDuration, Math.round((t + 0.1) * 10) / 10));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [totalDuration, selectedClipId, selectedTextId, activeClipInfo, currentTime]);

  // -------------------------------------------------------------
  // Initial Data & Polling
  // -------------------------------------------------------------
  useEffect(() => {
    fetchAvailableVideos();
    fetchUserCredits();
    fetchEditHistory();
  }, []);

  useEffect(() => {
    if (initialVideoUrl && clips.length === 0) {
      addClip(initialVideoUrl);
    }
  }, [initialVideoUrl]);

  async function fetchUserCredits() {
    try {
      const res = await fetch("/api/v1/user/credits");
      if (res.ok) {
        const data = await res.json();
        setUserCredits(data.creditsRemaining ?? Math.max(0, data.creditsTotal - data.creditsUsed));
        return;
      }
      const pRes = await fetch("/api/v1/user/profile");
      if (pRes.ok) {
        const pData = await pRes.json();
        if (pData.user) {
          setUserCredits(Math.max(0, pData.user.creditsTotal - pData.user.creditsUsed));
        }
      }
    } catch {}
  }

  async function fetchAvailableVideos() {
    try {
      const res = await fetch("/api/v1/video/gallery?limit=20");
      if (res.ok) {
        const data = await res.json();
        const items = (data.items || [])
          .filter((v: any) => v.videoUrl)
          .map((v: any) => ({
            id: v.id,
            url: v.videoUrl,
            prompt: v.prompt || "AI Video",
          }));
        setAvailableVideos(items);
      }
    } catch {}
  }

  async function fetchEditHistory() {
    try {
      const res = await fetch("/api/v1/video/edit/gallery?limit=30");
      if (res.ok) {
        const data = await res.json();
        setEditHistory(data.items || []);
        if (data.items?.length && !activeEdit) {
          setActiveEdit(data.items[0]);
        }
      }
    } catch {}
  }

  // Poll status of active rendering edit
  useEffect(() => {
    if (!activeEdit || (activeEdit.status !== "PENDING" && activeEdit.status !== "PROCESSING")) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/v1/video/edit/${activeEdit.id}/status`);
        if (res.ok) {
          const data = await res.json();
          if (data.edit) {
            setActiveEdit(data.edit);
            setEditHistory((prev) =>
              prev.map((e) => (e.id === data.edit.id ? data.edit : e))
            );
            if (data.edit.status === "COMPLETED" || data.edit.status === "FAILED") {
              setRendering(false);
              fetchUserCredits();
            }
          }
        }
      } catch (err) {
        console.error("Error polling edit status:", err);
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [activeEdit]);

  // -------------------------------------------------------------
  // Real-Time Playhead Transport Loop & A/B Dual-Video Sync
  // -------------------------------------------------------------
  const activeVideoRef = activeSlot === 0 ? videoSlotARef : videoSlotBRef;
  const inactiveVideoRef = activeSlot === 0 ? videoSlotBRef : videoSlotARef;

  useEffect(() => {
    if (!activeClipInfo) return;
    const activeVid = activeVideoRef.current;
    const inactiveVid = inactiveVideoRef.current;

    const targetUrl = activeClipInfo.previewUrl || activeClipInfo.videoUrl;
    const clipOffset = Math.max(0, currentTime - activeClipInfo.start);
    const targetVideoTime = (activeClipInfo.trim || 0) + clipOffset;

    if (activeVid && !activeClipInfo.isImage) {
      if (currentSlotSrcRef.current[activeSlot] !== targetUrl && targetUrl) {
        currentSlotSrcRef.current[activeSlot] = targetUrl;
        activeVid.src = targetUrl;
        activeVid.load();
        activeVid.onloadedmetadata = () => {
          activeVid.currentTime = targetVideoTime;
          if (isPlaying) activeVid.play().catch(() => {});
        };
      } else {
        if (!isPlaying && Math.abs(activeVid.currentTime - targetVideoTime) > 0.05) {
          activeVid.currentTime = targetVideoTime;
        }
      }
      activeVid.volume = activeClipInfo.volume !== undefined ? activeClipInfo.volume : 1;
    }

    if (inactiveVid && nextClipInfo && !nextClipInfo.isImage) {
      const nextUrl = nextClipInfo.previewUrl || nextClipInfo.videoUrl;
      const inactiveSlot = activeSlot === 0 ? 1 : 0;
      if (currentSlotSrcRef.current[inactiveSlot] !== nextUrl && nextUrl) {
        currentSlotSrcRef.current[inactiveSlot] = nextUrl;
        inactiveVid.src = nextUrl;
        inactiveVid.load();
        inactiveVid.onloadedmetadata = () => {
          inactiveVid.currentTime = nextClipInfo.trim || 0;
          inactiveVid.pause();
        };
      }
    }
  }, [
    activeClipInfo?.id,
    activeClipInfo?.previewUrl,
    activeClipInfo?.videoUrl,
    activeClipInfo?.trim,
    activeClipInfo?.isImage,
    nextClipInfo?.id,
    nextClipInfo?.previewUrl,
    nextClipInfo?.videoUrl,
    nextClipInfo?.trim,
    nextClipInfo?.isImage,
    activeSlot,
    isPlaying,
  ]);

  // When paused and currentTime changes
  useEffect(() => {
    if (isPlaying) return;
    const video = activeVideoRef.current;
    if (!video || !activeClipInfo || activeClipInfo.isImage) return;

    const clipOffset = Math.max(0, currentTime - activeClipInfo.start);
    const targetVideoTime = (activeClipInfo.trim || 0) + clipOffset;

    if (Math.abs(video.currentTime - targetVideoTime) > 0.05) {
      video.currentTime = targetVideoTime;
    }
  }, [currentTime, isPlaying, activeClipInfo, activeVideoRef]);

  // High-performance animation frame playback loop
  useEffect(() => {
    if (!isPlaying) {
      videoSlotARef.current?.pause();
      videoSlotBRef.current?.pause();
      audioPreviewRef.current?.pause();
      return;
    }

    if (totalDuration <= 0) {
      setIsPlaying(false);
      return;
    }

    const vid = activeVideoRef.current;
    if (vid && !activeClipInfo?.isImage && vid.paused) {
      vid.play().catch(() => {});
    }

    let animationFrameId: number;
    let lastTime = performance.now();

    const tick = () => {
      const currentActiveVid = activeSlot === 0 ? videoSlotARef.current : videoSlotBRef.current;

      if (currentActiveVid && activeClipInfo && !activeClipInfo.isImage && !currentActiveVid.seeking) {
        const trim = activeClipInfo.trim || 0;
        const elapsedInClip = Math.max(0, currentActiveVid.currentTime - trim);

        if (elapsedInClip >= activeClipInfo.length) {
          const currentIdx = clipsWithTiming.findIndex((c) => c.id === activeClipInfo.id);
          if (currentIdx >= 0 && currentIdx < clipsWithTiming.length - 1) {
            const nextClip = clipsWithTiming[currentIdx + 1];
            if (!nextClip.isImage) {
              const inactiveVid = activeSlot === 0 ? videoSlotBRef.current : videoSlotARef.current;
              currentActiveVid.pause();
              if (inactiveVid) {
                inactiveVid.play().catch(() => {});
              }
              setActiveSlot((s) => (s === 0 ? 1 : 0));
            }
            setCurrentTime(nextClip.start);
          } else {
            setIsPlaying(false);
            setCurrentTime(0);
            return;
          }
        } else {
          setCurrentTime(activeClipInfo.start + elapsedInClip);
        }
      } else {
        const now = performance.now();
        const deltaSec = (now - lastTime) / 1000;
        lastTime = now;
        setCurrentTime((prev) => {
          const next = prev + deltaSec;
          if (next >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, totalDuration, activeClipInfo, clipsWithTiming, activeSlot, activeVideoRef]);

  // Synchronize audio soundtrack with start offset
  useEffect(() => {
    const audio = audioPreviewRef.current;
    if (!audio || !soundtrackUrl) return;

    audio.volume = soundtrackVolume;
    if (isPlaying) {
      if (currentTime >= soundtrackStart) {
        const audioOffset = (currentTime - soundtrackStart) % (audio.duration || 1000);
        if (audio.paused) {
          audio.currentTime = audioOffset;
          audio.play().catch(() => {});
        } else if (Math.abs(audio.currentTime - audioOffset) > 0.2) {
          audio.currentTime = audioOffset;
        }
      } else {
        if (!audio.paused) audio.pause();
      }
    } else {
      if (!audio.paused) audio.pause();
    }
  }, [isPlaying, currentTime, soundtrackUrl, soundtrackVolume, soundtrackStart]);

  // -------------------------------------------------------------
  // Operations & Handlers
  // -------------------------------------------------------------
  function addClip(url: string, durationSec: number = 5, isImage: boolean = false) {
    const newClip: EditClipItem = {
      id: Math.random().toString(36).substring(7),
      videoUrl: url,
      previewUrl: url,
      length: durationSec,
      trim: 0,
      transitionIn: clips.length > 0 ? "fade" : undefined,
      filter: "none",
      effect: isImage ? "zoomIn" : "none",
      fit: "cover",
      volume: isImage ? 0 : 1,
      isImage,
    };
    setClips((prev) => [...prev, newClip]);
    setSelectedClipId(newClip.id);
    setSelectedTextId(null);
  }

  function removeClip(id: string) {
    setClips((prev) => prev.filter((c) => c.id !== id));
    if (selectedClipId === id) setSelectedClipId(null);
  }

  function duplicateClip(clip: EditClipItem) {
    const duplicated: EditClipItem = {
      ...clip,
      id: Math.random().toString(36).substring(7),
    };
    const index = clips.findIndex((c) => c.id === clip.id);
    const updated = [...clips];
    updated.splice(index + 1, 0, duplicated);
    setClips(updated);
    setSelectedClipId(duplicated.id);
  }

  function moveClip(index: number, direction: "left" | "right") {
    if (
      (direction === "left" && index === 0) ||
      (direction === "right" && index === clips.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    const updated = [...clips];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setClips(updated);
  }

  function handleClipTrimDrag(
    e: React.MouseEvent,
    clipId: string,
    edge: "left" | "right"
  ) {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const targetClip = clips.find((c) => c.id === clipId);
    if (!targetClip) return;

    const initialLength = targetClip.length;
    const initialTrim = targetClip.trim || 0;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaSec = deltaX / zoom;

      if (edge === "right") {
        const newLength = Math.max(0.5, Math.round((initialLength + deltaSec) * 10) / 10);
        setClips((prev) =>
          prev.map((c) => (c.id === clipId ? { ...c, length: newLength } : c))
        );
      } else {
        const newTrim = Math.max(0, Math.round((initialTrim + deltaSec) * 10) / 10);
        const deltaTrim = newTrim - initialTrim;
        const newLength = Math.max(0.5, Math.round((initialLength - deltaTrim) * 10) / 10);
        setClips((prev) =>
          prev.map((c) =>
            c.id === clipId ? { ...c, trim: newTrim, length: newLength } : c
          )
        );
      }
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  function splitClipAtPlayhead() {
    if (!activeClipInfo) return;
    const clip = activeClipInfo;
    const offset = currentTime - clip.start;

    if (offset < 0.5 || offset > clip.length - 0.5) {
      alert("Please move the playhead further inside the clip to split (at least 0.5s from start/end).");
      return;
    }

    const firstLength = Math.round(offset * 10) / 10;
    const secondLength = Math.round((clip.length - offset) * 10) / 10;

    const firstPart: EditClipItem = {
      ...clip,
      length: firstLength,
    };

    const secondPart: EditClipItem = {
      ...clip,
      id: Math.random().toString(36).substring(7),
      trim: (clip.trim || 0) + firstLength,
      length: secondLength,
      transitionIn: undefined,
    };

    const index = clips.findIndex((c) => c.id === clip.id);
    const updated = [...clips];
    updated.splice(index, 1, firstPart, secondPart);
    setClips(updated);
    setSelectedClipId(secondPart.id);
  }

  function addTextOverlay(presetStyle: "minimal" | "block" | "marker" | "future" = "minimal") {
    const newText: TextOverlayItem = {
      id: Math.random().toString(36).substring(7),
      text: presetStyle === "future" ? "CYBER TITLE" : "NEW TITLE",
      position: "bottom",
      style: presetStyle,
      color: presetStyle === "future" ? "#22d3ee" : presetStyle === "marker" ? "#fde047" : "#ffffff",
      start: Math.round(currentTime * 10) / 10,
      length: 3,
      size: "medium",
      x: 50,
      y: 75,
      scale: 1.0,
    };
    setTextOverlays((prev) => [...prev, newText]);
    setSelectedTextId(newText.id);
    setSelectedClipId(null);
  }

  function removeTextOverlay(id: string) {
    setTextOverlays((prev) => prev.filter((t) => t.id !== id));
    if (selectedTextId === id) setSelectedTextId(null);
  }

  async function processUploadedFiles(files: File[]) {
    if (!files || files.length === 0) return;
    setUploadingMedia(true);

    for (const file of files) {
      const isImg = file.type.startsWith("image/") || /\.(jpe?g|png|webp|bmp|gif|svg)$/i.test(file.name);
      const isAud = file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name);
      const localBlobUrl = URL.createObjectURL(file);
      const tempId = Math.random().toString(36).substring(7);

      if (isAud) {
        setSoundtrackUrl(localBlobUrl);
        const form = new FormData();
        form.append("file", file);
        form.append("type", "audio");

        fetch("/api/v1/video/edit/upload", { method: "POST", body: form })
          .then(async (res) => {
            const data = await res.json();
            if (res.ok && data.url) {
              setSoundtrackUrl(data.url);
            } else if (!res.ok) {
              alert(`Soundtrack upload warning: ${data.error || "Server rejected audio"}`);
            }
          })
          .catch((err) => {
            console.error("Audio upload failed:", err);
          });
        continue;
      }

      if (isImg) {
        setClips((prev) => [
          ...prev,
          {
            id: tempId,
            videoUrl: localBlobUrl,
            previewUrl: localBlobUrl,
            length: 5,
            trim: 0,
            transitionIn: prev.length > 0 ? "fade" : undefined,
            filter: "none",
            effect: "zoomIn",
            fit: "cover",
            volume: 0,
            isImage: true,
            uploading: true,
          },
        ]);
        setSelectedClipId(tempId);

        const form = new FormData();
        form.append("file", file);
        form.append("type", "image");

        fetch("/api/v1/video/edit/upload", { method: "POST", body: form })
          .then(async (res) => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to upload image");
            setClips((prev) =>
              prev.map((c) => (c.id === tempId ? { ...c, videoUrl: data.url, uploading: false, uploadError: undefined } : c))
            );
          })
          .catch((err: any) => {
            const msg = err?.message || "Server upload failed";
            console.error("Image upload error:", err);
            setClips((prev) =>
              prev.map((c) => (c.id === tempId ? { ...c, uploading: false, uploadError: msg } : c))
            );
            alert(`Photo upload note: ${msg}. You can continue previewing, but server export requires successful storage.`);
          });
      } else {
        const probe = document.createElement("video");
        probe.preload = "metadata";
        probe.src = localBlobUrl;

        const addVideoClip = (dur: number) => {
          setClips((prev) => [
            ...prev,
            {
              id: tempId,
              videoUrl: localBlobUrl,
              previewUrl: localBlobUrl,
              length: dur,
              trim: 0,
              transitionIn: prev.length > 0 ? "fade" : undefined,
              filter: "none",
              effect: "none",
              fit: "cover",
              volume: 1,
              isImage: false,
              uploading: true,
            },
          ]);
          setSelectedClipId(tempId);

          const form = new FormData();
          form.append("file", file);
          form.append("type", "video");

          fetch("/api/v1/video/edit/upload", { method: "POST", body: form })
            .then(async (res) => {
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Failed to upload video");
              setClips((prev) =>
                prev.map((c) => (c.id === tempId ? { ...c, videoUrl: data.url, uploading: false, uploadError: undefined } : c))
              );
            })
            .catch((err: any) => {
              const msg = err?.message || "Server upload failed";
              console.error("Video upload error:", err);
              setClips((prev) =>
                prev.map((c) => (c.id === tempId ? { ...c, uploading: false, uploadError: msg } : c))
              );
              alert(`Video upload note: ${msg}. You can continue previewing, but server export requires successful storage.`);
            });
        };

        probe.onloadedmetadata = () => {
          const dur = Math.max(1, Math.round((probe.duration || 5) * 10) / 10);
          addVideoClip(dur);
        };
        probe.onerror = () => addVideoClip(5);
      }
    }

    setUploadingMedia(false);
  }

  async function handleRender() {
    if (clips.length === 0) {
      alert("Please add at least one video clip to the timeline.");
      return;
    }

    const hasFailedClip = clips.some((c) => c.uploadError);
    if (hasFailedClip) {
      alert("One or more clips failed to upload to the server. Please remove or re-upload them before exporting.");
      return;
    }

    const stillUploading = clips.some((c) => c.uploading || (c.videoUrl && c.videoUrl.startsWith("blob:")));
    if (stillUploading) {
      alert("Please wait a moment for all video clips to finish uploading to the server before rendering.");
      return;
    }

    setRendering(true);
    try {
      const res = await fetch("/api/v1/video/edit/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          clips: clips.map((c) => ({
            ...c,
            videoUrl: c.videoUrl,
          })),
          soundtrackUrl: soundtrackUrl.startsWith("blob:") ? undefined : (soundtrackUrl.trim() || undefined),
          soundtrackVolume,
          soundtrackStart,
          soundtrackFade,
          textOverlays,
          watermarkUrl: watermarkUrl.startsWith("blob:") ? undefined : (watermarkUrl.trim() || undefined),
          watermarkPosition,
          watermarkOpacity,
          watermarkScale,
          aspectRatio,
          resolution,
          format: exportFormat,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to submit video edit.");
        setRendering(false);
        return;
      }

      const newEdit = data.edit;
      setActiveEdit(newEdit);
      setEditHistory((prev) => [newEdit, ...prev]);
      setUserCredits((c) => (c !== null ? Math.max(0, c - (newEdit.creditCost || 3)) : 0));
    } catch (err: any) {
      alert(err.message || "Failed to render video edit");
      setRendering(false);
    }
  }

  async function handleDeleteEdit(id: string) {
    if (!confirm("Are you sure you want to delete this video edit?")) return;
    try {
      const res = await fetch(`/api/v1/video/edit/${id}`, { method: "DELETE" });
      if (res.ok) {
        setEditHistory((prev) => prev.filter((e) => e.id !== id));
        if (activeEdit?.id === id) setActiveEdit(null);
      }
    } catch {}
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] w-full bg-bg-0 text-fg-0 overflow-hidden select-none">
      {/* Invisible live audio element */}
      {soundtrackUrl && (
        <audio ref={audioPreviewRef} src={soundtrackUrl} preload="auto" />
      )}

      {/* Top Studio Navbar */}
      <div className="h-12 bg-bg-1 border-b border-line px-4 flex items-center justify-between shrink-0 z-30">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-accent" />
            <span className="font-bold text-sm tracking-tight hidden sm:inline">
              Video Studio
            </span>
          </div>
          <div className="h-4 w-[1px] bg-line hidden sm:block" />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xs font-medium bg-transparent border-none text-fg-0 hover:bg-bg-2/50 focus:bg-bg-2 px-2 py-1 rounded transition-colors truncate max-w-[180px] sm:max-w-[240px] outline-none"
            title="Click to rename project"
          />
        </div>

        <div className="flex items-center gap-2.5">
          {/* Draft indicator */}
          {draftAvailable && (
            <div className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>Unsaved Draft</span>
              <button
                type="button"
                onClick={restoreDraft}
                className="font-bold underline ml-1 hover:text-white"
              >
                Restore
              </button>
              <button type="button" onClick={discardDraft} className="ml-1 text-fg-3 hover:text-fg-1">
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Credits Counter */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-bg-2 border border-line text-[11px] text-fg-2">
            <Sparkles className="w-3 h-3 text-accent" />
            <span>Credits: </span>
            <span className="font-semibold text-fg-0 font-mono">
              {userCredits !== null ? userCredits : "..."}
            </span>
          </div>

          {/* Export Action Button */}
          <Button
            size="sm"
            onClick={handleRender}
            disabled={rendering || clips.length === 0}
            className="h-8 px-3.5 gap-1.5 text-xs font-semibold shadow-xs"
          >
            {rendering ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Rendering...
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Render {exportFormat.toUpperCase()}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Middle Workstation Area (Icon Rail + Drawer + Canvas + Inspector) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Far-Left Vertical Icon Rail */}
        <IconRail
          activeTab={sidebarTab}
          isOpen={isSidebarOpen}
          onSelectTab={(tab) => {
            if (sidebarTab === tab && isSidebarOpen) {
              setIsSidebarOpen(false);
            } else {
              setSidebarTab(tab);
              setIsSidebarOpen(true);
            }
          }}
        />

        {/* Collapsible 280px Asset Drawer */}
        <AssetDrawer
          isOpen={isSidebarOpen && sidebarTab !== null}
          activeTab={sidebarTab || "media"}
          onClose={() => setIsSidebarOpen(false)}
          availableVideos={availableVideos}
          onAddClip={addClip}
          onUploadMedia={processUploadedFiles}
          uploadingMedia={uploadingMedia}
          onRefreshAvailableVideos={fetchAvailableVideos}
          soundtrackUrl={soundtrackUrl}
          soundtrackVolume={soundtrackVolume}
          soundtrackStart={soundtrackStart}
          soundtrackFade={soundtrackFade}
          onSetSoundtrack={setSoundtrackUrl}
          onSetVolume={setSoundtrackVolume}
          onSetStart={setSoundtrackStart}
          onSetFade={setSoundtrackFade}
          onUploadAudio={(file) => {
            setUploadingAudio(true);
            const form = new FormData();
            form.append("file", file);
            form.append("type", "audio");
            fetch("/api/v1/video/edit/upload", { method: "POST", body: form })
              .then(async (res) => {
                const data = await res.json();
                if (res.ok && data.url) setSoundtrackUrl(data.url);
              })
              .finally(() => setUploadingAudio(false));
          }}
          uploadingAudio={uploadingAudio}
          onAddTextOverlay={(style) => addTextOverlay(style)}
          onApplyTransition={(trans) => {
            if (selectedClipId) {
              setClips((prev) =>
                prev.map((c) => (c.id === selectedClipId ? { ...c, transitionIn: trans } : c))
              );
            }
          }}
          watermarkUrl={watermarkUrl}
          watermarkOpacity={watermarkOpacity}
          watermarkScale={watermarkScale}
          watermarkPosition={watermarkPosition}
          onUploadWatermark={(file) => {
            setUploadingWatermark(true);
            const form = new FormData();
            form.append("file", file);
            form.append("type", "image");
            fetch("/api/v1/video/edit/upload", { method: "POST", body: form })
              .then(async (res) => {
                const data = await res.json();
                if (res.ok && data.url) {
                  setWatermarkUrl(data.url);
                } else if (!res.ok) {
                  alert(`Watermark logo upload warning: ${data.error || "Server rejected image"}`);
                }
              })
              .catch((err) => {
                console.error("Watermark upload error:", err);
              })
              .finally(() => setUploadingWatermark(false));
          }}
          onSetWatermarkOpacity={setWatermarkOpacity}
          onSetWatermarkScale={setWatermarkScale}
          onSetWatermarkPosition={setWatermarkPosition}
          onRemoveWatermark={() => setWatermarkUrl("")}
          uploadingWatermark={uploadingWatermark}
          editHistory={editHistory}
          activeEdit={activeEdit}
          onSelectEdit={setActiveEdit}
          onDeleteEdit={handleDeleteEdit}
          onRefreshHistory={fetchEditHistory}
        />

        {/* Center: Canvas Viewport & Transport Bar */}
        <div className="flex-1 flex flex-col overflow-hidden bg-bg-0 relative">
          <PreviewCanvas
            aspectRatio={aspectRatio}
            resolution={resolution}
            currentTime={currentTime}
            totalDuration={totalDuration}
            activeClipInfo={activeClipInfo}
            activeTextOverlays={activeTextOverlays}
            watermarkUrl={watermarkUrl}
            watermarkPosition={watermarkPosition}
            watermarkOpacity={watermarkOpacity}
            watermarkScale={watermarkScale}
            activeEdit={activeEdit}
            activeSlot={activeSlot}
            videoSlotARef={videoSlotARef}
            videoSlotBRef={videoSlotBRef}
            isPlaying={isPlaying}
            selectedText={selectedText}
            onSelectText={(id) => {
              setSelectedTextId(id);
              setSelectedClipId(null);
            }}
            onUpdateTextPosition={(id, x, y) => {
              setTextOverlays((prev) =>
                prev.map((t) => (t.id === id ? { ...t, x, y } : t))
              );
            }}
            onUpdateTextScale={(id, scale) => {
              setTextOverlays((prev) =>
                prev.map((t) => (t.id === id ? { ...t, scale } : t))
              );
            }}
          />

          <CanvasTransportBar
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onRewind={() => setCurrentTime(0)}
            currentTime={currentTime}
            totalDuration={totalDuration}
            canSplit={!!activeClipInfo}
            onSplit={splitClipAtPlayhead}
            canDelete={!!selectedClipId || !!selectedTextId}
            onDelete={() => {
              if (selectedClipId) removeClip(selectedClipId);
              if (selectedTextId) removeTextOverlay(selectedTextId);
            }}
            zoom={zoom}
            onZoomIn={() => setZoom((z) => Math.min(60, z + 6))}
            onZoomOut={() => setZoom((z) => Math.max(12, z - 4))}
          />
        </div>

        {/* Right Dynamic Contextual Inspector */}
        <ContextualInspector
          isOpen={isInspectorOpen}
          onToggleOpen={() => setIsInspectorOpen(!isInspectorOpen)}
          selectedClip={selectedClip}
          selectedText={selectedText}
          title={title}
          onChangeTitle={setTitle}
          aspectRatio={aspectRatio}
          onChangeAspectRatio={setAspectRatio}
          exportFormat={exportFormat}
          onChangeExportFormat={setExportFormat}
          resolution={resolution}
          onChangeResolution={setResolution}
          userCredits={userCredits}
          onUpdateClip={(id, updates) => {
            setClips((prev) =>
              prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
            );
          }}
          onDuplicateClip={duplicateClip}
          onRemoveClip={removeClip}
          onUpdateText={(id, updates) => {
            setTextOverlays((prev) =>
              prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
            );
          }}
          onRemoveText={removeTextOverlay}
          onDeselect={() => {
            setSelectedClipId(null);
            setSelectedTextId(null);
          }}
        />
      </div>

      {/* Bottom Full-Width Multi-Track Timeline */}
      <TimelineWorkspace
        clips={clips}
        clipsWithTiming={clipsWithTiming}
        textOverlays={textOverlays}
        soundtrackUrl={soundtrackUrl}
        soundtrackVolume={soundtrackVolume}
        soundtrackStart={soundtrackStart}
        soundtrackFade={soundtrackFade}
        currentTime={currentTime}
        totalDuration={totalDuration}
        zoom={zoom}
        onSetZoom={setZoom}
        selectedClipId={selectedClipId}
        selectedTextId={selectedTextId}
        activeClipInfo={activeClipInfo}
        onSelectClip={(id) => {
          setSelectedClipId(id);
          setSelectedTextId(null);
        }}
        onSelectText={(id) => {
          setSelectedTextId(id);
          setSelectedClipId(null);
        }}
        onSeek={setCurrentTime}
        onSplitClip={splitClipAtPlayhead}
        onDuplicateClip={duplicateClip}
        onMoveClip={moveClip}
        onAddTextOverlay={() => addTextOverlay("minimal")}
        onOpenMediaDrawer={() => {
          setSidebarTab("media");
          setIsSidebarOpen(true);
        }}
        onClipTrimDrag={handleClipTrimDrag}
        onDropFiles={processUploadedFiles}
        onSetTransitionBetween={(idx, transition) => {
          if (idx >= 0 && idx < clips.length - 1) {
            setClips((prev) =>
              prev.map((c, i) => (i === idx + 1 ? { ...c, transitionIn: transition === "none" ? undefined : transition } : c))
            );
          }
        }}
      />
    </div>
  );
}

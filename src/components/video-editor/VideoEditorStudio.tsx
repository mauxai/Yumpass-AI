"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button, Input, Label } from "@/components/ui";
import {
  Scissors,
  Plus,
  Trash2,
  Play,
  Pause,
  Download,
  Music,
  Type,
  Layers,
  Sparkles,
  RefreshCw,
  Film,
  Upload,
  Copy,
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Sliders,
  Clock,
} from "lucide-react";

export type TransitionType =
  | "fade"
  | "wipeLeft"
  | "wipeRight"
  | "slideLeft"
  | "slideRight"
  | "slideUp"
  | "slideDown"
  | "carouselLeft"
  | "carouselRight";

export type FilterType =
  | "none"
  | "greyscale"
  | "sepia"
  | "blur"
  | "boost"
  | "contrast"
  | "darken"
  | "lighten";

export type MotionEffectType =
  | "none"
  | "zoomIn"
  | "zoomOut"
  | "slideLeftSlow"
  | "slideRightSlow"
  | "slideUpSlow"
  | "slideDownSlow";

export interface EditClipItem {
  id: string;
  videoUrl: string;
  previewUrl?: string;
  length: number;
  trim: number;
  transitionIn?: TransitionType;
  transitionOut?: TransitionType;
  filter?: FilterType;
  effect?: MotionEffectType;
  fit?: "cover" | "contain" | "crop";
  speed?: number;
  volume?: number;
  uploading?: boolean;
}

export interface TextOverlayItem {
  id: string;
  text: string;
  position: "center" | "top" | "bottom";
  style: "minimal" | "block" | "marker" | "future";
  color: string;
  background?: string;
  start: number;
  length: number;
  size?: "small" | "medium" | "large";
}

export interface VideoEditRecord {
  id: string;
  title: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  videoUrl: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  aspectRatio: string;
  resolution: string;
  creditCost: number;
  errorMessage?: string | null;
  createdAt: string;
}

const CSS_FILTER_MAP: Record<FilterType, string> = {
  none: "none",
  greyscale: "grayscale(100%)",
  sepia: "sepia(100%)",
  blur: "blur(3px)",
  boost: "saturate(200%) contrast(110%)",
  contrast: "contrast(160%)",
  darken: "brightness(65%)",
  lighten: "brightness(135%)",
};

export function VideoEditorStudio({
  initialVideoUrl,
}: {
  initialVideoUrl?: string;
}) {
  const [title, setTitle] = useState("My Video Edit");
  const [clips, setClips] = useState<EditClipItem[]>([]);
  const [soundtrackUrl, setSoundtrackUrl] = useState("");
  const [soundtrackVolume, setSoundtrackVolume] = useState(0.5);
  const [textOverlays, setTextOverlays] = useState<TextOverlayItem[]>([]);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [resolution, setResolution] = useState<"sd" | "hd" | "1080">("hd");

  // Watermark state
  const [watermarkUrl, setWatermarkUrl] = useState("");
  const [watermarkPosition, setWatermarkPosition] = useState<
    "topRight" | "topLeft" | "bottomRight" | "bottomLeft" | "center"
  >("topRight");
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.85);
  const [watermarkScale, setWatermarkScale] = useState(0.15);

  // Gallery & User history
  const [availableVideos, setAvailableVideos] = useState<{ id: string; url: string; prompt: string }[]>([]);
  const [editHistory, setEditHistory] = useState<VideoEditRecord[]>([]);
  const [activeEdit, setActiveEdit] = useState<VideoEditRecord | null>(null);
  const [rendering, setRendering] = useState(false);
  const [userCredits, setUserCredits] = useState<number | null>(null);

  // Selection & Inspector State
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"timeline" | "watermark" | "audio">("timeline");

  // Timeline & Playhead
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(24); // pixels per second
  const timelineRulerRef = useRef<HTMLDivElement>(null);

  // Custom clip input
  const [customClipUrl, setCustomClipUrl] = useState("");

  // Live video preview
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioPreviewRef = useRef<HTMLAudioElement>(null);

  // Upload refs
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingWatermark, setUploadingWatermark] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const watermarkInputRef = useRef<HTMLInputElement>(null);

  // Compute total duration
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

  // Handle media file upload with instant local preview
  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    type: "video" | "audio" | "watermark"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === "video") {
      setUploadingVideo(true);
      const localBlobUrl = URL.createObjectURL(file);
      const tempClipId = Math.random().toString(36).substring(7);

      // Probe real video duration instantaneously from file header
      const probe = document.createElement("video");
      probe.preload = "metadata";
      probe.src = localBlobUrl;

      const setupClip = (durationSec: number) => {
        setClips((prev) => [
          ...prev,
          {
            id: tempClipId,
            videoUrl: localBlobUrl,
            previewUrl: localBlobUrl,
            length: durationSec,
            trim: 0,
            transitionIn: prev.length > 0 ? "fade" : undefined,
            filter: "none",
            effect: "none",
            fit: "cover",
            volume: 1,
            uploading: true,
          },
        ]);
        setSelectedClipId(tempClipId);
      };

      probe.onloadedmetadata = () => {
        const realDuration = Math.max(1, Math.round((probe.duration || 5) * 10) / 10);
        setupClip(realDuration);
      };

      probe.onerror = () => {
        setupClip(5);
      };

      // Upload in background to avoid blocking the user
      const form = new FormData();
      form.append("file", file);
      form.append("type", "video");

      fetch("/api/v1/video/edit/upload", {
        method: "POST",
        body: form,
      })
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to upload video clip");
          setClips((prev) =>
            prev.map((c) =>
              c.id === tempClipId
                ? { ...c, videoUrl: data.url, uploading: false }
                : c
            )
          );
        })
        .catch((err: any) => {
          alert(err.message || "Failed to upload video clip to server");
          setClips((prev) => prev.filter((c) => c.id !== tempClipId));
        })
        .finally(() => {
          setUploadingVideo(false);
        });
    } else if (type === "audio") {
      setUploadingAudio(true);
      const localBlobUrl = URL.createObjectURL(file);
      setSoundtrackUrl(localBlobUrl);

      const form = new FormData();
      form.append("file", file);
      form.append("type", "audio");

      fetch("/api/v1/video/edit/upload", { method: "POST", body: form })
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to upload soundtrack");
          setSoundtrackUrl(data.url);
        })
        .catch((err: any) => {
          alert(err.message || "Failed to upload audio file");
        })
        .finally(() => {
          setUploadingAudio(false);
        });
    } else {
      setUploadingWatermark(true);
      const localBlobUrl = URL.createObjectURL(file);
      setWatermarkUrl(localBlobUrl);

      const form = new FormData();
      form.append("file", file);
      form.append("type", "video");

      fetch("/api/v1/video/edit/upload", { method: "POST", body: form })
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to upload logo watermark");
          setWatermarkUrl(data.url);
        })
        .catch((err: any) => {
          alert(err.message || "Failed to upload logo");
        })
        .finally(() => {
          setUploadingWatermark(false);
        });
    }

    e.target.value = "";
  }

  // Load initial data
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
  // Real-Time Playhead Transport Loop & Video Sync
  // -------------------------------------------------------------
  const currentVideoSrcRef = useRef<string>("");

  // Synchronize HTML5 video element when activeClip source changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeClipInfo) return;

    const targetUrl = activeClipInfo.previewUrl || activeClipInfo.videoUrl;
    const clipOffset = Math.max(0, currentTime - activeClipInfo.start);
    const targetVideoTime = (activeClipInfo.trim || 0) + clipOffset;

    // If different video source
    if (currentVideoSrcRef.current !== targetUrl && targetUrl) {
      currentVideoSrcRef.current = targetUrl;
      video.src = targetUrl;
      video.load();
      video.onloadedmetadata = () => {
        video.currentTime = targetVideoTime;
        if (isPlaying) {
          video.play().catch(() => {});
        }
      };
      return;
    }

    if (!isPlaying) {
      if (Math.abs(video.currentTime - targetVideoTime) > 0.05) {
        video.currentTime = targetVideoTime;
      }
      if (!video.paused) {
        video.pause();
      }
    }

    // Clip volume
    video.volume = activeClipInfo.volume !== undefined ? activeClipInfo.volume : 1;
  }, [activeClipInfo?.id, activeClipInfo?.previewUrl, activeClipInfo?.videoUrl, activeClipInfo?.trim, isPlaying]);

  // When paused and currentTime changes (scrubbing, trim changes, manual seek)
  useEffect(() => {
    if (isPlaying) return;
    const video = videoRef.current;
    if (!video || !activeClipInfo) return;

    const clipOffset = Math.max(0, currentTime - activeClipInfo.start);
    const targetVideoTime = (activeClipInfo.trim || 0) + clipOffset;

    if (Math.abs(video.currentTime - targetVideoTime) > 0.05) {
      video.currentTime = targetVideoTime;
    }
  }, [currentTime, isPlaying, activeClipInfo]);

  // Smooth playback loop driven by HTML5 video playback
  useEffect(() => {
    if (!isPlaying) {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
      if (audioPreviewRef.current && !audioPreviewRef.current.paused) {
        audioPreviewRef.current.pause();
      }
      return;
    }

    if (totalDuration <= 0) {
      setIsPlaying(false);
      return;
    }

    const video = videoRef.current;
    if (video && video.paused) {
      video.play().catch(() => {});
    }

    let animationFrameId: number;
    let lastTime = performance.now();

    const tick = () => {
      const vid = videoRef.current;
      if (vid && activeClipInfo && !vid.seeking) {
        const trim = activeClipInfo.trim || 0;
        const elapsedInClip = Math.max(0, vid.currentTime - trim);

        if (elapsedInClip >= activeClipInfo.length) {
          const currentIdx = clipsWithTiming.findIndex((c) => c.id === activeClipInfo.id);
          if (currentIdx >= 0 && currentIdx < clipsWithTiming.length - 1) {
            const nextClip = clipsWithTiming[currentIdx + 1];
            setCurrentTime(nextClip.start);
          } else {
            setIsPlaying(false);
            setCurrentTime(0);
            return;
          }
        } else {
          setCurrentTime(activeClipInfo.start + elapsedInClip);
        }
      } else if (!vid) {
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
  }, [isPlaying, totalDuration, activeClipInfo, clipsWithTiming]);

  // Synchronize audio soundtrack
  useEffect(() => {
    const audio = audioPreviewRef.current;
    if (!audio || !soundtrackUrl) return;

    audio.volume = soundtrackVolume;
    if (isPlaying) {
      if (audio.paused) {
        audio.currentTime = currentTime % (audio.duration || 1000);
        audio.play().catch(() => {});
      }
    } else {
      if (!audio.paused) audio.pause();
    }
  }, [soundtrackUrl, soundtrackVolume, isPlaying, currentTime]);

  // -------------------------------------------------------------
  // Timeline Actions: Add, Split, Reorder, Trim, Delete
  // -------------------------------------------------------------
  function addClip(url: string, duration?: number, previewUrl?: string) {
    if (!url) return;
    const newClip: EditClipItem = {
      id: Math.random().toString(36).substring(7),
      videoUrl: url,
      previewUrl: previewUrl || url,
      length: duration || 5,
      trim: 0,
      transitionIn: clips.length > 0 ? "fade" : undefined,
      filter: "none",
      effect: "none",
      fit: "cover",
      volume: 1,
    };
    setClips((prev) => [...prev, newClip]);
    setSelectedClipId(newClip.id);
  }

  function removeClip(id: string) {
    setClips((prev) => prev.filter((c) => c.id !== id));
    if (selectedClipId === id) setSelectedClipId(null);
  }

  function moveClip(index: number, direction: "left" | "right") {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= clips.length) return;
    const updated = [...clips];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setClips(updated);
  }

  function duplicateClip(clip: EditClipItem) {
    const index = clips.findIndex((c) => c.id === clip.id);
    const newClip: EditClipItem = {
      ...clip,
      id: Math.random().toString(36).substring(7),
    };
    const updated = [...clips];
    updated.splice(index + 1, 0, newClip);
    setClips(updated);
    setSelectedClipId(newClip.id);
  }

  // Split active clip at current playhead
  function splitClipAtPlayhead() {
    if (!activeClipInfo) return;
    const clip = activeClipInfo;
    const offset = currentTime - clip.start;

    // Must be at least 0.5s from either boundary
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

  // Text overlay controls
  function addTextOverlay() {
    const newText: TextOverlayItem = {
      id: Math.random().toString(36).substring(7),
      text: "NEW TITLE",
      position: "bottom",
      style: "minimal",
      color: "#ffffff",
      start: Math.round(currentTime * 10) / 10,
      length: 3,
      size: "medium",
    };
    setTextOverlays((prev) => [...prev, newText]);
    setSelectedTextId(newText.id);
    setSelectedClipId(null);
  }

  function removeTextOverlay(id: string) {
    setTextOverlays((prev) => prev.filter((t) => t.id !== id));
    if (selectedTextId === id) setSelectedTextId(null);
  }

  // Handle timeline scrubber drag/click
  const isDraggingRulerRef = useRef(false);

  function updateSeekFromX(clientX: number) {
    if (!timelineRulerRef.current) return;
    const rect = timelineRulerRef.current.getBoundingClientRect();
    const clickX = clientX - rect.left;
    const newTime = Math.max(0, Math.min(totalDuration, clickX / zoom));
    setCurrentTime(Math.round(newTime * 10) / 10);
  }

  function handleRulerMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    isDraggingRulerRef.current = true;
    if (isPlaying) setIsPlaying(false);
    updateSeekFromX(e.clientX);

    const handleMouseMove = (ev: MouseEvent) => {
      if (isDraggingRulerRef.current) {
        updateSeekFromX(ev.clientX);
      }
    };

    const handleMouseUp = () => {
      isDraggingRulerRef.current = false;
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  }

  function handleTimelineSeek(e: React.MouseEvent<HTMLDivElement>) {
    updateSeekFromX(e.clientX);
  }

  // Submit Render
  async function handleRender() {
    if (clips.length === 0) {
      alert("Please add at least one video clip to the timeline.");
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
            // Pass server videoUrl
            videoUrl: c.videoUrl,
          })),
          soundtrackUrl: soundtrackUrl.startsWith("blob:") ? undefined : (soundtrackUrl.trim() || undefined),
          soundtrackVolume,
          textOverlays,
          watermarkUrl: watermarkUrl.startsWith("blob:") ? undefined : (watermarkUrl.trim() || undefined),
          watermarkPosition,
          watermarkOpacity,
          watermarkScale,
          aspectRatio,
          resolution,
          format: "mp4",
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

  const aspectClass =
    aspectRatio === "9:16"
      ? "max-w-[280px] aspect-[9/16]"
      : aspectRatio === "1:1"
      ? "max-w-[360px] aspect-square"
      : "max-w-[560px] aspect-video";

  // Formatted current time string (00:00.0)
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${ms}`;
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto p-3 lg:p-6 pb-20">
      {/* Audio Element for live preview */}
      {soundtrackUrl && (
        <audio ref={audioPreviewRef} src={soundtrackUrl} preload="auto" />
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-bold text-fg-0">Interactive Video Editor</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-accent/10 text-accent border border-accent/20">
              Shotstack Engine
            </span>
          </div>
          <p className="text-xs text-fg-2 mt-1">
            Real-time multi-track timeline • Trimming • Razor Split • Color Filters • Audio & Titles
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg border border-line bg-bg-1 flex items-center gap-2 text-xs text-fg-1">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Credits:</span>
            <strong className="text-fg-0">{userCredits !== null ? userCredits : "..."}</strong>
          </div>
          <Button
            onClick={handleRender}
            disabled={rendering || clips.length === 0}
            className="flex items-center gap-2 shadow-sm font-semibold"
          >
            {rendering ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Rendering Cloud Export...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Render Video (3 Credits)
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Top Workspace Grid: Preview (Left) + Inspector & Settings (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Center: Live Preview Stage */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-4 rounded-xl border border-line bg-bg-1 flex flex-col items-center justify-center relative">
            <div className="w-full flex items-center justify-between pb-3 border-b border-line text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-fg-0">
                  {activeEdit?.status === "COMPLETED" ? "Exported Cloud Result" : "Real-Time Preview"}
                </span>
                <span className="text-fg-3">({formatTime(currentTime)} / {formatTime(totalDuration)})</span>
              </div>
              <div className="flex items-center gap-1 font-mono text-[11px] text-fg-2">
                <span>{aspectRatio}</span>
                <span>•</span>
                <span>{resolution.toUpperCase()}</span>
              </div>
            </div>

            {/* Canvas Video Screen */}
            <div
              className={`w-full ${aspectClass} bg-black rounded-lg overflow-hidden relative shadow-md flex items-center justify-center my-3`}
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
                  <video
                    ref={videoRef}
                    playsInline
                    muted={activeClipInfo.volume === 0}
                    style={{
                      filter: CSS_FILTER_MAP[activeClipInfo.filter || "none"],
                      objectFit: activeClipInfo.fit === "crop" ? "cover" : (activeClipInfo.fit || "cover"),
                    }}
                    className="w-full h-full transition-all duration-300"
                  />

                  {/* Active Text Overlays rendered on preview */}
                  {activeTextOverlays.map((t) => (
                    <div
                      key={t.id}
                      style={{ color: t.color }}
                      className={`absolute px-4 py-1 text-center font-bold tracking-wide pointer-events-none transition-all z-20 ${
                        t.position === "top"
                          ? "top-4 left-1/2 -translate-x-1/2"
                          : t.position === "bottom"
                          ? "bottom-6 left-1/2 -translate-x-1/2"
                          : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                      } ${
                        t.style === "block"
                          ? "bg-black/75 rounded shadow-lg backdrop-blur-xs text-sm lg:text-base"
                          : t.style === "future"
                          ? "uppercase tracking-widest text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] text-base font-mono"
                          : "text-base lg:text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                      }`}
                    >
                      {t.text}
                    </div>
                  ))}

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
                  <p>Add video clips below to start previewing</p>
                </div>
              )}
            </div>

            {/* Transport Control Bar */}
            <div className="w-full flex items-center justify-between pt-2 border-t border-line">
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => setIsPlaying(!isPlaying)}
                  disabled={clips.length === 0}
                  className="h-8 px-3 gap-1.5 text-xs font-medium"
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
                  onClick={() => setCurrentTime(0)}
                  className="px-2 py-1 text-xs text-fg-2 hover:text-fg-0 transition-colors"
                >
                  Rewind
                </button>
                <span className="font-mono text-xs font-semibold text-fg-1 ml-2">
                  {formatTime(currentTime)}
                </span>
              </div>

              {/* Razor Split Button */}
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={splitClipAtPlayhead}
                  disabled={!activeClipInfo}
                  className="h-8 gap-1 text-xs text-fg-1 hover:text-accent hover:border-accent"
                  title="Split active clip at playhead position"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  Split Clip (Playhead)
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Inspector & Settings Tabs */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Settings Tabs */}
          <div className="flex items-center border-b border-line text-xs font-medium">
            <button
              onClick={() => setActiveTab("timeline")}
              className={`pb-2.5 px-3 border-b-2 transition-colors ${
                activeTab === "timeline"
                  ? "border-accent text-accent font-semibold"
                  : "border-transparent text-fg-2 hover:text-fg-0"
              }`}
            >
              Clip Inspector
            </button>
            <button
              onClick={() => setActiveTab("watermark")}
              className={`pb-2.5 px-3 border-b-2 transition-colors ${
                activeTab === "watermark"
                  ? "border-accent text-accent font-semibold"
                  : "border-transparent text-fg-2 hover:text-fg-0"
              }`}
            >
              Branding & Watermark
            </button>
            <button
              onClick={() => setActiveTab("audio")}
              className={`pb-2.5 px-3 border-b-2 transition-colors ${
                activeTab === "audio"
                  ? "border-accent text-accent font-semibold"
                  : "border-transparent text-fg-2 hover:text-fg-0"
              }`}
            >
              Soundtrack
            </button>
          </div>

          {/* TAB 1: CLIP INSPECTOR */}
          {activeTab === "timeline" && (
            <div className="p-4 rounded-xl border border-line bg-bg-1 space-y-4 text-xs">
              {selectedClip ? (
                <>
                  <div className="flex items-center justify-between pb-2 border-b border-line">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-3.5 h-3.5 text-accent" />
                      <span className="font-semibold text-fg-0">
                        Clip Properties (
                        {clips.findIndex((c) => c.id === selectedClip.id) + 1} of {clips.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => duplicateClip(selectedClip)}
                        className="p-1 text-fg-2 hover:text-fg-0"
                        title="Duplicate Clip"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeClip(selectedClip.id)}
                        className="p-1 text-fg-2 hover:text-rose-500"
                        title="Delete Clip"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Length & Trim Inputs */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-[11px] text-fg-2">Duration (Seconds)</Label>
                      <Input
                        type="number"
                        min="0.5"
                        max="60"
                        step="0.5"
                        value={selectedClip.length}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 1;
                          setClips((prev) =>
                            prev.map((c) => (c.id === selectedClip.id ? { ...c, length: val } : c))
                          );
                        }}
                        className="text-xs mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-fg-2">Trim Offset / In-point (s)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="60"
                        step="0.5"
                        value={selectedClip.trim || 0}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setClips((prev) =>
                            prev.map((c) => (c.id === selectedClip.id ? { ...c, trim: val } : c))
                          );
                        }}
                        className="text-xs mt-1"
                      />
                    </div>
                  </div>

                  {/* Filter & Effect */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-[11px] text-fg-2">Color Filter</Label>
                      <select
                        value={selectedClip.filter || "none"}
                        onChange={(e) => {
                          const val = e.target.value as FilterType;
                          setClips((prev) =>
                            prev.map((c) => (c.id === selectedClip.id ? { ...c, filter: val } : c))
                          );
                        }}
                        className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                      >
                        <option value="none">None (Original)</option>
                        <option value="greyscale">Greyscale (B&W)</option>
                        <option value="sepia">Vintage Sepia</option>
                        <option value="boost">Vibrant Boost</option>
                        <option value="contrast">High Contrast</option>
                        <option value="blur">Soft Blur</option>
                        <option value="darken">Moody Darken</option>
                        <option value="lighten">Brighten</option>
                      </select>
                    </div>

                    <div>
                      <Label className="text-[11px] text-fg-2">Ken Burns Motion Effect</Label>
                      <select
                        value={selectedClip.effect || "none"}
                        onChange={(e) => {
                          const val = e.target.value as MotionEffectType;
                          setClips((prev) =>
                            prev.map((c) => (c.id === selectedClip.id ? { ...c, effect: val } : c))
                          );
                        }}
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
                  </div>

                  {/* Transitions In & Out */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-[11px] text-fg-2">Transition In</Label>
                      <select
                        value={selectedClip.transitionIn || "none"}
                        onChange={(e) => {
                          const val = e.target.value === "none" ? undefined : (e.target.value as any);
                          setClips((prev) =>
                            prev.map((c) =>
                              c.id === selectedClip.id ? { ...c, transitionIn: val } : c
                            )
                          );
                        }}
                        className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                      >
                        <option value="none">Cut (None)</option>
                        <option value="fade">Fade In</option>
                        <option value="wipeLeft">Wipe Left</option>
                        <option value="wipeRight">Wipe Right</option>
                        <option value="slideLeft">Slide Left</option>
                        <option value="slideRight">Slide Right</option>
                        <option value="slideUp">Slide Up</option>
                        <option value="carouselLeft">Carousel Left</option>
                      </select>
                    </div>

                    <div>
                      <Label className="text-[11px] text-fg-2">Fit Mode</Label>
                      <select
                        value={selectedClip.fit || "cover"}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          setClips((prev) =>
                            prev.map((c) => (c.id === selectedClip.id ? { ...c, fit: val } : c))
                          );
                        }}
                        className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                      >
                        <option value="cover">Cover (Fill & Crop)</option>
                        <option value="contain">Contain (Letterbox)</option>
                        <option value="crop">Crop</option>
                      </select>
                    </div>
                  </div>

                  {/* Clip Audio Volume */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-fg-2">
                      <span>Clip Audio Volume</span>
                      <span>{Math.round((selectedClip.volume ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={selectedClip.volume ?? 1}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setClips((prev) =>
                          prev.map((c) => (c.id === selectedClip.id ? { ...c, volume: val } : c))
                        );
                      }}
                      className="w-full mt-1.5"
                    />
                  </div>
                </>
              ) : selectedText ? (
                /* TEXT OVERLAY INSPECTOR */
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-line">
                    <span className="font-semibold text-fg-0">Title Overlay Settings</span>
                    <button
                      type="button"
                      onClick={() => removeTextOverlay(selectedText.id)}
                      className="p-1 text-fg-2 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <Label className="text-[11px] text-fg-2">Overlay Text</Label>
                    <Input
                      value={selectedText.text}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTextOverlays((prev) =>
                          prev.map((t) => (t.id === selectedText.id ? { ...t, text: val } : t))
                        );
                      }}
                      className="text-xs mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-[11px] text-fg-2">Start Time (s)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="120"
                        step="0.5"
                        value={selectedText.start}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setTextOverlays((prev) =>
                            prev.map((t) => (t.id === selectedText.id ? { ...t, start: val } : t))
                          );
                        }}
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
                        onChange={(e) => {
                          const val = Number(e.target.value) || 1;
                          setTextOverlays((prev) =>
                            prev.map((t) => (t.id === selectedText.id ? { ...t, length: val } : t))
                          );
                        }}
                        className="text-xs mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-[11px] text-fg-2">Position</Label>
                      <select
                        value={selectedText.position}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          setTextOverlays((prev) =>
                            prev.map((t) => (t.id === selectedText.id ? { ...t, position: val } : t))
                          );
                        }}
                        className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                      >
                        <option value="top">Top</option>
                        <option value="center">Center</option>
                        <option value="bottom">Bottom (Lower Third)</option>
                      </select>
                    </div>

                    <div>
                      <Label className="text-[11px] text-fg-2">Title Style</Label>
                      <select
                        value={selectedText.style}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          setTextOverlays((prev) =>
                            prev.map((t) => (t.id === selectedText.id ? { ...t, style: val } : t))
                          );
                        }}
                        className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                      >
                        <option value="minimal">Minimal Clean</option>
                        <option value="block">Black Box Pill</option>
                        <option value="future">Futuristic Cyber</option>
                        <option value="marker">Marker Highlighter</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-fg-3 space-y-1">
                  <Film className="w-6 h-6 mx-auto opacity-40" />
                  <p>Click any clip or text block on the timeline below to inspect and customize it.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BRANDING & WATERMARK */}
          {activeTab === "watermark" && (
            <div className="p-4 rounded-xl border border-line bg-bg-1 space-y-4 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-line">
                <span className="font-semibold text-fg-0">Brand Watermark / Logo</span>
                {watermarkUrl && (
                  <button
                    type="button"
                    onClick={() => setWatermarkUrl("")}
                    className="text-rose-500 hover:underline text-[11px]"
                  >
                    Remove Logo
                  </button>
                )}
              </div>

              <div>
                <input
                  ref={watermarkInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFileUpload(e, "watermark")}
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
                  {uploadingWatermark ? "Uploading PNG..." : "Upload Logo (PNG with transparency)"}
                </Button>
              </div>

              {watermarkUrl && (
                <div className="space-y-3 pt-2">
                  <div>
                    <Label className="text-[11px] text-fg-2">Position</Label>
                    <select
                      value={watermarkPosition}
                      onChange={(e) => setWatermarkPosition(e.target.value as any)}
                      className="w-full mt-1 px-2.5 py-1.5 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                    >
                      <option value="topRight">Top Right</option>
                      <option value="topLeft">Top Left</option>
                      <option value="bottomRight">Bottom Right</option>
                      <option value="bottomLeft">Bottom Left</option>
                      <option value="center">Center Watermark</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-fg-2">
                      <span>Opacity</span>
                      <span>{Math.round(watermarkOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                      className="w-full mt-1.5"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SOUNDTRACK */}
          {activeTab === "audio" && (
            <div className="p-4 rounded-xl border border-line bg-bg-1 space-y-4 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-line">
                <span className="font-semibold text-fg-0">Background Audio / Soundtrack</span>
                {soundtrackUrl && (
                  <button
                    type="button"
                    onClick={() => setSoundtrackUrl("")}
                    className="text-rose-500 hover:underline text-[11px]"
                  >
                    Clear Audio
                  </button>
                )}
              </div>

              <div>
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/mp3,audio/wav,audio/m4a"
                  onChange={(e) => handleFileUpload(e, "audio")}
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
                  {uploadingAudio ? "Uploading..." : "Upload Audio File (MP3 / WAV)"}
                </Button>
              </div>

              <div>
                <Label className="text-[11px] text-fg-2">Or Audio URL</Label>
                <Input
                  value={soundtrackUrl}
                  onChange={(e) => setSoundtrackUrl(e.target.value)}
                  placeholder="https://example.com/soundtrack.mp3"
                  className="text-xs mt-1"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] text-fg-2">
                  <span>Soundtrack Volume</span>
                  <span>{Math.round(soundtrackVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundtrackVolume}
                  onChange={(e) => setSoundtrackVolume(Number(e.target.value))}
                  className="w-full mt-1.5"
                />
              </div>
            </div>
          )}

          {/* Project Details Box */}
          <div className="p-4 rounded-xl border border-line bg-bg-1 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[11px] text-fg-2">Project Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-[11px] text-fg-2">Aspect Ratio</Label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as any)}
                  className="w-full mt-1 px-2.5 py-2 rounded border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="16:9">16:9 Landscape (YouTube)</option>
                  <option value="9:16">9:16 Vertical (TikTok/Reels)</option>
                  <option value="1:1">1:1 Square (Instagram)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* BOTTOM SECTION: MULTI-TRACK HORIZONTAL TIMELINE WORKSPACE */}
      {/* ------------------------------------------------------------- */}
      <div className="p-4 lg:p-5 rounded-xl border border-line bg-bg-1 space-y-4 shadow-sm">
        {/* Timeline Top Control Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-fg-0">
              <Layers className="w-4 h-4 text-accent" />
              <span>Multi-Track Timeline</span>
            </div>
            <span className="text-[11px] text-fg-3">
              ({clips.length} clips • {totalDuration.toFixed(1)}s total)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Add Title Button */}
            <Button
              size="sm"
              variant="outline"
              onClick={addTextOverlay}
              className="h-7 text-[11px] gap-1 px-2.5"
            >
              <Type className="w-3 h-3 text-accent" />
              Add Title
            </Button>

            {/* Split Playhead */}
            <Button
              size="sm"
              variant="outline"
              onClick={splitClipAtPlayhead}
              disabled={!activeClipInfo}
              className="h-7 text-[11px] gap-1 px-2.5"
            >
              <Scissors className="w-3 h-3 text-accent" />
              Split
            </Button>

            {/* Timeline Zoom Controls */}
            <div className="flex items-center gap-1 border-l border-line pl-2 ml-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(12, z - 4))}
                className="p-1 text-fg-2 hover:text-fg-0 rounded"
                title="Zoom Out Timeline"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-fg-3 w-8 text-center">{zoom}px</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(60, z + 6))}
                className="p-1 text-fg-2 hover:text-fg-0 rounded"
                title="Zoom In Timeline"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* The Horizontal Timeline Canvas Scroll Area */}
        <div className="overflow-x-auto pb-4 pt-1">
          <div
            className="relative select-none min-w-[700px]"
            style={{ width: `${Math.max(700, totalDuration * zoom + 120)}px` }}
          >
            {/* Playhead Needle Bar */}
            <div
              style={{ left: `${currentTime * zoom}px` }}
              className="absolute top-0 bottom-0 w-[2px] bg-accent z-30 pointer-events-none transition-none shadow-[0_0_8px_rgba(var(--accent-rgb),0.8)]"
            >
              <div className="w-3 h-3.5 -ml-[5px] bg-accent rounded-b flex items-center justify-center shadow">
                <div className="w-1 h-1 bg-white rounded-full" />
              </div>
            </div>

            {/* Time Ruler (Seconds Marking) */}
            <div
              ref={timelineRulerRef}
              onMouseDown={handleRulerMouseDown}
              className="h-7 border-b border-line flex items-end cursor-pointer relative bg-bg-2/40 rounded-t"
            >
              {Array.from({ length: Math.ceil(totalDuration) + 5 }).map((_, sec) => (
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

            {/* TRACK 1: Text & Titles Track */}
            <div className="h-10 border-b border-line/60 relative bg-bg-2/20 flex items-center my-1 rounded">
              <div className="absolute left-1 text-[10px] font-semibold text-fg-3 uppercase tracking-wider px-1 bg-bg-1/80 rounded z-10 pointer-events-none">
                Titles
              </div>
              {textOverlays.map((t) => {
                const isSelected = selectedTextId === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => {
                      setSelectedTextId(t.id);
                      setSelectedClipId(null);
                      setActiveTab("timeline");
                    }}
                    style={{
                      left: `${t.start * zoom}px`,
                      width: `${t.length * zoom}px`,
                    }}
                    className={`absolute h-7 rounded px-2 text-[11px] font-medium flex items-center justify-between cursor-pointer border shadow-xs transition-all overflow-hidden truncate ${
                      isSelected
                        ? "bg-amber-500/20 border-amber-500 text-amber-300"
                        : "bg-amber-500/10 border-amber-500/30 text-fg-1 hover:border-amber-500/60"
                    }`}
                  >
                    <span className="truncate font-semibold">{t.text}</span>
                    <span className="text-[9px] font-mono opacity-60 ml-1">{t.length}s</span>
                  </div>
                );
              })}
            </div>

            {/* TRACK 2: Video Clips Track */}
            <div className="h-16 border-b border-line/60 relative bg-bg-2/30 flex items-center my-1 rounded">
              <div className="absolute left-1 text-[10px] font-semibold text-fg-3 uppercase tracking-wider px-1 bg-bg-1/80 rounded z-10 pointer-events-none">
                Video
              </div>
              {clipsWithTiming.map((clip, idx) => {
                const isSelected = selectedClipId === clip.id;
                const isActive = activeClipInfo?.id === clip.id;

                return (
                  <div
                    key={clip.id}
                    onClick={() => {
                      setSelectedClipId(clip.id);
                      setSelectedTextId(null);
                      setActiveTab("timeline");
                    }}
                    style={{
                      left: `${clip.start * zoom}px`,
                      width: `${clip.length * zoom}px`,
                    }}
                    className={`absolute h-13 rounded-md px-2 flex flex-col justify-between cursor-pointer border shadow-sm transition-all overflow-hidden ${
                      isSelected
                        ? "bg-accent/20 border-accent ring-2 ring-accent/30"
                        : isActive
                        ? "bg-bg-2 border-accent/40"
                        : "bg-bg-2 border-line hover:border-fg-3"
                    }`}
                  >
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1 overflow-hidden">
                        <span className="w-4 h-4 rounded-full bg-accent/20 text-accent font-bold text-[9px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-[11px] font-mono font-medium text-fg-0 truncate">
                          Clip #{idx + 1}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveClip(idx, "left");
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
                              moveClip(idx, "right");
                            }}
                            className="p-0.5 text-fg-3 hover:text-fg-0"
                            title="Move Right"
                          >
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pb-1 text-[10px] text-fg-3 font-mono">
                      <span>{clip.length}s</span>
                      {clip.uploading && (
                        <span className="text-amber-400 text-[9px] animate-pulse">☁ Uploading...</span>
                      )}
                      {clip.filter && clip.filter !== "none" && (
                        <span className="text-accent text-[9px] capitalize">{clip.filter}</span>
                      )}
                      {clip.transitionIn && (
                        <span className="text-amber-400 text-[9px]">⚡ {clip.transitionIn}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* TRACK 3: Audio Soundtrack Track */}
            <div className="h-9 relative bg-bg-2/20 flex items-center my-1 rounded">
              <div className="absolute left-1 text-[10px] font-semibold text-fg-3 uppercase tracking-wider px-1 bg-bg-1/80 rounded z-10 pointer-events-none">
                Audio
              </div>
              {soundtrackUrl && (
                <div
                  onClick={() => setActiveTab("audio")}
                  style={{
                    left: "0px",
                    width: `${totalDuration * zoom}px`,
                  }}
                  className="absolute h-7 rounded px-2 text-[11px] font-medium flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 cursor-pointer hover:border-emerald-500"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Music className="w-3 h-3" />
                    <span className="truncate">Soundtrack ({Math.round(soundtrackVolume * 100)}%)</span>
                  </div>
                  <span className="text-[9px] font-mono">Loop</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clip Ingestion Quick Bar */}
        <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-line">
          <input
            ref={videoInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm"
            onChange={(e) => handleFileUpload(e, "video")}
            className="hidden"
          />
          <Button
            type="button"
            variant="default"
            size="sm"
            disabled={uploadingVideo}
            onClick={() => videoInputRef.current?.click()}
            className="shrink-0 text-xs"
          >
            <Upload className={`w-3.5 h-3.5 mr-1 ${uploadingVideo ? "animate-spin" : ""}`} />
            {uploadingVideo ? "Uploading..." : "Upload Video Clip"}
          </Button>

          <div className="flex gap-2 flex-1">
            <Input
              placeholder="Or paste direct video URL (MP4, WebM)..."
              value={customClipUrl}
              onChange={(e) => setCustomClipUrl(e.target.value)}
              className="text-xs"
            />
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={() => {
                if (customClipUrl.trim()) {
                  const url = customClipUrl.trim();
                  const probe = document.createElement("video");
                  probe.preload = "metadata";
                  probe.src = url;
                  probe.onloadedmetadata = () => {
                    const dur = Math.max(1, Math.round((probe.duration || 5) * 10) / 10);
                    addClip(url, dur);
                  };
                  probe.onerror = () => {
                    addClip(url, 5);
                  };
                  setCustomClipUrl("");
                }
              }}
              className="text-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add
            </Button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* GALLERIES: AI Video Library & Cloud Render History */}
      {/* ------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Generated AI Videos to Add */}
        <div className="p-5 rounded-xl border border-line bg-bg-1 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            <h3 className="text-sm font-semibold text-fg-0">Add From AI Generation Gallery</h3>
          </div>
          <p className="text-xs text-fg-3">Click any generated clip below to append it to your timeline:</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
            {availableVideos.length === 0 ? (
              <p className="text-xs text-fg-3 col-span-3">No generated AI videos found.</p>
            ) : (
              availableVideos.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    const probe = document.createElement("video");
                    probe.preload = "metadata";
                    probe.src = v.url;
                    probe.onloadedmetadata = () => {
                      const dur = Math.max(1, Math.round((probe.duration || 5) * 10) / 10);
                      addClip(v.url, dur);
                    };
                    probe.onerror = () => {
                      addClip(v.url, 5);
                    };
                  }}
                  className="group relative rounded-lg overflow-hidden border border-line hover:border-accent aspect-video bg-black flex items-center justify-center transition-all text-left"
                >
                  <video src={v.url} className="w-full h-full object-cover" muted />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-semibold gap-1">
                    <Plus className="w-4 h-4" />
                    Add
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Edit History Gallery */}
        <div className="p-5 rounded-xl border border-line bg-bg-1 space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent" />
            <h3 className="text-sm font-semibold text-fg-0">Your Exported Videos ({editHistory.length})</h3>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {editHistory.length === 0 ? (
              <p className="text-xs text-fg-3">No video edits exported yet.</p>
            ) : (
              editHistory.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveEdit(item)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between text-xs ${
                    activeEdit?.id === item.id
                      ? "border-accent bg-accent/5"
                      : "border-line bg-bg-2/30 hover:border-fg-3"
                  }`}
                >
                  <div className="truncate max-w-[200px]">
                    <div className="font-medium text-fg-0 truncate">{item.title}</div>
                    <div className="text-[10px] text-fg-3 mt-0.5">
                      {item.aspectRatio} • {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        item.status === "COMPLETED"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : item.status === "FAILED"
                          ? "bg-rose-500/10 text-rose-500"
                          : "bg-amber-500/10 text-amber-500 animate-pulse"
                      }`}
                    >
                      {item.status}
                    </span>

                    {item.status === "COMPLETED" && item.videoUrl && (
                      <a
                        href={item.videoUrl}
                        download
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 text-fg-2 hover:text-accent"
                        title="Download MP4"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteEdit(item.id);
                      }}
                      className="p-1 text-fg-3 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

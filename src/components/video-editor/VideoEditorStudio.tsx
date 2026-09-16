"use client";

import { useState, useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";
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
  Maximize2,
  Layers,
  Sparkles,
  RefreshCw,
  Film,
  ExternalLink,
  Upload,
} from "lucide-react";

export interface EditClipItem {
  id: string;
  videoUrl: string;
  length: number;
  trim: number;
  transitionIn?: "fade" | "wipeLeft" | "slideLeft";
  transitionOut?: "fade" | "wipeLeft" | "slideLeft";
}

export interface TextOverlayItem {
  id: string;
  text: string;
  position: "center" | "top" | "bottom";
  style: "minimal" | "block" | "marker" | "future";
  color: string;
  start: number;
  length: number;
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

  const [availableVideos, setAvailableVideos] = useState<{ id: string; url: string; prompt: string }[]>([]);
  const [editHistory, setEditHistory] = useState<VideoEditRecord[]>([]);
  const [activeEdit, setActiveEdit] = useState<VideoEditRecord | null>(null);
  const [rendering, setRendering] = useState(false);
  const [userCredits, setUserCredits] = useState<number | null>(null);

  // New clip input
  const [customClipUrl, setCustomClipUrl] = useState("");

  // Video preview player state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePreviewUrl, setActivePreviewUrl] = useState<string | null>(null);

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, type: "video" | "audio") {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = type === "video";
    if (isVideo) setUploadingVideo(true);
    else setUploadingAudio(true);

    const form = new FormData();
    form.append("file", file);
    form.append("type", type);

    try {
      const res = await fetch("/api/v1/video/edit/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to upload file");
        return;
      }

      if (isVideo) {
        addClip(data.url);
      } else {
        setSoundtrackUrl(data.url);
      }
    } catch (err: any) {
      alert(err.message || "Network error during upload");
    } finally {
      if (isVideo) setUploadingVideo(false);
      else setUploadingAudio(false);
      e.target.value = "";
    }
  }

  // Load generated videos and user credits
  useEffect(() => {
    fetchAvailableVideos();
    fetchUserCredits();
    fetchEditHistory();
  }, []);

  // If an initial video URL was passed in query params
  useEffect(() => {
    if (initialVideoUrl && clips.length === 0) {
      addClip(initialVideoUrl);
      setActivePreviewUrl(initialVideoUrl);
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
      // Fallback to /api/v1/user/profile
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

  function addClip(url: string) {
    if (!url) return;
    const newClip: EditClipItem = {
      id: Math.random().toString(36).substring(7),
      videoUrl: url,
      length: 5,
      trim: 0,
      transitionIn: clips.length > 0 ? "fade" : undefined,
    };
    setClips((prev) => [...prev, newClip]);
    setActivePreviewUrl(url);
  }

  function removeClip(id: string) {
    setClips((prev) => prev.filter((c) => c.id !== id));
  }

  function addTextOverlay() {
    const newText: TextOverlayItem = {
      id: Math.random().toString(36).substring(7),
      text: "NEW TITLE",
      position: "bottom",
      style: "minimal",
      color: "#ffffff",
      start: 0,
      length: 3,
    };
    setTextOverlays((prev) => [...prev, newText]);
  }

  function removeTextOverlay(id: string) {
    setTextOverlays((prev) => prev.filter((t) => t.id !== id));
  }

  const totalEstimatedDuration = clips.reduce((acc, c) => acc + (Number(c.length) || 0), 0);

  async function handleRender() {
    if (clips.length === 0) {
      alert("Please add at least one video clip to the timeline.");
      return;
    }

    setRendering(true);
    try {
      const res = await fetch("/api/v1/video/edit/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          clips,
          soundtrackUrl: soundtrackUrl.trim() || undefined,
          soundtrackVolume,
          textOverlays,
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
      ? "max-w-[380px] aspect-square"
      : "max-w-[620px] aspect-video";

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto p-4 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-bold text-fg-0">Shotstack Video Editor</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-accent/10 text-accent border border-accent/20">
              Cloud Render
            </span>
          </div>
          <p className="text-xs lg:text-sm text-fg-2 mt-1">
            Trim, combine multiple clips, apply cinematic transitions, audio soundtracks, and animated text overlays.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg border border-line bg-bg-1 flex items-center gap-2 text-xs text-fg-1">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>Available Credits:</span>
            <strong className="text-fg-0">{userCredits !== null ? userCredits : "..."}</strong>
          </div>
          <Button
            onClick={handleRender}
            disabled={rendering || clips.length === 0}
            className="flex items-center gap-2"
          >
            {rendering ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Rendering...
              </>
            ) : (
              <>
                <Scissors className="w-4 h-4" />
                Render Video (3 Credits)
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Timeline & Editor Controls */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Project Details & Aspect Ratio */}
          <div className="p-4 rounded-xl border border-line bg-bg-1 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs text-fg-2">Project Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My Video Edit"
                  className="text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-fg-2">Aspect Ratio</Label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-md border border-line bg-bg-2 text-fg-0 text-xs"
                >
                  <option value="16:9">16:9 Landscape (YouTube)</option>
                  <option value="9:16">9:16 Vertical (Reels / TikTok)</option>
                  <option value="1:1">1:1 Square (Instagram)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sequence Timeline Tracks */}
          <div className="p-5 rounded-xl border border-line bg-bg-1 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-semibold text-fg-0">Video Sequence Tracks</h3>
                <span className="text-[11px] text-fg-3">({clips.length} clips • {totalEstimatedDuration}s)</span>
              </div>
            </div>

            {/* Clips List */}
            {clips.length === 0 ? (
              <div className="py-8 text-center border-2 border-dashed border-line rounded-lg text-fg-3 text-xs space-y-2">
                <p>No video clips on the timeline yet.</p>
                <p className="text-[11px]">Select a video from your gallery below or paste a video URL.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {clips.map((clip, idx) => (
                  <div
                    key={clip.id}
                    className="p-3 rounded-lg border border-line bg-bg-2/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-6 h-6 rounded-full bg-accent/10 text-accent font-bold flex items-center justify-center text-[11px] shrink-0">
                        {idx + 1}
                      </div>
                      <div className="truncate max-w-[200px]">
                        <button
                          type="button"
                          onClick={() => setActivePreviewUrl(clip.videoUrl)}
                          className="font-mono text-[11px] text-fg-1 hover:text-accent truncate underline block"
                        >
                          Clip #{idx + 1}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-fg-3 text-[11px]">Duration:</span>
                        <input
                          type="number"
                          min="1"
                          max="60"
                          value={clip.length}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 1;
                            setClips((prev) =>
                              prev.map((c) => (c.id === clip.id ? { ...c, length: val } : c))
                            );
                          }}
                          className="w-14 px-2 py-1 rounded border border-line bg-bg-0 text-fg-0 text-[11px]"
                        />
                        <span className="text-fg-3 text-[11px]">s</span>
                      </div>

                      {idx > 0 && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-fg-3 text-[11px]">Transition:</span>
                          <select
                            value={clip.transitionIn || "none"}
                            onChange={(e) => {
                              const val = e.target.value === "none" ? undefined : (e.target.value as any);
                              setClips((prev) =>
                                prev.map((c) => (c.id === clip.id ? { ...c, transitionIn: val } : c))
                              );
                            }}
                            className="px-2 py-1 rounded border border-line bg-bg-0 text-fg-0 text-[11px]"
                          >
                            <option value="none">Cut (None)</option>
                            <option value="fade">Fade</option>
                            <option value="wipeLeft">Wipe Left</option>
                            <option value="slideLeft">Slide Left</option>
                          </select>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => removeClip(clip.id)}
                        className="p-1 text-fg-3 hover:text-rose-500 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Video & Custom URL row */}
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
                className="shrink-0"
              >
                <Upload className={`w-3.5 h-3.5 mr-1 ${uploadingVideo ? "animate-spin" : ""}`} />
                {uploadingVideo ? "Uploading..." : "Upload Video File"}
              </Button>

              <div className="flex gap-2 flex-1">
                <Input
                  placeholder="Or paste video URL (MP4, WebM)..."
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
                      addClip(customClipUrl.trim());
                      setCustomClipUrl("");
                    }
                  }}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Text Overlays */}
          <div className="p-5 rounded-xl border border-line bg-bg-1 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-semibold text-fg-0">Text & Title Overlays</h3>
              </div>
              <Button type="button" size="sm" variant="default" onClick={addTextOverlay}>
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Text
              </Button>
            </div>

            {textOverlays.length === 0 ? (
              <p className="text-xs text-fg-3">No animated text overlays added.</p>
            ) : (
              <div className="space-y-3">
                {textOverlays.map((textItem) => (
                  <div
                    key={textItem.id}
                    className="p-3 rounded-lg border border-line bg-bg-2/50 flex flex-col sm:flex-row items-center gap-3 text-xs"
                  >
                    <Input
                      value={textItem.text}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTextOverlays((prev) =>
                          prev.map((t) => (t.id === textItem.id ? { ...t, text: val } : t))
                        );
                      }}
                      placeholder="Title or caption..."
                      className="text-xs flex-1"
                    />

                    <select
                      value={textItem.position}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setTextOverlays((prev) =>
                          prev.map((t) => (t.id === textItem.id ? { ...t, position: val } : t))
                        );
                      }}
                      className="px-2 py-1.5 rounded border border-line bg-bg-0 text-fg-0 text-xs"
                    >
                      <option value="top">Top</option>
                      <option value="center">Center</option>
                      <option value="bottom">Bottom (Lower Third)</option>
                    </select>

                    <select
                      value={textItem.style}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setTextOverlays((prev) =>
                          prev.map((t) => (t.id === textItem.id ? { ...t, style: val } : t))
                        );
                      }}
                      className="px-2 py-1.5 rounded border border-line bg-bg-0 text-fg-0 text-xs"
                    >
                      <option value="minimal">Minimal</option>
                      <option value="block">Block</option>
                      <option value="marker">Marker</option>
                      <option value="future">Futuristic</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => removeTextOverlay(textItem.id)}
                      className="p-1 text-fg-3 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Soundtrack / Background Audio */}
          <div className="p-5 rounded-xl border border-line bg-bg-1 space-y-4">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-semibold text-fg-0">Soundtrack & Audio Overlay</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-fg-2">Audio URL (MP3 / WAV)</Label>
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    disabled={uploadingAudio}
                    className="text-[11px] text-accent hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className={`w-3 h-3 ${uploadingAudio ? "animate-spin" : ""}`} />
                    {uploadingAudio ? "Uploading..." : "Upload Audio File"}
                  </button>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/mp3,audio/wav,audio/m4a"
                    onChange={(e) => handleFileUpload(e, "audio")}
                    className="hidden"
                  />
                </div>
                <Input
                  value={soundtrackUrl}
                  onChange={(e) => setSoundtrackUrl(e.target.value)}
                  placeholder="https://example.com/audio.mp3"
                  className="text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-fg-2">Volume ({Math.round(soundtrackVolume * 100)}%)</Label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundtrackVolume}
                  onChange={(e) => setSoundtrackVolume(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Preview & Output */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Active Preview Player */}
          <div className="p-5 rounded-xl border border-line bg-bg-1 flex flex-col items-center justify-center space-y-4">
            <div className="w-full flex items-center justify-between">
              <h3 className="text-sm font-semibold text-fg-0">
                {activeEdit?.status === "COMPLETED" ? "Rendered Result" : "Source Preview"}
              </h3>
              {activeEdit && (
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    activeEdit.status === "COMPLETED"
                      ? "bg-emerald-500/10 text-emerald-500"
                      : activeEdit.status === "PROCESSING" || activeEdit.status === "PENDING"
                      ? "bg-amber-500/10 text-amber-500 animate-pulse"
                      : "bg-rose-500/10 text-rose-500"
                  }`}
                >
                  {activeEdit.status}
                </span>
              )}
            </div>

            <div
              className={`w-full ${aspectClass} bg-black rounded-lg overflow-hidden relative shadow-md flex items-center justify-center`}
            >
              {activeEdit?.videoUrl || activePreviewUrl ? (
                <video
                  ref={videoRef}
                  src={activeEdit?.videoUrl || activePreviewUrl || ""}
                  controls
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 text-fg-3 text-xs space-y-2">
                  <Film className="w-8 h-8 mx-auto opacity-30" />
                  <p>Add video clips to preview</p>
                </div>
              )}
            </div>

            {/* Action Bar for active edit */}
            {activeEdit?.status === "COMPLETED" && activeEdit.videoUrl && (
              <div className="w-full flex items-center justify-between pt-2 border-t border-line">
                <span className="text-xs text-fg-2 truncate">{activeEdit.title}</span>
                <a
                  href={activeEdit.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent/90 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download MP4
                </a>
              </div>
            )}

            {activeEdit?.status === "PROCESSING" && (
              <div className="w-full p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Shotstack is rendering your video in the cloud...</span>
              </div>
            )}

            {activeEdit?.status === "FAILED" && (
              <div className="w-full p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-500">
                {activeEdit.errorMessage || "Rendering failed. Credits have been refunded."}
              </div>
            )}
          </div>

          {/* Generated AI Videos to Add */}
          <div className="p-5 rounded-xl border border-line bg-bg-1 space-y-3">
            <h3 className="text-sm font-semibold text-fg-0">Add From AI Generation Gallery</h3>
            <p className="text-xs text-fg-3">Click any generated clip below to append to your timeline:</p>

            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {availableVideos.length === 0 ? (
                <p className="text-xs text-fg-3 col-span-2">No generated AI videos found.</p>
              ) : (
                availableVideos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => addClip(v.url)}
                    className="group relative rounded-lg overflow-hidden border border-line hover:border-accent aspect-video bg-black flex items-center justify-center transition-all text-left"
                  >
                    <video src={v.url} className="w-full h-full object-cover" muted />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-semibold gap-1">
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
            <h3 className="text-sm font-semibold text-fg-0">Your Edited Videos ({editHistory.length})</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {editHistory.length === 0 ? (
                <p className="text-xs text-fg-3">No video edits completed yet.</p>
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
                            : "bg-amber-500/10 text-amber-500"
                        }`}
                      >
                        {item.status}
                      </span>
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
    </div>
  );
}

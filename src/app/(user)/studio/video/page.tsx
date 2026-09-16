"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { PromptBar, type GenerateFormValues } from "@/components/video-studio/PromptBar";
import { CustomVideoPlayer } from "@/components/video-studio/CustomVideoPlayer";
import { VideoGallery, type VideoRecord } from "@/components/video-studio/VideoGallery";
import { Scissors } from "lucide-react";

export default function VideoStudioPage() {
  const [generating, setGenerating] = useState(false);
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [activeVideo, setActiveVideo] = useState<VideoRecord | null>(null);
  const [userCredits, setUserCredits] = useState(10);

  // Fetch gallery and user credits on mount
  useEffect(() => {
    fetchGallery();
    fetchUserCredits();
  }, []);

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
    } catch {
      // Fallback credit amount
    }
  }

  async function fetchGallery() {
    try {
      const res = await fetch("/api/v1/video/gallery?limit=30");
      if (res.ok) {
        const data = await res.json();
        setVideos(data.items || []);
        if (data.items?.length && !activeVideo) {
          setActiveVideo(data.items[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load gallery:", err);
    }
  }

  // Poll active generation if pending or processing
  useEffect(() => {
    if (!activeVideo || (activeVideo.status !== "PENDING" && activeVideo.status !== "PROCESSING")) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/v1/video/${activeVideo.id}/status`);
        if (res.ok) {
          const data = await res.json();
          if (data.video) {
            setActiveVideo(data.video);
            setVideos((prev) =>
              prev.map((v) => (v.id === data.video.id ? data.video : v))
            );
            if (data.video.status === "COMPLETED" || data.video.status === "FAILED") {
              setGenerating(false);
              fetchUserCredits();
            }
          }
        }
      } catch (err) {
        console.error("Error polling video status:", err);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [activeVideo]);

  async function handleGenerate(values: GenerateFormValues) {
    setGenerating(true);
    try {
      const res = await fetch("/api/v1/video/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to start video generation");
        setGenerating(false);
        return;
      }

      const newVideo = data.video;
      setActiveVideo(newVideo);
      setVideos((prev) => [newVideo, ...prev]);
      setUserCredits((c) => Math.max(0, c - (newVideo.creditCost || 5)));
    } catch (err: any) {
      alert(err.message || "Failed to submit video generation");
      setGenerating(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/v1/video/${id}`, { method: "DELETE" });
      if (res.ok) {
        setVideos((prev) => prev.filter((v) => v.id !== id));
        if (activeVideo?.id === id) {
          setActiveVideo(null);
        }
      }
    } catch (err) {
      console.error("Failed to delete video:", err);
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto p-4 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-fg-0">Video Generation Studio</h1>
          <p className="text-xs lg:text-sm text-fg-2 mt-1">
            Generate cinematic AI videos from text or animate dishes and product images using Fal.ai and Cloudflare R2.
          </p>
        </div>
        <Link
          href={activeVideo?.videoUrl ? `/studio/video/editor?videoUrl=${encodeURIComponent(activeVideo.videoUrl)}` : "/studio/video/editor"}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-bg-1 border border-line hover:border-accent text-fg-0 text-xs font-semibold shadow-sm transition-colors shrink-0"
        >
          <Scissors className="w-4 h-4 text-accent" />
          Open Video Editor
        </Link>
      </div>

      {/* Generation Bar */}
      <PromptBar
        generating={generating}
        onGenerate={handleGenerate}
        userCredits={userCredits}
      />

      {/* Main Preview Player */}
      <CustomVideoPlayer
        videoUrl={activeVideo?.videoUrl || null}
        aspectRatio={activeVideo?.aspectRatio || "16:9"}
        prompt={activeVideo?.prompt}
        status={activeVideo?.status}
      />

      {/* Generation History Gallery */}
      <VideoGallery
        videos={videos}
        activeVideoId={activeVideo?.id}
        onSelectVideo={(vid) => setActiveVideo(vid)}
        onDeleteVideo={handleDelete}
      />
    </div>
  );
}

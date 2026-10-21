"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { toast } from "@/lib/toast";
import { useT } from "@/lib/i18n";
import { Film, Scissors, Sparkles, Upload } from "lucide-react";

interface NewVideoProjectButtonProps {
  label?: string;
  className?: string;
  size?: "sm" | "md";
}

export function NewVideoProjectButton({
  label,
  className,
  size = "md",
}: NewVideoProjectButtonProps) {
  const router = useRouter();
  const { t } = useT();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [showChoiceModal, setShowChoiceModal] = useState(false);

  const displayLabel = label ?? t("projects.newVideoProject") ?? "New video project";

  // Escape key closes modal
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setShowChoiceModal(false);
    }
    if (showChoiceModal) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [showChoiceModal]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error(
        t("dashboard.invalidFileType") || "Invalid file type",
        t("dashboard.uploadVideoHint") || "Please upload an MP4, WebM, or MOV video file.",
      );
      return;
    }

    setShowChoiceModal(false);
    setLoading(true);
    const toastId = toast.loading(
      "Uploading video clip...",
      "Preparing your video for the timeline editor.",
    );

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/v1/video/edit/upload", {
        method: "POST",
        body: form,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      toast.resolve(
        toastId,
        "success",
        "Video uploaded!",
        "Opening video editor...",
      );

      const targetUrl = data.url
        ? `/studio/video/editor?videoUrl=${encodeURIComponent(data.url)}`
        : "/studio/video/editor";
      router.push(targetUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      toast.resolve(toastId, "error", "Upload failed", msg);
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const defaultClasses =
    size === "sm"
      ? "h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-accent text-[var(--accent-fg)] text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-sm"
      : "h-9 px-4 inline-flex items-center gap-2 rounded-lg bg-accent text-[var(--accent-fg)] text-[13px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-sm";

  return (
    <>
      <button
        type="button"
        onClick={() => setShowChoiceModal(true)}
        disabled={loading}
        className={className ?? defaultClasses}
      >
        <Icon
          name="plus"
          size={size === "sm" ? 13 : 14}
          className={loading ? "opacity-50" : ""}
        />
        <span>{loading ? "Uploading..." : displayLabel}</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Two-Card Choice Modal */}
      {showChoiceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowChoiceModal(false)}
        >
          <div
            className="relative w-full max-w-lg bg-bg-1 border border-line-2 rounded-2xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-line-2">
              <div>
                <h3 className="text-base font-bold text-fg-0">Start New Video Project</h3>
                <p className="text-[12px] text-fg-3 mt-0.5">
                  Choose how you would like to begin creating your video
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowChoiceModal(false)}
                className="w-8 h-8 rounded-lg bg-bg-2 hover:bg-bg-3 text-fg-3 hover:text-fg-0 flex items-center justify-center transition-colors"
              >
                <Icon name="close" size={14} />
              </button>
            </div>

            {/* Two Cards Choice */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Card 1: Generate with AI */}
              <button
                type="button"
                onClick={() => {
                  setShowChoiceModal(false);
                  router.push("/studio/video");
                }}
                className="group relative p-5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 hover:border-accent transition-all text-left flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/25 flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                    <Sparkles className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-fg-0 flex items-center gap-1.5">
                      <span>Generate with AI</span>
                      <Icon
                        name="arrowRight"
                        size={12}
                        className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-accent"
                      />
                    </div>
                    <div className="text-[11px] text-fg-3 mt-1 leading-relaxed">
                      Generate cinematic AI videos from text prompts or animate images.
                    </div>
                  </div>
                </div>

                <div className="text-[10px] font-semibold uppercase tracking-wider text-accent mono">
                  Text to Video →
                </div>
              </button>

              {/* Card 2: Open Video Editor */}
              <button
                type="button"
                onClick={() => {
                  setShowChoiceModal(false);
                  router.push("/studio/video/editor");
                }}
                className="group relative p-5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 hover:border-accent transition-all text-left flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
                    <Scissors className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-fg-0 flex items-center gap-1.5">
                      <span>Timeline Editor</span>
                      <Icon
                        name="arrowRight"
                        size={12}
                        className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-purple-400"
                      />
                    </div>
                    <div className="text-[11px] text-fg-3 mt-1 leading-relaxed">
                      Assemble multi-track clips, add audio, watermarks, text overlays, and export.
                    </div>
                  </div>
                </div>

                <div className="text-[10px] font-semibold uppercase tracking-wider text-purple-400 mono">
                  Multi-track Editor →
                </div>
              </button>
            </div>

            {/* Quick Upload Action */}
            <div className="pt-2 border-t border-line-2 flex items-center justify-between text-xs text-fg-3">
              <span>Have a clip to edit right now?</span>
              <button
                type="button"
                onClick={() => {
                  setShowChoiceModal(false);
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1 text-accent hover:underline font-medium"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload & Edit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

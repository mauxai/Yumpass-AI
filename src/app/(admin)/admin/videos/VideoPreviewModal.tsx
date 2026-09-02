"use client";

import React from "react";
import { X, Play, RefreshCw, Undo2, Trash2, ExternalLink, AlertCircle, CheckCircle2, Clock } from "lucide-react";

export interface VideoItem {
  id: string;
  userId: string;
  prompt: string;
  negativePrompt?: string | null;
  sourceImageUrl?: string | null;
  aspectRatio: string;
  modelId: string;
  provider: string;
  duration: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  storageKey?: string | null;
  creditCost: number;
  requestId?: string | null;
  errorMessage?: string | null;
  metadata?: any;
  createdAt: string;
  user?: {
    id: string;
    name?: string | null;
    email: string;
    avatar?: string | null;
  };
}

interface VideoPreviewModalProps {
  video: VideoItem;
  onClose: () => void;
  onRefresh: () => void;
}

export function VideoPreviewModal({ video, onClose, onRefresh }: VideoPreviewModalProps) {
  const [loadingAction, setLoadingAction] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleAction(action: "recheck" | "refund" | "delete") {
    if (action === "delete" && !window.confirm("Are you sure you want to delete this video record?")) {
      return;
    }

    setLoadingAction(action);
    setError(null);

    try {
      if (action === "delete") {
        const res = await fetch(`/api/v1/admin/videos/${video.id}`, { method: "DELETE" });
        const data = await res.json();
        if (data.success) {
          onRefresh();
          onClose();
        } else {
          setError(data.error || "Failed to delete");
        }
      } else {
        const res = await fetch(`/api/v1/admin/videos/${video.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        const data = await res.json();
        if (data.success) {
          onRefresh();
          if (action === "refund") {
            alert(data.message || "Credits refunded successfully");
          }
        } else {
          setError(data.error || "Action failed");
        }
      }
    } catch (err: any) {
      setError(err?.message || "Network error");
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="bg-bg-1 border border-line rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-semibold text-fg-0">Video Job Inspector</span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-medium uppercase ${
              video.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-500" :
              video.status === "FAILED" ? "bg-red-500/10 text-red-500" :
              "bg-amber-500/10 text-amber-500"
            }`}>
              {video.status}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-fg-3 hover:text-fg-0 transition-colors p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 flex-1">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-md text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Video Player or Placeholder */}
          <div className="w-full bg-black/40 rounded-lg overflow-hidden border border-line flex items-center justify-center min-h-[260px] max-h-[380px]">
            {video.videoUrl ? (
              <video
                src={video.videoUrl}
                controls
                autoPlay
                loop
                playsInline
                className="w-full h-full max-h-[380px] object-contain"
              />
            ) : video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt="Thumbnail"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center p-6 text-fg-3">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-40 animate-pulse" />
                <p className="text-xs">No video preview available</p>
                {video.status === "PROCESSING" && (
                  <p className="text-[11px] text-amber-400 mt-1">Generation is in progress on Fal.ai queue</p>
                )}
              </div>
            )}
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-bg-2 rounded-lg border border-line">
              <span className="text-fg-3 block mb-1">User</span>
              <div className="font-medium text-fg-0 truncate">
                {video.user?.name || video.user?.email || video.userId}
              </div>
              <div className="text-fg-3 text-[11px] truncate">{video.user?.email}</div>
            </div>

            <div className="p-3 bg-bg-2 rounded-lg border border-line">
              <span className="text-fg-3 block mb-1">Model &amp; Ratio</span>
              <div className="font-medium text-fg-0 truncate">{video.modelId}</div>
              <div className="text-fg-3 text-[11px]">{video.aspectRatio} · {video.duration}s · {video.creditCost} credits</div>
            </div>
          </div>

          {/* Prompt */}
          <div className="p-3 bg-bg-2 rounded-lg border border-line text-xs">
            <span className="text-fg-3 block mb-1">Prompt</span>
            <p className="text-fg-0 whitespace-pre-wrap leading-relaxed">{video.prompt}</p>
          </div>

          {video.negativePrompt && (
            <div className="p-3 bg-bg-2 rounded-lg border border-line text-xs">
              <span className="text-fg-3 block mb-1">Negative Prompt</span>
              <p className="text-fg-2 whitespace-pre-wrap">{video.negativePrompt}</p>
            </div>
          )}

          {video.errorMessage && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs">
              <span className="text-red-400 font-semibold block mb-1">Failure Error Message</span>
              <p className="text-red-500 font-mono text-[11px] whitespace-pre-wrap">{video.errorMessage}</p>
            </div>
          )}

          {video.requestId && (
            <div className="flex items-center justify-between text-[11px] text-fg-3 font-mono">
              <span>Fal Request ID: {video.requestId}</span>
              <span>Created: {new Date(video.createdAt).toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-line bg-bg-2 flex items-center justify-between gap-2 flex-wrap">
          <button
            onClick={() => handleAction("delete")}
            disabled={loadingAction !== null}
            className="px-3 py-1.5 rounded-md border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Record
          </button>

          <div className="flex items-center gap-2">
            {video.status === "FAILED" && (
              <button
                onClick={() => handleAction("refund")}
                disabled={loadingAction !== null}
                className="px-3 py-1.5 rounded-md border border-line bg-bg-1 hover:bg-bg-3 text-fg-0 text-xs font-medium flex items-center gap-1.5"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Refund {video.creditCost} Credits
              </button>
            )}

            {(video.status === "PROCESSING" || video.status === "PENDING") && (
              <button
                onClick={() => handleAction("recheck")}
                disabled={loadingAction !== null}
                className="px-3 py-1.5 rounded-md border border-line bg-bg-1 hover:bg-bg-3 text-fg-0 text-xs font-medium flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAction === "recheck" ? "animate-spin" : ""}`} />
                Sync Fal Status
              </button>
            )}

            {video.videoUrl && (
              <a
                href={video.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-md bg-accent text-bg-0 text-xs font-medium flex items-center gap-1.5 hover:opacity-90"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Source Video
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

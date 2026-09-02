"use client";

import React, { useState, useEffect } from "react";
import { Film, Search, RefreshCw, Filter, Play, AlertCircle, CheckCircle2, Clock, Trash2, ExternalLink } from "lucide-react";
import { VideoPreviewModal, type VideoItem } from "./VideoPreviewModal";

export function VideosContent() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modelFilter, setModelFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  async function fetchVideos(targetPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("limit", "16");
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (modelFilter !== "ALL") params.set("model", modelFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const res = await fetch(`/api/v1/admin/videos?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setVideos(data.videos || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
        setPage(data.page || 1);
      }
    } catch (err) {
      console.error("Failed to load videos", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchVideos(1);
  }, [statusFilter, modelFilter]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchVideos(1);
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold text-fg-0 tracking-tight flex items-center gap-2">
            <Film className="w-5 h-5 text-accent" />
            Video Studio Management
          </h1>
          <p className="text-[12px] sm:text-[13px] text-fg-3 mt-0.5">
            Monitor, inspect, playback, and moderate all AI video generations across the platform ({totalCount} total jobs).
          </p>
        </div>

        <button
          onClick={() => fetchVideos(page)}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg border border-line bg-bg-1 hover:bg-bg-2 text-[13px] text-fg-1 flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-bg-1 border border-line rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-fg-3 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by prompt, user email, or request ID..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-line bg-bg-2 text-fg-0 text-[13px] focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-accent text-bg-0 text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-line bg-bg-2 text-fg-1 text-[13px]"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="PROCESSING">Processing</option>
            <option value="FAILED">Failed</option>
            <option value="PENDING">Pending</option>
          </select>

          <select
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-line bg-bg-2 text-fg-1 text-[13px]"
          >
            <option value="ALL">All Models</option>
            <option value="kling">Kling 1.5</option>
            <option value="minimax">Minimax</option>
            <option value="luma">Luma Dream</option>
            <option value="wan">Wan 2.1</option>
          </select>
        </div>
      </div>

      {/* Video Grid */}
      {loading ? (
        <div className="p-16 text-center text-fg-3">
          <RefreshCw className="w-7 h-7 animate-spin mx-auto mb-3 opacity-50" />
          <p className="text-sm">Loading video generations...</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="p-16 text-center bg-bg-1 border border-line rounded-xl text-fg-3">
          <Film className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium text-fg-1">No video jobs found</p>
          <p className="text-xs mt-1">Try adjusting your status or search filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {videos.map((v) => {
            const isCompleted = v.status === "COMPLETED";
            const isFailed = v.status === "FAILED";
            const isProcessing = v.status === "PROCESSING" || v.status === "PENDING";

            return (
              <div
                key={v.id}
                onClick={() => setSelectedVideo(v)}
                className="group bg-bg-1 border border-line hover:border-accent/40 rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-md flex flex-col"
              >
                {/* Media Preview Box */}
                <div className="relative aspect-video bg-black/60 overflow-hidden flex items-center justify-center">
                  {v.videoUrl ? (
                    <video
                      src={v.videoUrl}
                      muted
                      preload="metadata"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : v.thumbnailUrl ? (
                    <img
                      src={v.thumbnailUrl}
                      alt="Thumbnail"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-3 text-fg-3">
                      {isProcessing ? (
                        <Clock className="w-6 h-6 mx-auto mb-1 animate-pulse text-amber-400" />
                      ) : (
                        <AlertCircle className="w-6 h-6 mx-auto mb-1 text-red-400" />
                      )}
                      <span className="text-[11px] block uppercase font-medium">{v.status}</span>
                    </div>
                  )}

                  {/* Overlay Play Badge */}
                  {isCompleted && (
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <div className="w-10 h-10 rounded-full bg-accent/90 text-bg-0 flex items-center justify-center shadow-lg">
                        <Play className="w-4 h-4 ml-0.5" />
                      </div>
                    </div>
                  )}

                  {/* Status Tag */}
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase ${
                      isCompleted ? "bg-emerald-500/90 text-white" :
                      isFailed ? "bg-red-500/90 text-white" :
                      "bg-amber-500/90 text-black"
                    }`}>
                      {v.status}
                    </span>
                  </div>

                  <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-[10px] text-white font-mono">
                    {v.duration}s · {v.aspectRatio}
                  </div>
                </div>

                {/* Details Footer */}
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-[12px] font-medium text-fg-0 line-clamp-2 leading-snug">
                      {v.prompt}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-line flex items-center justify-between text-[11px] text-fg-3">
                    <span className="truncate max-w-[120px]">
                      {v.user?.name || v.user?.email || "User"}
                    </span>
                    <span className="font-mono text-accent">
                      {v.creditCost} credits
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => fetchVideos(page - 1)}
            disabled={page <= 1 || loading}
            className="px-3 py-1 rounded-md border border-line bg-bg-1 text-xs text-fg-2 hover:text-fg-0 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-fg-3 px-2">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => fetchVideos(page + 1)}
            disabled={page >= totalPages || loading}
            className="px-3 py-1 rounded-md border border-line bg-bg-1 text-xs text-fg-2 hover:text-fg-0 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Inspector Modal */}
      {selectedVideo && (
        <VideoPreviewModal
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
          onRefresh={() => fetchVideos(page)}
        />
      )}
    </div>
  );
}

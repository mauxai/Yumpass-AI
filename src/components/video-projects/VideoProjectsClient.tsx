"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { NewVideoProjectButton } from "@/components/NewVideoProjectButton";
import { Play, Download, Trash2, Scissors, Film, Clock, ExternalLink } from "lucide-react";
import { toast } from "@/lib/toast";

export interface UnifiedVideoProject {
  id: string;
  type: "edit" | "generation";
  title: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  aspectRatio: string;
  resolution?: string;
  duration?: number | null;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  modelId?: string;
  sourceImageUrl?: string | null;
}

interface VideoProjectsClientProps {
  initialProjects: UnifiedVideoProject[];
  total: number;
  page: number;
  pageSize: number;
  currentQuery: string;
  currentTab: "edits" | "generations" | "all";
}

export function VideoProjectsClient({
  initialProjects,
  total,
  page,
  pageSize,
  currentQuery,
  currentTab,
}: VideoProjectsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [projects, setProjects] = useState<UnifiedVideoProject[]>(initialProjects);
  const [activeProject, setActiveProject] = useState<UnifiedVideoProject | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  // Handle ESC key to close modal
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveProject(null);
    }
    if (activeProject) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [activeProject]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function updateFilter(newTab?: string, newQ?: string, newPage?: number) {
    const params = new URLSearchParams();
    const tabVal = newTab !== undefined ? newTab : currentTab;
    const qVal = newQ !== undefined ? newQ : currentQuery;
    const pageVal = newPage !== undefined ? newPage : 1;

    if (tabVal && tabVal !== "edits") params.set("tab", tabVal);
    if (qVal) params.set("q", qVal);
    if (pageVal > 1) params.set("page", String(pageVal));

    const qs = params.toString();
    router.push(`/projects/video${qs ? `?${qs}` : ""}`);
  }

  async function handleDelete(project: UnifiedVideoProject) {
    if (!confirm(`Are you sure you want to delete "${project.title}"?`)) return;

    setDeletingId(project.id);
    const toastId = toast.loading("Deleting video project...", "Removing files from storage.");

    try {
      const endpoint =
        project.type === "edit"
          ? `/api/v1/video/edit/${project.id}`
          : `/api/v1/video/${project.id}`;

      const res = await fetch(endpoint, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete project");
      }

      toast.resolve(toastId, "success", "Deleted", "Video project removed successfully.");
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      if (activeProject?.id === project.id) {
        setActiveProject(null);
      }
      router.refresh();
    } catch (err: any) {
      toast.resolve(toastId, "error", "Delete failed", err.message || "Failed to delete project");
    } finally {
      setDeletingId(null);
    }
  }

  function formatDuration(sec?: number | null) {
    if (!sec) return null;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  return (
    <div className="space-y-5">
      {/* Toolbar & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap">
        {/* Search */}
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const q = (formData.get("q") as string) || "";
              updateFilter(undefined, q, 1);
            }}
            className="relative flex items-center w-full"
          >
            <input
              name="q"
              defaultValue={currentQuery}
              placeholder="Search video projects…"
              className="w-full h-9 pl-3 pr-9 rounded-lg bg-bg-2 border border-line-2 text-fg-0 text-[13px] outline-none focus:border-accent-line placeholder:text-fg-4"
            />
            <button
              type="submit"
              className="absolute right-0 h-9 w-9 flex items-center justify-center rounded-r-lg text-fg-3 hover:text-fg-0"
              title="Search"
            >
              <Icon name="search" size={13} />
            </button>
          </form>

          {currentQuery && (
            <button
              type="button"
              onClick={() => updateFilter(undefined, "", 1)}
              className="h-9 px-3 flex items-center rounded-lg border border-line-2 text-fg-2 text-[12px] hover:bg-bg-2 shrink-0"
            >
              Clear
            </button>
          )}
        </div>

        {/* Right action & New Video Project Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/studio/video"
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-line-2 bg-bg-2 hover:bg-bg-3 text-fg-1 text-[12px] font-medium transition-colors"
          >
            <Icon name="sparkles" size={13} className="text-accent" />
            <span>AI Studio</span>
          </Link>
          <NewVideoProjectButton />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-bg-2 border border-line-2 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => updateFilter("edits", undefined, 1)}
          className={`h-7 px-3 rounded-lg text-[12px] font-medium transition-all ${
            currentTab === "edits"
              ? "bg-bg-0 text-fg-0 shadow-sm border border-line"
              : "text-fg-3 hover:text-fg-1"
          }`}
        >
          Timeline Edits
        </button>
        <button
          type="button"
          onClick={() => updateFilter("generations", undefined, 1)}
          className={`h-7 px-3 rounded-lg text-[12px] font-medium transition-all ${
            currentTab === "generations"
              ? "bg-bg-0 text-fg-0 shadow-sm border border-line"
              : "text-fg-3 hover:text-fg-1"
          }`}
        >
          AI Generated
        </button>
        <button
          type="button"
          onClick={() => updateFilter("all", undefined, 1)}
          className={`h-7 px-3 rounded-lg text-[12px] font-medium transition-all ${
            currentTab === "all"
              ? "bg-bg-0 text-fg-0 shadow-sm border border-line"
              : "text-fg-3 hover:text-fg-1"
          }`}
        >
          All Videos
        </button>
      </div>

      {/* Grid of Projects */}
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-bg-1 py-20 flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-full bg-bg-3 flex items-center justify-center text-fg-3">
            <Film className="w-6 h-6 text-fg-3" />
          </div>
          <div className="text-[14px] font-medium text-fg-0">
            {currentQuery ? "No video projects match your search" : "No video projects yet"}
          </div>
          <div className="text-[12px] text-fg-3 max-w-[280px]">
            {currentQuery
              ? "Try searching for a different title or prompt."
              : "Create a timeline edit or generate an AI video with your prompt."}
          </div>
          {!currentQuery && (
            <NewVideoProjectButton
              label="Create video project"
              className="mt-2 h-9 px-4 inline-flex items-center gap-2 rounded-lg bg-accent text-[var(--accent-fg)] text-[13px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {projects.map((p) => {
            const hasPreview = !!p.thumbnailUrl || !!p.videoUrl;

            return (
              <div
                key={`${p.type}-${p.id}`}
                onClick={() => setActiveProject(p)}
                className="group rounded-2xl border border-line bg-bg-1 overflow-hidden hover:border-accent/40 hover:shadow-md transition-all cursor-pointer flex flex-col"
              >
                {/* Thumbnail / Video Preview Area */}
                <div className="aspect-[16/9] bg-bg-2 relative flex items-center justify-center border-b border-line overflow-hidden">
                  {p.thumbnailUrl ? (
                    <img
                      src={p.thumbnailUrl}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : p.videoUrl ? (
                    <video
                      src={p.videoUrl}
                      preload="metadata"
                      muted
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-bg-3 flex items-center justify-center text-fg-3 group-hover:text-accent transition-colors">
                      <Film className="w-6 h-6" />
                    </div>
                  )}

                  {/* Play Button Overlay on Hover */}
                  {p.videoUrl && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-accent text-[var(--accent-fg)] flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md backdrop-blur-md shadow-sm ${
                        p.status === "COMPLETED"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : p.status === "FAILED"
                          ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                          : "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>

                  {/* Duration / Aspect Badge */}
                  <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                    {p.duration ? (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/70 text-white backdrop-blur-sm mono">
                        {formatDuration(p.duration)}
                      </span>
                    ) : null}
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-black/60 text-white/90 backdrop-blur-sm">
                      {p.aspectRatio}
                    </span>
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[13px] font-semibold text-fg-0 line-clamp-1 group-hover:text-accent transition-colors">
                      {p.title}
                    </div>
                    <div className="text-[11px] text-fg-3 mt-1 flex items-center gap-1.5">
                      <span className="capitalize">{p.type === "edit" ? "Timeline Edit" : "AI Generation"}</span>
                      <span>•</span>
                      <span>{p.resolution?.toUpperCase() || "HD"}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-line-2 text-[11px] text-fg-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-fg-4" />
                      {new Date(p.updatedAt || p.createdAt).toLocaleDateString()}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(p);
                      }}
                      disabled={deletingId === p.id}
                      className="p-1 rounded text-fg-4 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-[12px] text-fg-3">
            Page {page} of {totalPages} · {total} total
          </span>
          <div className="flex items-center gap-1">
            {page > 1 && (
              <button
                type="button"
                onClick={() => updateFilter(undefined, undefined, page - 1)}
                className="h-8 px-3 inline-flex items-center rounded-lg border border-line-2 bg-bg-2 text-fg-1 text-[12px] hover:bg-bg-3"
              >
                ← Prev
              </button>
            )}
            {page < totalPages && (
              <button
                type="button"
                onClick={() => updateFilter(undefined, undefined, page + 1)}
                className="h-8 px-3 inline-flex items-center rounded-lg border border-line-2 bg-bg-2 text-fg-1 text-[12px] hover:bg-bg-3"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Interactive Video Player Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-bg-1 border border-line-2 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 flex items-center justify-between border-b border-line-2">
              <div className="flex items-center gap-2.5 truncate pr-4">
                <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center text-accent shrink-0">
                  <Film className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <h3 className="text-sm font-bold text-fg-0 truncate">{activeProject.title}</h3>
                  <div className="flex items-center gap-2 text-[11px] text-fg-3 mt-0.5">
                    <span className="font-medium text-accent">
                      {activeProject.type === "edit" ? "Timeline Edit" : "AI Generation"}
                    </span>
                    <span>•</span>
                    <span>{new Date(activeProject.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="w-8 h-8 rounded-lg bg-bg-2 hover:bg-bg-3 text-fg-3 hover:text-fg-0 flex items-center justify-center transition-colors shrink-0"
              >
                <Icon name="close" size={14} />
              </button>
            </div>

            {/* Video Player Display */}
            <div className="relative bg-black flex items-center justify-center min-h-[300px] max-h-[55vh] overflow-hidden">
              {activeProject.videoUrl ? (
                <video
                  src={activeProject.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[55vh] w-auto max-w-full object-contain"
                />
              ) : (
                <div className="p-12 text-center space-y-3">
                  <Film className="w-12 h-12 text-fg-3 mx-auto" />
                  <div className="text-sm text-fg-2">
                    {activeProject.status === "PROCESSING" || activeProject.status === "PENDING"
                      ? "This video is currently processing. Please check back in a moment."
                      : activeProject.status === "FAILED"
                      ? "Rendering failed for this video."
                      : "No video stream available."}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer & Actions */}
            <div className="p-4 sm:p-5 bg-bg-2/50 border-t border-line-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Metadata tags */}
              <div className="flex items-center gap-2 text-xs text-fg-3 flex-wrap">
                <span className="px-2 py-1 rounded-md bg-bg-2 border border-line-2 text-fg-1">
                  Aspect: {activeProject.aspectRatio}
                </span>
                {activeProject.duration ? (
                  <span className="px-2 py-1 rounded-md bg-bg-2 border border-line-2 text-fg-1">
                    Duration: {formatDuration(activeProject.duration)}
                  </span>
                ) : null}
                <span className="px-2 py-1 rounded-md bg-bg-2 border border-line-2 text-fg-1">
                  Status: {activeProject.status}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDelete(activeProject)}
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-line-2 text-rose-500 hover:bg-rose-500/10 text-xs font-medium transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>

                {activeProject.videoUrl && (
                  <a
                    href={activeProject.videoUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-xl bg-bg-2 hover:bg-bg-3 border border-line-2 text-fg-1 text-xs font-medium transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}

                <Link
                  href={
                    activeProject.videoUrl
                      ? `/studio/video/editor?videoUrl=${encodeURIComponent(activeProject.videoUrl)}`
                      : "/studio/video/editor"
                  }
                  className="h-9 px-4 inline-flex items-center gap-2 rounded-xl bg-accent text-[var(--accent-fg)] text-xs font-semibold hover:opacity-90 transition-opacity shadow-sm"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>Open in Video Editor</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

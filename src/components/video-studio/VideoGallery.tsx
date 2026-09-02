"use client";
import { Icon } from "@/components/Icon";

export type VideoRecord = {
  id: string;
  prompt: string;
  aspectRatio: string;
  videoUrl?: string | null;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  creditCost: number;
  createdAt: string;
};

interface VideoGalleryProps {
  videos: VideoRecord[];
  activeVideoId?: string | null;
  onSelectVideo: (video: VideoRecord) => void;
  onDeleteVideo: (id: string) => Promise<void>;
}

export function VideoGallery({
  videos,
  activeVideoId,
  onSelectVideo,
  onDeleteVideo,
}: VideoGalleryProps) {
  if (!videos.length) {
    return (
      <div className="bg-bg-1 border border-line rounded-xl p-8 text-center text-fg-3">
        <Icon name="film" size={28} className="mx-auto mb-2 text-fg-3" />
        <p className="text-sm font-medium text-fg-1">No videos yet</p>
        <p className="text-xs text-fg-3 mt-1">Generated videos will appear in your gallery history here.</p>
      </div>
    );
  }

  return (
    <div className="bg-bg-1 border border-line rounded-xl p-4 lg:p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-fg-0">Generation History</h3>
        <span className="text-xs text-fg-3">{videos.length} videos</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {videos.map((vid) => {
          const isActive = vid.id === activeVideoId;
          const isDone = vid.status === "COMPLETED";
          const isFailed = vid.status === "FAILED";
          const isWorking = vid.status === "PENDING" || vid.status === "PROCESSING";

          return (
            <div
              key={vid.id}
              onClick={() => onSelectVideo(vid)}
              className={`relative rounded-lg overflow-hidden border cursor-pointer transition group ${
                isActive ? "border-accent ring-2 ring-accent/30" : "border-line hover:border-line-2"
              } bg-black/80 aspect-[16/10]`}
            >
              {isDone && vid.videoUrl ? (
                <video
                  src={vid.videoUrl}
                  muted
                  playsInline
                  onMouseEnter={(e) => (e.currentTarget as HTMLVideoElement).play()}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLVideoElement;
                    el.pause();
                    el.currentTime = 0;
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center">
                  {isWorking ? (
                    <>
                      <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin mb-1" />
                      <span className="text-[10px] text-accent font-medium">Generating...</span>
                    </>
                  ) : isFailed ? (
                    <>
                      <Icon name="info" size={16} className="text-red-400 mb-1" />
                      <span className="text-[10px] text-red-400">Failed (Refunded)</span>
                    </>
                  ) : null}
                </div>
              )}

              {/* Bottom Badge & Overlay */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 flex items-center justify-between opacity-80 group-hover:opacity-100 transition">
                <span className="text-[10px] text-white/90 truncate max-w-[80%] font-medium">
                  {vid.prompt}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Delete this video?")) {
                      onDeleteVideo(vid.id);
                    }
                  }}
                  title="Delete video"
                  className="text-white/60 hover:text-red-400 p-0.5 transition"
                >
                  <Icon name="trash" size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

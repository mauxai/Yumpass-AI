"use client";
import { useRef, useState, useEffect } from "react";
import { Icon } from "@/components/Icon";

interface CustomVideoPlayerProps {
  videoUrl: string | null;
  aspectRatio?: string;
  prompt?: string;
  status?: string;
}

export function CustomVideoPlayer({
  videoUrl,
  aspectRatio = "16:9",
  prompt,
  status,
}: CustomVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleLoadedMetadata = () => setDuration(video.duration);
    const handleEnded = () => setIsPlaying(false);

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("ended", handleEnded);
    };
  }, [videoUrl]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play();
      setIsPlaying(true);
    }
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const video = videoRef.current;
    if (!video) return;
    const time = Number(e.target.value);
    video.currentTime = time;
    setCurrentTime(time);
  }

  function handleDownload() {
    if (!videoUrl) return;
    const a = document.createElement("a");
    a.href = videoUrl;
    a.download = `yumpass-video-${Date.now()}.mp4`;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // Determine aspect ratio class
  const aspectClass =
    aspectRatio === "9:16"
      ? "max-w-[320px] aspect-[9/16]"
      : aspectRatio === "1:1"
      ? "max-w-[460px] aspect-square"
      : "max-w-[720px] aspect-video";

  return (
    <div className="w-full flex flex-col items-center justify-center bg-bg-1 border border-line rounded-xl p-4 lg:p-6 shadow-sm">
      <div className={`w-full ${aspectClass} bg-black rounded-lg overflow-hidden relative shadow-lg group flex items-center justify-center`}>
        {videoUrl ? (
          <>
            <video
              ref={videoRef}
              src={videoUrl}
              loop={isLooping}
              playsInline
              onClick={togglePlay}
              className="w-full h-full object-contain cursor-pointer"
            />

            {/* Custom Overlay Controls */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              {/* Scrub Bar */}
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1 bg-white/30 accent-accent rounded-lg cursor-pointer"
              />

              <div className="flex items-center justify-between text-white text-xs">
                <div className="flex items-center gap-3">
                  <button onClick={togglePlay} className="hover:text-accent transition">
                    <Icon name={isPlaying ? "close" : "arrowRight"} size={16} />
                  </button>
                  <span className="font-mono text-[11px]">
                    {currentTime.toFixed(1)}s / {duration ? duration.toFixed(1) : "0.0"}s
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsLooping(!isLooping)}
                    className={`hover:text-accent transition ${isLooping ? "text-accent" : "text-white/70"}`}
                    title="Toggle loop"
                  >
                    <Icon name="history" size={14} />
                  </button>

                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1 px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded text-xs transition"
                  >
                    <Icon name="download" size={13} />
                    <span>MP4</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-center text-fg-3">
            {status === "PROCESSING" || status === "PENDING" ? (
              <>
                <div className="w-10 h-10 border-2 border-accent/30 border-t-accent rounded-full animate-spin mb-3" />
                <p className="text-sm font-medium text-fg-0">Generating your cinematic video...</p>
                <p className="text-xs text-fg-2 mt-1">Fal.ai model is rendering frames. This usually takes 30-90s.</p>
              </>
            ) : (
              <>
                <Icon name="film" size={36} className="mb-2 text-fg-3" />
                <p className="text-sm font-medium text-fg-1">No video loaded</p>
                <p className="text-xs text-fg-3 mt-0.5">Submit a prompt above to generate a new video.</p>
              </>
            )}
          </div>
        )}
      </div>

      {prompt && (
        <p className="mt-3 text-xs text-fg-2 text-center max-w-xl italic line-clamp-2">
          &ldquo;{prompt}&rdquo;
        </p>
      )}
    </div>
  );
}

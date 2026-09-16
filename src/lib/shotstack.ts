import { getSetting } from "@/lib/settings";

export interface ShotstackAsset {
  type: "video" | "image" | "title" | "audio" | "html" | "lottie";
  src?: string;
  text?: string;
  style?: string;
  size?: string;
  color?: string;
  background?: string;
  position?: string;
  volume?: number;
  trim?: number;
}

export interface ShotstackTransition {
  in?: "fade" | "wipeLeft" | "wipeRight" | "slideLeft" | "slideRight" | "slideUp" | "slideDown" | "carouselLeft" | "carouselRight";
  out?: "fade" | "wipeLeft" | "wipeRight" | "slideLeft" | "slideRight" | "slideUp" | "slideDown" | "carouselLeft" | "carouselRight";
}

export interface ShotstackClip {
  asset: ShotstackAsset;
  start: number;
  length: number;
  fit?: "cover" | "contain" | "crop" | "none";
  scale?: number;
  position?: "top" | "topRight" | "right" | "bottomRight" | "bottom" | "bottomLeft" | "left" | "topLeft" | "center";
  offset?: { x: number; y: number };
  transition?: ShotstackTransition;
  effect?: "zoomIn" | "zoomOut" | "slideSlow" | "slideFast";
  filter?: "greyscale" | "sepia" | "blur" | "boost" | "contrast" | "darken" | "lighten";
  opacity?: number;
}

export interface ShotstackTrack {
  clips: ShotstackClip[];
}

export interface ShotstackSoundtrack {
  src: string;
  effect?: "fadeIn" | "fadeOut" | "fadeInFadeOut";
  volume?: number;
}

export interface ShotstackTimeline {
  soundtrack?: ShotstackSoundtrack;
  background?: string;
  tracks: ShotstackTrack[];
  cache?: boolean;
}

export interface ShotstackOutput {
  format: "mp4" | "gif" | "mp3" | "jpg" | "png";
  resolution?: "preview" | "mobile" | "sd" | "hd" | "1080";
  aspectRatio?: "16:9" | "9:16" | "1:1" | "4:5" | "4:3";
  fps?: 25 | 30;
  quality?: "low" | "medium" | "high";
  repeat?: boolean;
}

export interface ShotstackRenderPayload {
  timeline: ShotstackTimeline;
  output: ShotstackOutput;
  callback?: string;
}

export interface ShotstackRenderResponse {
  success: boolean;
  message: string;
  response: {
    message: string;
    id: string;
  };
}

export interface ShotstackStatusResponse {
  success: boolean;
  message: string;
  response: {
    id: string;
    owner: string;
    plan: string;
    status: "queued" | "fetching" | "rendering" | "saving" | "done" | "failed";
    error?: string;
    duration?: number;
    renderTime?: number;
    url?: string;
    poster?: string;
    thumbnail?: string;
    created: string;
    updated: string;
  };
}

export interface ShotstackConfig {
  apiKey: string;
  environment: "stage" | "v1";
  defaultCreditCost: number;
  baseUrl: string;
}

/**
 * Retrieve Shotstack credentials from database settings or environment variables.
 */
export async function getShotstackConfig(): Promise<ShotstackConfig> {
  const dbStageKey = await getSetting("shotstack.stageApiKey", "");
  const dbProdKey = await getSetting("shotstack.prodApiKey", "");
  const legacyKey = await getSetting("shotstack.apiKey", "");
  const dbEnv = await getSetting("shotstack.environment", "");
  const dbCost = await getSetting("shotstack.defaultCreditCost", "");

  const environment = (dbEnv === "v1" || process.env.SHOTSTACK_ENV === "v1") ? "v1" : "stage";
  const defaultCreditCost = parseInt(dbCost || process.env.SHOTSTACK_CREDIT_COST || "3", 10);
  const baseUrl = `https://api.shotstack.io/edit/${environment}`;

  // Select active API key based on selected environment
  const apiKey =
    environment === "v1"
      ? (dbProdKey || process.env.SHOTSTACK_PROD_API_KEY || legacyKey || process.env.SHOTSTACK_API_KEY || "")
      : (dbStageKey || process.env.SHOTSTACK_STAGE_API_KEY || legacyKey || process.env.SHOTSTACK_API_KEY || "");

  return {
    apiKey,
    environment,
    defaultCreditCost,
    baseUrl,
  };
}

/**
 * Send a timeline to the Shotstack Edit API to start rendering.
 */
export async function renderShotstackTimeline(
  payload: ShotstackRenderPayload
): Promise<{ renderId: string; status: string; raw: any }> {
  const config = await getShotstackConfig();

  if (!config.apiKey) {
    throw new Error("Shotstack API Key is not configured. Please set it in Admin Settings.");
  }

  const res = await fetch(`${config.baseUrl}/render`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    const errMsg = data.message || data.error || `Shotstack render submission failed with HTTP ${res.status}`;
    throw new Error(errMsg);
  }

  return {
    renderId: data.response.id,
    status: "queued",
    raw: data,
  };
}

/**
 * Poll current render status from Shotstack API.
 */
export async function getShotstackRenderStatus(
  renderId: string
): Promise<ShotstackStatusResponse["response"]> {
  const config = await getShotstackConfig();

  if (!config.apiKey) {
    throw new Error("Shotstack API Key is not configured.");
  }

  const res = await fetch(`${config.baseUrl}/render/${renderId}`, {
    method: "GET",
    headers: {
      "x-api-key": config.apiKey,
    },
  });

  const data: ShotstackStatusResponse = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || `Failed to fetch Shotstack status for render ${renderId}`);
  }

  return data.response;
}

/**
 * Builder: Create a timeline from an array of sequence clips, text overlays, and audio.
 */
export function buildMultiClipTimeline({
  clips,
  soundtrackUrl,
  soundtrackVolume = 0.5,
  textOverlays = [],
  watermarkUrl,
  watermarkPosition = "topRight",
  watermarkOpacity = 0.85,
  watermarkScale = 0.15,
}: {
  clips: {
    videoUrl: string;
    length: number;
    start?: number;
    trim?: number;
    transitionIn?: ShotstackTransition["in"];
    transitionOut?: ShotstackTransition["out"];
    fit?: ShotstackClip["fit"];
    filter?: ShotstackClip["filter"];
    effect?: ShotstackClip["effect"];
    speed?: number;
    volume?: number;
  }[];
  soundtrackUrl?: string;
  soundtrackVolume?: number;
  textOverlays?: {
    text: string;
    style?: string;
    color?: string;
    background?: string;
    size?: string;
    position?: ShotstackClip["position"];
    start: number;
    length: number;
    transitionIn?: ShotstackTransition["in"];
    transitionOut?: ShotstackTransition["out"];
  }[];
  watermarkUrl?: string;
  watermarkPosition?: "topRight" | "topLeft" | "bottomRight" | "bottomLeft" | "center";
  watermarkOpacity?: number;
  watermarkScale?: number;
}): ShotstackTimeline {
  const tracks: ShotstackTrack[] = [];

  // Track 1 (Top layer): Watermark (if provided)
  if (watermarkUrl) {
    const totalDuration = clips.reduce((acc, c) => acc + c.length, 0);
    tracks.push({
      clips: [
        {
          asset: {
            type: "image",
            src: watermarkUrl,
          },
          start: 0,
          length: totalDuration || 5,
          position: watermarkPosition,
          scale: watermarkScale,
          offset: { x: -0.05, y: -0.05 },
          opacity: watermarkOpacity,
        },
      ],
    });
  }

  // Track 2: Text & Title overlays
  if (textOverlays.length > 0) {
    tracks.push({
      clips: textOverlays.map((t) => ({
        asset: {
          type: "title",
          text: t.text,
          style: t.style || "minimal",
          color: t.color || "#ffffff",
          background: t.background,
          size: t.size || "medium",
        },
        start: t.start,
        length: t.length,
        position: t.position || "center",
        transition: (t.transitionIn || t.transitionOut) ? {
          in: t.transitionIn,
          out: t.transitionOut,
        } : undefined,
      })),
    });
  }

  // Track 3: Video sequence clips (sequential timeline)
  let currentStart = 0;
  const videoClips: ShotstackClip[] = clips.map((clip) => {
    const startTime = clip.start !== undefined ? clip.start : currentStart;
    currentStart = startTime + clip.length;

    return {
      asset: {
        type: "video",
        src: clip.videoUrl,
        trim: clip.trim || 0,
        volume: clip.volume !== undefined ? clip.volume : 1,
      },
      start: startTime,
      length: clip.length,
      fit: clip.fit || "cover",
      filter: clip.filter,
      effect: clip.effect,
      transition: (clip.transitionIn || clip.transitionOut) ? {
        in: clip.transitionIn,
        out: clip.transitionOut,
      } : undefined,
    };
  });

  tracks.push({ clips: videoClips });

  const timeline: ShotstackTimeline = {
    background: "#000000",
    tracks,
  };

  if (soundtrackUrl) {
    timeline.soundtrack = {
      src: soundtrackUrl,
      volume: soundtrackVolume,
      effect: "fadeInFadeOut",
    };
  }

  return timeline;
}

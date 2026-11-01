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
  effect?:
    | "zoomIn"
    | "zoomInSlow"
    | "zoomInFast"
    | "zoomOut"
    | "zoomOutSlow"
    | "zoomOutFast"
    | "slideLeft"
    | "slideLeftSlow"
    | "slideLeftFast"
    | "slideRight"
    | "slideRightSlow"
    | "slideRightFast"
    | "slideUp"
    | "slideUpSlow"
    | "slideUpFast"
    | "slideDown"
    | "slideDownSlow"
    | "slideDownFast";
  filter?: "greyscale" | "sepia" | "blur" | "boost" | "contrast" | "darken" | "lighten" | "muted" | "negative";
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
    console.error("Shotstack render error payload:", JSON.stringify(payload, null, 2));
    console.error("Shotstack render error response:", JSON.stringify(data, null, 2));

    let detailStr = "";
    if (data.errors && Array.isArray(data.errors)) {
      detailStr = data.errors
        .map((e: any) => e.detail || e.title || JSON.stringify(e))
        .join("; ");
    } else if (data.response?.error?.details) {
      if (Array.isArray(data.response.error.details)) {
        detailStr = data.response.error.details
          .map((d: any) => (typeof d === "string" ? d : (d.message || JSON.stringify(d))))
          .join("; ");
      } else {
        detailStr = JSON.stringify(data.response.error.details);
      }
    }

    const errMsg =
      detailStr ||
      data.response?.error?.message ||
      data.response?.message ||
      (data.message && data.message !== "Bad Request" ? data.message : null) ||
      data.error ||
      `Shotstack render submission failed with HTTP ${res.status}`;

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
  soundtrackFade,
  soundtrackStart,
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
    isImage?: boolean;
  }[];
  soundtrackUrl?: string;
  soundtrackVolume?: number;
  soundtrackFade?: "none" | "fadeIn" | "fadeOut" | "fadeInFadeOut";
  soundtrackStart?: number;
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
  if (watermarkUrl && watermarkUrl.trim()) {
    const totalDuration = clips.reduce((acc, c) => acc + (Number(c.length) || 0), 0);
    tracks.push({
      clips: [
        {
          asset: {
            type: "image",
            src: watermarkUrl.trim(),
          },
          start: 0,
          length: totalDuration || 5,
          position: watermarkPosition || "topRight",
          scale: watermarkScale || 0.15,
          offset: { x: -0.05, y: -0.05 },
          opacity: watermarkOpacity ?? 0.85,
        },
      ],
    });
  }

  // Track 2: Text & Title overlays
  if (textOverlays.length > 0) {
    tracks.push({
      clips: textOverlays.map((t) => {
        const titleAsset: ShotstackAsset = {
          type: "title",
          text: t.text || " ",
          style: t.style || "minimal",
          color: t.color || "#ffffff",
          size: t.size || "medium",
        };
        if (t.background && t.background.trim() && t.background !== "none" && t.background !== "transparent") {
          titleAsset.background = t.background.trim();
        }

        const titleClip: ShotstackClip = {
          asset: titleAsset,
          start: Number(t.start) || 0,
          length: Number(t.length) || 3,
          position: t.position || "center",
        };

        const tIn = t.transitionIn && (t.transitionIn as string) !== "none" ? t.transitionIn : undefined;
        const tOut = t.transitionOut && (t.transitionOut as string) !== "none" ? t.transitionOut : undefined;
        if (tIn || tOut) {
          titleClip.transition = {
            ...(tIn ? { in: tIn } : {}),
            ...(tOut ? { out: tOut } : {}),
          };
        }

        return titleClip;
      }),
    });
  }

  // Track 3: Video sequence clips (sequential timeline)
  let currentStart = 0;
  const videoClips: ShotstackClip[] = clips.map((clip) => {
    const startTime = clip.start !== undefined ? Number(clip.start) : currentStart;
    const clipLength = Number(clip.length) || 5;
    currentStart = startTime + clipLength;

    const isImg = clip.isImage || /\.(jpe?g|png|webp|bmp)$/i.test(clip.videoUrl);
    const assetObj: ShotstackAsset = {
      type: isImg ? "image" : "video",
      src: clip.videoUrl,
    };

    if (typeof clip.trim === "number" && clip.trim > 0 && !isImg) {
      assetObj.trim = clip.trim;
    }

    if (typeof clip.volume === "number" && !isNaN(clip.volume) && !isImg) {
      assetObj.volume = Math.max(0, Math.min(1, clip.volume));
    }

    const shotstackClip: ShotstackClip = {
      asset: assetObj,
      start: startTime,
      length: clipLength,
      fit: clip.fit && ["cover", "contain", "crop", "none"].includes(clip.fit) ? clip.fit : "cover",
    };

    // Filter: only pass valid Shotstack filters, never "none"
    if (clip.filter && (clip.filter as string) !== "none") {
      shotstackClip.filter = clip.filter;
    }

    // Effect: only pass valid Shotstack effects, never "none"
    if (clip.effect && (clip.effect as string) !== "none") {
      let mappedEffect = clip.effect as string;
      if (mappedEffect === "slideSlow") mappedEffect = "slideLeftSlow";
      if (mappedEffect === "slideFast") mappedEffect = "slideLeftFast";
      shotstackClip.effect = mappedEffect as any;
    } else if (isImg) {
      // Default Ken-Burns motion for still images
      shotstackClip.effect = "zoomIn";
    }

    // Transitions: never pass undefined or "none" in transition object
    const transIn = clip.transitionIn && (clip.transitionIn as string) !== "none" ? clip.transitionIn : undefined;
    const transOut = clip.transitionOut && (clip.transitionOut as string) !== "none" ? clip.transitionOut : undefined;
    if (transIn || transOut) {
      shotstackClip.transition = {
        ...(transIn ? { in: transIn } : {}),
        ...(transOut ? { out: transOut } : {}),
      };
    }

    return shotstackClip;
  });

  tracks.push({ clips: videoClips });

  const timeline: ShotstackTimeline = {
    background: "#000000",
    tracks,
  };

  if (soundtrackUrl && soundtrackUrl.trim()) {
    const totalDuration = clips.reduce((acc, c) => acc + (Number(c.length) || 0), 0);
    const fadeEffect = soundtrackFade === "none" ? undefined : (soundtrackFade || "fadeInFadeOut");

    if (typeof soundtrackStart === "number" && soundtrackStart > 0) {
      tracks.push({
        clips: [
          {
            asset: {
              type: "audio",
              src: soundtrackUrl.trim(),
              volume: typeof soundtrackVolume === "number" ? Math.max(0, Math.min(1, soundtrackVolume)) : 0.5,
            },
            start: soundtrackStart,
            length: Math.max(1, totalDuration - soundtrackStart),
            transition: fadeEffect ? {
              in: fadeEffect === "fadeIn" || fadeEffect === "fadeInFadeOut" ? "fade" : undefined,
              out: fadeEffect === "fadeOut" || fadeEffect === "fadeInFadeOut" ? "fade" : undefined,
            } : undefined,
          },
        ],
      });
    } else {
      timeline.soundtrack = {
        src: soundtrackUrl.trim(),
        volume: typeof soundtrackVolume === "number" ? Math.max(0, Math.min(1, soundtrackVolume)) : 0.5,
        ...(fadeEffect ? { effect: fadeEffect } : {}),
      };
    }
  }

  return timeline;
}

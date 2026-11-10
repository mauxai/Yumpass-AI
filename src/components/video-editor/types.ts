export type TransitionType =
  | "fade"
  | "wipeLeft"
  | "wipeRight"
  | "slideLeft"
  | "slideRight"
  | "slideUp"
  | "slideDown"
  | "carouselLeft"
  | "carouselRight";

export type FilterType =
  | "none"
  | "greyscale"
  | "sepia"
  | "blur"
  | "boost"
  | "contrast"
  | "darken"
  | "lighten";

export type MotionEffectType =
  | "none"
  | "zoomIn"
  | "zoomOut"
  | "slideLeftSlow"
  | "slideRightSlow"
  | "slideUpSlow"
  | "slideDownSlow";

export interface EditClipItem {
  id: string;
  videoUrl: string;
  previewUrl?: string;
  thumbnailUrl?: string;
  length: number;
  trim: number;
  transitionIn?: TransitionType;
  transitionOut?: TransitionType;
  filter?: FilterType;
  effect?: MotionEffectType;
  fit?: "cover" | "contain" | "crop";
  speed?: number;
  volume?: number;
  isImage?: boolean;
  uploading?: boolean;
  uploadError?: string;
}

export interface TextOverlayItem {
  id: string;
  text: string;
  position: "center" | "top" | "bottom";
  style: "minimal" | "block" | "marker" | "future";
  color: string;
  background?: string;
  start: number;
  length: number;
  size?: "small" | "medium" | "large";
  // Direct canvas positioning (percentage 0-100)
  x?: number;
  y?: number;
  scale?: number;
}

export interface WatermarkConfig {
  url: string;
  position: "topRight" | "topLeft" | "bottomRight" | "bottomLeft" | "center";
  opacity: number;
  scale: number;
  // Direct canvas positioning (percentage 0-100)
  x?: number;
  y?: number;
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

export type SidebarTabType = "media" | "audio" | "text" | "transitions" | "branding" | "history";

export const CSS_FILTER_MAP: Record<FilterType, string> = {
  none: "none",
  greyscale: "grayscale(100%)",
  sepia: "sepia(100%)",
  blur: "blur(3px)",
  boost: "saturate(200%) contrast(110%)",
  contrast: "contrast(160%)",
  darken: "brightness(65%)",
  lighten: "brightness(135%)",
};

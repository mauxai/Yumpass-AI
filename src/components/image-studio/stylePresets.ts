export type StylePreset = {
  id: string;
  name: string;
  badge: string;
  gradient: string;
  description: string;
  promptSuffix: string;
  iconBg: string;
  accentColor: string;
};

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: "photorealistic",
    name: "Photorealistic",
    badge: "Photo",
    gradient: "from-amber-500/20 to-orange-600/30",
    description: "Ultra-sharp photography with natural lighting",
    promptSuffix: "8k photorealistic photography, captured on 35mm lens, natural daylight, exquisite details, sharp focus, award-winning composition",
    iconBg: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    accentColor: "#F59E0B",
  },
  {
    id: "anime",
    name: "Anime & Manga",
    badge: "Anime",
    gradient: "from-pink-500/20 to-rose-600/30",
    description: "Japanese animation style with vibrant cel shading",
    promptSuffix: "masterpiece anime artwork, Makoto Shinkai aesthetic, vibrant cel shading, detailed background, dynamic lighting, Studio Ghibli inspired",
    iconBg: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    accentColor: "#EC4899",
  },
  {
    id: "cinematic",
    name: "Cinematic 3D",
    badge: "3D",
    gradient: "from-purple-500/20 to-indigo-600/30",
    description: "Blockbuster movie render with volumetric atmosphere",
    promptSuffix: "cinematic movie scene, 3D Octane render, Unreal Engine 5, volumetric smoke, dramatic rim lighting, depth of field, IMAX quality",
    iconBg: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    accentColor: "#8B5CF6",
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    badge: "Neon",
    gradient: "from-cyan-500/20 to-blue-600/30",
    description: "Futuristic neon-drenched metropolis aesthetic",
    promptSuffix: "cyberpunk aesthetic, glowing neon lights, holographic reflections, wet asphalt rain, dark futuristic cityscape, high tech low life",
    iconBg: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    accentColor: "#06B6D4",
  },
  {
    id: "watercolor",
    name: "Watercolor",
    badge: "Art",
    gradient: "from-emerald-500/20 to-teal-600/30",
    description: "Hand-painted pigment washes on textured paper",
    promptSuffix: "hand-painted watercolor masterpiece, soft fluid color bleeding, cold-pressed paper texture, delicate splatters, expressive brushwork",
    iconBg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    accentColor: "#10B981",
  },
  {
    id: "vintage",
    name: "Vintage Film",
    badge: "Retro",
    gradient: "from-amber-600/20 to-yellow-700/30",
    description: "Nostalgic 1970s analog film photography",
    promptSuffix: "vintage 1970s analog film photograph, Kodak Portra 400 grain, warm nostalgic tones, subtle chromatic aberration, retro aesthetics",
    iconBg: "bg-yellow-600/10 text-yellow-500 border-yellow-600/20",
    accentColor: "#D97706",
  },
  {
    id: "fantasy",
    name: "Fantasy Art",
    badge: "Mythic",
    gradient: "from-violet-500/20 to-fuchsia-600/30",
    description: "Epic mythical concept art with glowing ether",
    promptSuffix: "epic mythical fantasy digital painting, glowing runes, ethereal magic aura, majestic scale, high fantasy concept art, artstation trending",
    iconBg: "bg-violet-500/10 text-violet-400 border-violet-500/20",
    accentColor: "#A855F7",
  },
  {
    id: "portrait",
    name: "Studio Portrait",
    badge: "Studio",
    gradient: "from-slate-500/20 to-zinc-600/30",
    description: "High-end fashion editorial with softbox lighting",
    promptSuffix: "professional studio headshot, Profoto softbox lighting, high-fashion editorial, sharp eye reflection, flawless skin texture, creamy bokeh",
    iconBg: "bg-slate-500/10 text-slate-300 border-slate-500/20",
    accentColor: "#94A3B8",
  },
  {
    id: "isometric",
    name: "Isometric 3D",
    badge: "Clay/Voxel",
    gradient: "from-lime-500/20 to-green-600/30",
    description: "Charming miniature diorama with soft shadows",
    promptSuffix: "cute isometric 3D miniature diorama, tilt-shift lens, soft pastel lighting, clean smooth clay render, Blender 3D, cozy detailed model",
    iconBg: "bg-lime-500/10 text-lime-400 border-lime-500/20",
    accentColor: "#84CC16",
  },
  {
    id: "vector",
    name: "Minimalist Vector",
    badge: "Vector",
    gradient: "from-rose-500/20 to-red-600/30",
    description: "Clean modern flat illustration with bold shapes",
    promptSuffix: "modern flat vector art, bold clean silhouettes, harmonious minimal color palette, sleek graphic design, SVG illustration style",
    iconBg: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    accentColor: "#F43F5E",
  },
];

export type AspectRatioOption = {
  id: "1:1" | "16:9" | "9:16" | "4:3" | "3:2";
  apiRatio: "1:1" | "16:9" | "9:16";
  label: string;
  name: string;
  description: string;
  dimensions: string;
  widthPercent: number;
  heightPercent: number;
};

export const ASPECT_RATIO_OPTIONS: AspectRatioOption[] = [
  {
    id: "1:1",
    apiRatio: "1:1",
    label: "1:1",
    name: "Square",
    description: "Instagram, avatars & profile pictures",
    dimensions: "1024 × 1024",
    widthPercent: 100,
    heightPercent: 100,
  },
  {
    id: "16:9",
    apiRatio: "16:9",
    label: "16:9",
    name: "Landscape",
    description: "YouTube thumbnails & desktop wallpapers",
    dimensions: "1792 × 1024",
    widthPercent: 100,
    heightPercent: 56.25,
  },
  {
    id: "9:16",
    apiRatio: "9:16",
    label: "9:16",
    name: "Portrait",
    description: "TikTok, Reels & phone wallpapers",
    dimensions: "1024 × 1792",
    widthPercent: 56.25,
    heightPercent: 100,
  },
  {
    id: "4:3",
    apiRatio: "16:9",
    label: "4:3",
    name: "Classic",
    description: "Standard photography & presentations",
    dimensions: "1365 × 1024",
    widthPercent: 100,
    heightPercent: 75,
  },
  {
    id: "3:2",
    apiRatio: "16:9",
    label: "3:2",
    name: "Photo",
    description: "DSLR 35mm golden standard photography",
    dimensions: "1536 × 1024",
    widthPercent: 100,
    heightPercent: 66.6,
  },
];

export const SURPRISE_PROMPTS = [
  {
    category: "Sci-Fi",
    prompt: "An ancient astronaut discovering an ethereal bioluminescent crystal monument inside a Martian canyon, hyper-detailed cosmic atmosphere",
    styleId: "cinematic",
  },
  {
    category: "Portraits",
    prompt: "Intricate studio portrait of an elderly cyberpunk clockmaker crafting glowing holographic gears, dramatic dual-tone rim lighting",
    styleId: "cyberpunk",
  },
  {
    category: "Fantasy",
    prompt: "A majestic floating sanctuary island enveloped in clouds with cascading waterfalls and golden cherry blossom trees at dawn",
    styleId: "fantasy",
  },
  {
    category: "Nature",
    prompt: "A crystalline glass deer drinking from a glowing luminescent pool in an enchanted midnight forest, fireflies shimmering",
    styleId: "watercolor",
  },
  {
    category: "Vehicles",
    prompt: "A vintage 1960s Italian grand tourer racing along the Amalfi coast highway at sunset, cinematic motion blur and warm golden hour glow",
    styleId: "vintage",
  },
  {
    category: "Cute 3D",
    prompt: "A fluffy baby dragon curled up asleep on a pile of glowing gemstone books, cute oversized eyes, soft volumetric lighting",
    styleId: "isometric",
  },
  {
    category: "Anime",
    prompt: "A young sorceress standing at the edge of a floating clock tower overlooking a starry sky with shooting comets, billowing cloak",
    styleId: "anime",
  },
  {
    category: "Architecture",
    prompt: "A serene minimalist concrete villa embedded in a lush tropical cliffside with infinity pool overlooking ocean fog",
    styleId: "photorealistic",
  },
];

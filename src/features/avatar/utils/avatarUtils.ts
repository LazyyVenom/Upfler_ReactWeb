import type {
  PixelAvatarConfig,
  SkinTone,
  HeadShape,
  HairStyle,
  HairColor,
  EyeExpression,
  EyeColor,
  EyebrowStyle,
  MouthExpression,
  FacialHair,
  Headwear,
  HeadwearColor,
  Glasses,
  GlassesColor,
  FaceAccessory,
  BackgroundPattern,
  AuraEffect,
  ShirtColor,
} from "../types/avatar";
import { DEFAULT_AVATAR_CONFIG, BACKGROUND_PALETTES } from "../data/avatarPresets";
import { buildAvatarShapes, avatarShapesToMarkup, FEMININE_HAIR_STYLES } from "./avatarShapes";

const AVATAR_CONFIG_STORAGE_KEY = "upfler_custom_pixel_avatar";

export function loadStoredAvatarConfig(): PixelAvatarConfig | null {
  try {
    const raw = localStorage.getItem(AVATAR_CONFIG_STORAGE_KEY);
    return raw ? { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}

export function saveStoredAvatarConfig(config: PixelAvatarConfig): void {
  try {
    localStorage.setItem(AVATAR_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    return;
  }
}

function basePick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

type AvatarExpression = {
  id: string;
  label: string;
  eyes: EyeExpression;
  eyebrows: EyebrowStyle;
  mouth: MouthExpression;
};

const CURATED_EXPRESSIONS: AvatarExpression[] = [
  { id: "confident", label: "Confident", eyes: "trainer", eyebrows: "neutral", mouth: "smile" },
  { id: "joyful", label: "Joyful", eyes: "happy", eyebrows: "soft", mouth: "grin" },
  { id: "chill", label: "Chill", eyes: "cool", eyebrows: "soft", mouth: "smile" },
  { id: "focused", label: "Focused", eyes: "focused", eyebrows: "intense", mouth: "neutral" },
  { id: "playful", label: "Playful", eyes: "wink", eyebrows: "soft", mouth: "smirk" },
];

const LASH_EXPRESSIONS: AvatarExpression[] = [
  { id: "sweet", label: "Sweet", eyes: "lashes", eyebrows: "soft", mouth: "smile" },
  { id: "glam", label: "Glam", eyes: "lashes", eyebrows: "neutral", mouth: "lipstick" },
  { id: "radiant", label: "Radiant", eyes: "happy", eyebrows: "soft", mouth: "lipstick" },
];

export const AVATAR_EXPRESSIONS: readonly AvatarExpression[] = [
  ...CURATED_EXPRESSIONS,
  ...LASH_EXPRESSIONS,
];

const FEMININE_EXPRESSIONS: AvatarExpression[] = [
  ...LASH_EXPRESSIONS,
  ...LASH_EXPRESSIONS,
  ...CURATED_EXPRESSIONS.filter((e) => e.id === "confident" || e.id === "joyful" || e.id === "chill"),
];

const FEMININE_HEADWEARS: Headwear[] = [
  "none",
  "none",
  "none",
  "bow",
  "flowerClip",
  "headphones",
  "beanie",
];

const FEMININE_GLASSES: Glasses[] = ["none", "none", "none", "none", "none", "retroRound", "pixelShades"];

export function getRandomPixelAvatar(): PixelAvatarConfig {
  const skinTones: SkinTone[] = ["peach", "tan", "warmBrown", "deepBronze"];
  const headShapes: HeadShape[] = ["classic", "classic", "round"];
  const hairStyles: HairStyle[] = ["trainer", "spiky", "curly", "sidePart"];
  const hairColors: HairColor[] = [
    "black",
    "brown",
    "golden",
    "fireRed",
    "silver",
  ];
  const eyeColors: EyeColor[] = ["dark", "oceanBlue", "emerald", "amber"];
  const facialHairs: FacialHair[] = [
    "none",
    "none",
    "shaved",
    "mustache",
    "lightBeard",
    "beard",
  ];
  const headwears: Headwear[] = [
    "none",
    "none",
    "trainerCap",
    "headphones",
    "beanie",
  ];
  const headwearColors: HeadwearColor[] = ["red", "blue", "black", "white", "gold"];
  const glassesList: Glasses[] = ["none", "none", "pixelShades", "vrVisor"];
  const glassesColors: GlassesColor[] = ["black", "neon", "gold"];
  const accessories: FaceAccessory[] = [
    "none",
    "none",
    "blush",
    "earring",
  ];
  const shirtColors: ShirtColor[] = [
    "navy",
    "crimson",
    "charcoal",
    "emerald",
    "amber",
    "white",
  ];
  const backgrounds: BackgroundPattern[] = [
    "emerald",
    "ocean",
    "sunset",
    "dark",
  ];
  const auras: AuraEffect[] = ["none", "none", "none", "sparkles"];

  const selectedBg = basePick(backgrounds);
  const bgPalette = BACKGROUND_PALETTES[selectedBg] || BACKGROUND_PALETTES.emerald;
  const feminine = Math.random() < 0.5;
  const expr = basePick(feminine ? FEMININE_EXPRESSIONS : CURATED_EXPRESSIONS);

  return {
    skinTone: basePick(skinTones),
    headShape: basePick(headShapes),
    hairStyle: basePick(feminine ? [...FEMININE_HAIR_STYLES] : hairStyles),
    hairColor: basePick(hairColors),
    eyes: expr.eyes,
    eyeColor: basePick(eyeColors),
    eyebrows: expr.eyebrows,
    mouth: expr.mouth,
    facialHair: feminine ? "none" : basePick(facialHairs),
    headwear: basePick(feminine ? FEMININE_HEADWEARS : headwears),
    headwearColor: basePick(headwearColors),
    glasses: basePick(feminine ? FEMININE_GLASSES : glassesList),
    glassesColor: basePick(glassesColors),
    accessory: basePick(accessories),
    shirtColor: basePick(shirtColors),
    background: selectedBg,
    bgColor: bgPalette.base,
    aura: basePick(auras),
    displayMode: "framed",
  };
}

function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

export function getDeterministicAvatarConfig(seed: string): PixelAvatarConfig {
  const normalized = seed.toLowerCase().trim() || "upfler";
  const hash = hashString(normalized);
  const feminine = ((hashString(`feminine:${normalized}`) >> 6) & 1) === 1;

  const pick = <T>(list: T[], shift: number): T => list[(hash >> shift) % list.length];

  const skinTones: SkinTone[] = ["peach", "light", "tan", "warmBrown", "deepBronze"];
  const headShapes: HeadShape[] = ["classic", "classic", "round"];
  const hairStyles: HairStyle[] = ["trainer", "spiky", "curly", "sidePart"];
  const hairColors: HairColor[] = [
    "black",
    "brown",
    "golden",
    "fireRed",
    "silver",
  ];
  const eyeColors: EyeColor[] = ["dark", "darkBrown", "oceanBlue", "emerald", "amber"];
  const facialHairs: FacialHair[] = [
    "none",
    "none",
    "shaved",
    "stubble",
    "mustache",
    "lightBeard",
    "beard",
  ];
  const headwears: Headwear[] = [
    "none",
    "none",
    "trainerCap",
    "headphones",
    "beanie",
  ];
  const headwearColors: HeadwearColor[] = ["red", "blue", "black", "white", "gold"];
  const glassesList: Glasses[] = ["none", "none", "pixelShades", "vrVisor"];
  const glassesColors: GlassesColor[] = ["black", "neon", "gold", "silver"];
  const accessories: FaceAccessory[] = [
    "none",
    "none",
    "blush",
    "earring",
  ];
  const shirtColors: ShirtColor[] = [
    "navy",
    "crimson",
    "charcoal",
    "emerald",
    "amber",
    "white",
  ];
  const auras: AuraEffect[] = ["none", "none", "none", "sparkles"];
  const backgrounds: BackgroundPattern[] = [
    "emerald",
    "ocean",
    "sunset",
    "dark",
    "slate",
  ];

  const selectedBg = pick(backgrounds, 24);
  const bgPalette = BACKGROUND_PALETTES[selectedBg] || BACKGROUND_PALETTES.emerald;
  const expr = pick(feminine ? FEMININE_EXPRESSIONS : CURATED_EXPRESSIONS, 7);

  return {
    skinTone: pick(skinTones, 0),
    headShape: pick(headShapes, 1),
    hairStyle: pick(feminine ? [...FEMININE_HAIR_STYLES] : hairStyles, 3),
    hairColor: pick(hairColors, 5),
    eyes: expr.eyes,
    eyeColor: pick(eyeColors, 9),
    eyebrows: expr.eyebrows,
    mouth: expr.mouth,
    facialHair: feminine ? "none" : pick(facialHairs, 12),
    headwear: pick(feminine ? FEMININE_HEADWEARS : headwears, 14),
    headwearColor: pick(headwearColors, 16),
    glasses: pick(feminine ? FEMININE_GLASSES : glassesList, 18),
    glassesColor: pick(glassesColors, 20),
    accessory: pick(accessories, 22),
    shirtColor: pick(shirtColors, 26),
    background: selectedBg,
    bgColor: bgPalette.base,
    aura: pick(auras, 27),
    displayMode: "framed",
  };
}

function pixelAvatarToSvgMarkup(config: PixelAvatarConfig): string {
  const body = avatarShapesToMarkup(buildAvatarShapes(config));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="200" height="200" shape-rendering="crispEdges" style="image-rendering:pixelated;">${body}</svg>`;
}

export function pixelAvatarToDataUri(config: PixelAvatarConfig): string {
  const svg = pixelAvatarToSvgMarkup(config);
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function downloadAvatarSvg(
  config: PixelAvatarConfig,
  filename = "upfler-pixel-avatar.svg",
): void {
  const svg = pixelAvatarToSvgMarkup(config);
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

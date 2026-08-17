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
} from "../types/avatar";
import {
  DEFAULT_AVATAR_CONFIG,
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
} from "../data/avatarPresets";

const AVATAR_CONFIG_STORAGE_KEY = "upfler_custom_pixel_avatar";

export function loadStoredAvatarConfig(): PixelAvatarConfig {
  try {
    const raw = localStorage.getItem(AVATAR_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_AVATAR_CONFIG, ...parsed };
    }
  } catch {
    // ignore parse errors
  }
  return DEFAULT_AVATAR_CONFIG;
}

export function saveStoredAvatarConfig(config: PixelAvatarConfig): void {
  try {
    localStorage.setItem(AVATAR_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

// Random helper
function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function getRandomPixelAvatar(): PixelAvatarConfig {
  const skinTones: SkinTone[] = [
    "peach",
    "light",
    "tan",
    "warmBrown",
    "deepBronze",
    "paleGhost",
  ];
  const headShapes: HeadShape[] = ["classic", "round", "square"];
  const hairStyles: HairStyle[] = [
    "trainer",
    "spiky",
    "messy",
    "sidePart",
    "curly",
    "buzz",
  ];
  const hairColors: HairColor[] = [
    "brown",
    "black",
    "golden",
    "fireRed",
    "emerald",
    "silver",
  ];
  const eyes: EyeExpression[] = [
    "trainer",
    "focused",
    "happy",
    "cool",
    "wink",
  ];
  const eyeColors: EyeColor[] = [
    "dark",
    "oceanBlue",
    "amber",
    "emerald",
    "crimson",
  ];
  const eyebrows: EyebrowStyle[] = [
    "neutral",
    "intense",
    "raised",
    "soft",
  ];
  const mouths: MouthExpression[] = [
    "smile",
    "smirk",
    "grin",
    "neutral",
  ];
  const facialHairs: FacialHair[] = [
    "none",
    "none",
    "stubble",
    "mustache",
    "beard",
  ];
  const headwears: Headwear[] = [
    "none",
    "none",
    "trainerCap",
    "beanie",
    "headphones",
    "bandana",
  ];
  const headwearColors: HeadwearColor[] = [
    "red",
    "blue",
    "charcoal",
    "emerald",
    "gold",
  ];
  const glassesList: Glasses[] = [
    "none",
    "none",
    "pixelShades",
    "retroRound",
    "vrVisor",
  ];
  const glassesColors: GlassesColor[] = [
    "black",
    "gold",
    "neonCyan",
    "silver",
  ];
  const accessories: FaceAccessory[] = [
    "none",
    "none",
    "blush",
    "earring",
    "freckles",
  ];
  const backgrounds: BackgroundPattern[] = [
    "emerald",
    "ocean",
    "sunset",
    "purple",
    "dark",
    "slate",
  ];
  const auras: AuraEffect[] = ["none", "sparkles"];

  return {
    skinTone: pickRandom(skinTones),
    headShape: pickRandom(headShapes),
    hairStyle: pickRandom(hairStyles),
    hairColor: pickRandom(hairColors),
    eyes: pickRandom(eyes),
    eyeColor: pickRandom(eyeColors),
    eyebrows: pickRandom(eyebrows),
    mouth: pickRandom(mouths),
    facialHair: pickRandom(facialHairs),
    headwear: pickRandom(headwears),
    headwearColor: pickRandom(headwearColors),
    glasses: pickRandom(glassesList),
    glassesColor: pickRandom(glassesColors),
    accessory: pickRandom(accessories),
    background: pickRandom(backgrounds),
    bgColor: "#15803d",
    aura: pickRandom(auras),
  };
}

/**
 * Generate a complete standalone SVG markup string for the given config (Pure 100% pixel art integer grid)
 */
export function pixelAvatarToSvgMarkup(config: PixelAvatarConfig): string {
  const skin = SKIN_PALETTES[config.skinTone] || SKIN_PALETTES.peach;
  const hair = HAIR_PALETTES[config.hairColor] || HAIR_PALETTES.brown;
  const eye = EYE_PALETTES[config.eyeColor] || EYE_PALETTES.dark;
  const headwearColor =
    HEADWEAR_PALETTES[config.headwearColor] || HEADWEAR_PALETTES.red;
  const glassesColor =
    GLASSES_PALETTES[config.glassesColor] || GLASSES_PALETTES.black;

  // Background (Clean Solid Color)
  const bgMap: Record<BackgroundPattern, string> = {
    emerald: "#15803d",
    ocean: "#1d4ed8",
    sunset: "#ea580c",
    purple: "#6b21a8",
    dark: "#090d16",
    slate: "#334155",
  };
  const bgFill = bgMap[config.background] || "#15803d";
  const bgMarkup = `<rect width="32" height="32" fill="${bgFill}"/>`;

  // Head & Skin (Strict Pixel Rectangles)
  let jawMarkup = "";
  if (config.headShape === "square") {
    jawMarkup = `<rect x="7" y="23" width="18" height="2" fill="#141416"/><rect x="8" y="23" width="16" height="2" fill="${skin.base}"/><rect x="9" y="25" width="14" height="2" fill="#141416"/><rect x="10" y="25" width="12" height="1" fill="${skin.base}"/><rect x="10" y="26" width="12" height="1" fill="${skin.shadow}"/>`;
  } else if (config.headShape === "round") {
    jawMarkup = `<rect x="8" y="23" width="16" height="1" fill="#141416"/><rect x="9" y="23" width="14" height="1" fill="${skin.base}"/><rect x="9" y="24" width="14" height="1" fill="#141416"/><rect x="10" y="24" width="12" height="1" fill="${skin.base}"/><rect x="11" y="25" width="10" height="1" fill="#141416"/><rect x="12" y="25" width="8" height="1" fill="${skin.shadow}"/>`;
  } else {
    // classic
    jawMarkup = `<rect x="8" y="23" width="16" height="1" fill="#141416"/><rect x="9" y="23" width="14" height="1" fill="${skin.base}"/><rect x="9" y="24" width="14" height="1" fill="#141416"/><rect x="10" y="24" width="12" height="1" fill="${skin.base}"/><rect x="10" y="25" width="12" height="1" fill="#141416"/><rect x="11" y="25" width="10" height="1" fill="${skin.base}"/><rect x="12" y="26" width="8" height="1" fill="#141416"/><rect x="12" y="25" width="8" height="1" fill="${skin.shadow}"/>`;
  }

  const headMarkup = `<rect x="11" y="7" width="10" height="1" fill="#141416"/><rect x="9" y="8" width="14" height="2" fill="#141416"/><rect x="7" y="10" width="18" height="13" fill="#141416"/><rect x="4" y="14" width="3" height="6" fill="#141416"/><rect x="5" y="15" width="2" height="4" fill="${skin.base}"/><rect x="5" y="16" width="1" height="2" fill="${skin.shadow}"/><rect x="25" y="14" width="3" height="6" fill="#141416"/><rect x="25" y="15" width="2" height="4" fill="${skin.base}"/><rect x="26" y="16" width="1" height="2" fill="${skin.shadow}"/><rect x="10" y="8" width="12" height="2" fill="${skin.base}"/><rect x="8" y="10" width="16" height="13" fill="${skin.base}"/>${jawMarkup}<rect x="8" y="13" width="1" height="9" fill="${skin.shadow}" opacity="0.4"/><rect x="23" y="13" width="1" height="9" fill="${skin.shadow}" opacity="0.4"/><rect x="15" y="19" width="2" height="1" fill="${skin.shadow}"/><rect x="15" y="18" width="1" height="1" fill="${skin.shadow}" opacity="0.5"/>`;

  // Accents
  let accentMarkup = "";
  if (config.accessory === "blush") {
    accentMarkup = `<rect x="8" y="19" width="3" height="1" fill="#f43f5e" opacity="0.8"/><rect x="9" y="19" width="1" height="1" fill="#fb7185"/><rect x="21" y="19" width="3" height="1" fill="#f43f5e" opacity="0.8"/><rect x="22" y="19" width="1" height="1" fill="#fb7185"/>`;
  } else if (config.accessory === "earring") {
    accentMarkup = `<rect x="4" y="19" width="2" height="2" fill="#f59e0b"/><rect x="4" y="20" width="1" height="1" fill="#fef08a"/>`;
  } else if (config.accessory === "freckles") {
    accentMarkup = `<g fill="#92400e" opacity="0.75"><rect x="9" y="19" width="1" height="1"/><rect x="11" y="20" width="1" height="1"/><rect x="13" y="19" width="1" height="1"/><rect x="18" y="19" width="1" height="1"/><rect x="20" y="20" width="1" height="1"/><rect x="22" y="19" width="1" height="1"/></g>`;
  }

  // Eyebrows
  let browsMarkup = "";
  if (config.eyebrows === "intense") {
    browsMarkup = `<g fill="${hair.shadow}"><rect x="8" y="10" width="2" height="1"/><rect x="10" y="11" width="3" height="1"/><rect x="19" y="11" width="3" height="1"/><rect x="22" y="10" width="2" height="1"/></g>`;
  } else if (config.eyebrows === "raised") {
    browsMarkup = `<g fill="${hair.shadow}"><rect x="8" y="11" width="5" height="1"/><rect x="19" y="9" width="5" height="1"/></g>`;
  } else if (config.eyebrows === "soft") {
    browsMarkup = `<g fill="${hair.shadow}" opacity="0.75"><rect x="9" y="11" width="4" height="1"/><rect x="19" y="11" width="4" height="1"/></g>`;
  } else {
    browsMarkup = `<g fill="${hair.shadow}"><rect x="8" y="11" width="5" height="1"/><rect x="19" y="11" width="5" height="1"/></g>`;
  }

  // Eyes
  let leftEyeMarkup = "";
  let rightEyeMarkup = "";
  if (config.eyes === "happy") {
    leftEyeMarkup = `<rect x="9" y="15" width="3" height="1" fill="#141416"/><rect x="8" y="16" width="1" height="1" fill="#141416"/><rect x="12" y="16" width="1" height="1" fill="#141416"/>`;
    rightEyeMarkup = `<rect x="20" y="15" width="3" height="1" fill="#141416"/><rect x="19" y="16" width="1" height="1" fill="#141416"/><rect x="23" y="16" width="1" height="1" fill="#141416"/>`;
  } else if (config.eyes === "cool") {
    leftEyeMarkup = `<rect x="8" y="13" width="5" height="2" fill="#141416"/><rect x="9" y="15" width="4" height="2" fill="#ffffff"/><rect x="10" y="15" width="3" height="2" fill="${eye.iris}"/><rect x="10" y="15" width="1" height="1" fill="#ffffff"/>`;
    rightEyeMarkup = `<rect x="19" y="13" width="5" height="2" fill="#141416"/><rect x="19" y="15" width="4" height="2" fill="#ffffff"/><rect x="19" y="15" width="3" height="2" fill="${eye.iris}"/><rect x="19" y="15" width="1" height="1" fill="#ffffff"/>`;
  } else if (config.eyes === "focused") {
    leftEyeMarkup = `<rect x="8" y="13" width="5" height="2" fill="#141416"/><rect x="8" y="15" width="5" height="2" fill="#ffffff"/><rect x="9" y="15" width="3" height="2" fill="${eye.iris}"/><rect x="10" y="15" width="2" height="2" fill="${eye.pupil}"/><rect x="9" y="15" width="1" height="1" fill="#ffffff"/><rect x="8" y="17" width="5" height="1" fill="#141416"/>`;
    rightEyeMarkup = `<rect x="19" y="13" width="5" height="2" fill="#141416"/><rect x="19" y="15" width="5" height="2" fill="#ffffff"/><rect x="20" y="15" width="3" height="2" fill="${eye.iris}"/><rect x="20" y="15" width="2" height="2" fill="${eye.pupil}"/><rect x="20" y="15" width="1" height="1" fill="#ffffff"/><rect x="19" y="17" width="5" height="1" fill="#141416"/>`;
  } else if (config.eyes === "wink") {
    leftEyeMarkup = `<rect x="8" y="15" width="2" height="1" fill="#141416"/><rect x="10" y="16" width="2" height="1" fill="#141416"/><rect x="8" y="17" width="2" height="1" fill="#141416"/>`;
    rightEyeMarkup = `<rect x="19" y="13" width="5" height="1" fill="#141416"/><rect x="19" y="14" width="5" height="3" fill="#ffffff"/><rect x="20" y="14" width="3" height="3" fill="${eye.iris}"/><rect x="20" y="15" width="2" height="2" fill="${eye.pupil}"/><rect x="20" y="14" width="1" height="1" fill="#ffffff"/><rect x="19" y="17" width="5" height="1" fill="#141416"/>`;
  } else {
    // trainer
    leftEyeMarkup = `<rect x="8" y="13" width="5" height="1" fill="#141416"/><rect x="8" y="14" width="5" height="3" fill="#ffffff"/><rect x="9" y="14" width="3" height="3" fill="${eye.iris}"/><rect x="10" y="15" width="2" height="2" fill="${eye.pupil}"/><rect x="9" y="14" width="1" height="1" fill="#ffffff"/><rect x="8" y="17" width="5" height="1" fill="#141416"/>`;
    rightEyeMarkup = `<rect x="19" y="13" width="5" height="1" fill="#141416"/><rect x="19" y="14" width="5" height="3" fill="#ffffff"/><rect x="20" y="14" width="3" height="3" fill="${eye.iris}"/><rect x="20" y="15" width="2" height="2" fill="${eye.pupil}"/><rect x="20" y="14" width="1" height="1" fill="#ffffff"/><rect x="19" y="17" width="5" height="1" fill="#141416"/>`;
  }

  // Facial Hair
  let facialHairMarkup = "";
  if (config.facialHair === "stubble") {
    facialHairMarkup = `<g fill="${hair.shadow}" opacity="0.6"><rect x="11" y="20" width="1" height="1"/><rect x="13" y="20" width="1" height="1"/><rect x="15" y="20" width="1" height="1"/><rect x="17" y="20" width="1" height="1"/><rect x="19" y="20" width="1" height="1"/><rect x="12" y="21" width="1" height="1"/><rect x="14" y="21" width="1" height="1"/><rect x="16" y="21" width="1" height="1"/><rect x="18" y="21" width="1" height="1"/><rect x="8" y="19" width="1" height="1"/><rect x="9" y="21" width="1" height="1"/><rect x="8" y="23" width="1" height="1"/><rect x="23" y="19" width="1" height="1"/><rect x="22" y="21" width="1" height="1"/><rect x="23" y="23" width="1" height="1"/><rect x="10" y="24" width="1" height="1"/><rect x="12" y="24" width="1" height="1"/><rect x="14" y="24" width="1" height="1"/><rect x="16" y="24" width="1" height="1"/><rect x="18" y="24" width="1" height="1"/><rect x="20" y="24" width="1" height="1"/><rect x="11" y="25" width="1" height="1"/><rect x="13" y="25" width="1" height="1"/><rect x="15" y="25" width="1" height="1"/><rect x="17" y="25" width="1" height="1"/><rect x="19" y="25" width="1" height="1"/></g>`;
  } else if (config.facialHair === "mustache") {
    facialHairMarkup = `<rect x="10" y="20" width="12" height="2" fill="#141416"/><rect x="11" y="20" width="10" height="2" fill="${hair.base}"/><rect x="13" y="20" width="2" height="1" fill="${hair.highlight}"/><rect x="17" y="20" width="2" height="1" fill="${hair.highlight}"/><rect x="10" y="21" width="1" height="1" fill="#141416"/><rect x="21" y="21" width="1" height="1" fill="#141416"/>`;
  } else if (config.facialHair === "beard") {
    facialHairMarkup = `<rect x="7" y="16" width="3" height="7" fill="#141416"/><rect x="8" y="16" width="2" height="6" fill="${hair.base}"/><rect x="22" y="16" width="3" height="7" fill="#141416"/><rect x="22" y="16" width="2" height="6" fill="${hair.base}"/><rect x="8" y="21" width="16" height="6" fill="#141416"/><rect x="9" y="21" width="14" height="5" fill="${hair.base}"/><rect x="10" y="20" width="12" height="2" fill="#141416"/><rect x="11" y="20" width="10" height="2" fill="${hair.base}"/><rect x="13" y="20" width="2" height="1" fill="${hair.highlight}"/><rect x="17" y="20" width="2" height="1" fill="${hair.highlight}"/><rect x="12" y="22" width="8" height="2" fill="${skin.base}"/><rect x="11" y="25" width="10" height="2" fill="${hair.shadow}"/>`;
  }

  // Mouth
  let mouthMarkup = "";
  if (config.mouth === "smirk") {
    mouthMarkup = `<rect x="13" y="23" width="5" height="1" fill="#141416"/><rect x="18" y="22" width="2" height="1" fill="#141416"/>`;
  } else if (config.mouth === "grin") {
    mouthMarkup = `<rect x="12" y="22" width="8" height="3" fill="#141416"/><rect x="13" y="22" width="6" height="2" fill="#ffffff"/><rect x="14" y="24" width="4" height="1" fill="#be123c"/>`;
  } else if (config.mouth === "neutral") {
    mouthMarkup = `<rect x="13" y="23" width="6" height="1" fill="#141416"/>`;
  } else {
    mouthMarkup = `<rect x="12" y="22" width="1" height="1" fill="#141416"/><rect x="13" y="23" width="6" height="1" fill="#141416"/><rect x="19" y="22" width="1" height="1" fill="#141416"/>`;
  }

  // Hair Front
  let hairFrontMarkup = "";
  if (config.hairStyle === "spiky") {
    hairFrontMarkup = `<rect x="6" y="9" width="20" height="5" fill="#141416"/><rect x="7" y="10" width="18" height="4" fill="${hair.base}"/><rect x="7" y="4" width="3" height="6" fill="#141416"/><rect x="8" y="5" width="2" height="5" fill="${hair.base}"/><rect x="8" y="5" width="1" height="3" fill="${hair.highlight}"/><rect x="11" y="2" width="4" height="8" fill="#141416"/><rect x="12" y="3" width="3" height="7" fill="${hair.base}"/><rect x="12" y="3" width="2" height="4" fill="${hair.highlight}"/><rect x="16" y="2" width="4" height="8" fill="#141416"/><rect x="17" y="3" width="3" height="7" fill="${hair.base}"/><rect x="17" y="3" width="2" height="4" fill="${hair.highlight}"/><rect x="21" y="4" width="3" height="6" fill="#141416"/><rect x="22" y="5" width="2" height="5" fill="${hair.base}"/><rect x="22" y="5" width="1" height="3" fill="${hair.highlight}"/><rect x="8" y="12" width="3" height="2" fill="${hair.base}"/><rect x="14" y="12" width="4" height="3" fill="${hair.base}"/><rect x="21" y="12" width="3" height="2" fill="${hair.base}"/><rect x="6" y="11" width="2" height="7" fill="${hair.base}"/><rect x="24" y="11" width="2" height="7" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "messy") {
    hairFrontMarkup = `<rect x="5" y="6" width="22" height="7" fill="#141416"/><rect x="6" y="7" width="20" height="6" fill="${hair.base}"/><rect x="9" y="6" width="10" height="2" fill="${hair.highlight}"/><rect x="7" y="12" width="4" height="3" fill="${hair.base}"/><rect x="13" y="12" width="5" height="3" fill="${hair.base}"/><rect x="20" y="12" width="4" height="3" fill="${hair.base}"/><rect x="5" y="11" width="3" height="7" fill="${hair.base}"/><rect x="24" y="11" width="3" height="7" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "sidePart") {
    hairFrontMarkup = `<rect x="6" y="6" width="20" height="7" fill="#141416"/><rect x="7" y="7" width="18" height="6" fill="${hair.base}"/><rect x="9" y="7" width="12" height="2" fill="${hair.highlight}"/><rect x="7" y="11" width="15" height="2" fill="${hair.base}"/><rect x="14" y="13" width="6" height="2" fill="${hair.base}"/><rect x="6" y="11" width="2" height="7" fill="${hair.base}"/><rect x="24" y="11" width="2" height="6" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "curly") {
    hairFrontMarkup = `<rect x="5" y="4" width="22" height="9" fill="#141416"/><rect x="6" y="5" width="20" height="8" fill="${hair.base}"/><rect x="4" y="7" width="4" height="8" fill="${hair.base}"/><rect x="24" y="7" width="4" height="8" fill="${hair.base}"/><rect x="9" y="5" width="14" height="2" fill="${hair.highlight}"/><rect x="7" y="12" width="18" height="2" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "buzz") {
    hairFrontMarkup = `<rect x="8" y="7" width="16" height="4" fill="#141416"/><rect x="9" y="8" width="14" height="3" fill="${hair.shadow}"/><rect x="7" y="10" width="2" height="6" fill="${hair.shadow}"/><rect x="23" y="10" width="2" height="6" fill="${hair.shadow}"/>`;
  } else {
    // trainer
    hairFrontMarkup = `<rect x="6" y="6" width="20" height="7" fill="#141416"/><rect x="7" y="7" width="18" height="6" fill="${hair.base}"/><rect x="9" y="7" width="12" height="2" fill="${hair.highlight}"/><rect x="8" y="11" width="3" height="3" fill="${hair.base}"/><rect x="13" y="12" width="4" height="3" fill="${hair.base}"/><rect x="19" y="11" width="4" height="3" fill="${hair.base}"/><rect x="6" y="11" width="2" height="7" fill="${hair.base}"/><rect x="24" y="11" width="2" height="7" fill="${hair.base}"/>`;
  }

  // Headwear
  let headwearMarkup = "";
  if (config.headwear === "trainerCap") {
    headwearMarkup = `<rect x="6" y="4" width="20" height="8" fill="#141416"/><rect x="7" y="5" width="18" height="7" fill="${headwearColor.base}"/><rect x="11" y="5" width="10" height="5" fill="#ffffff"/><rect x="14" y="6" width="4" height="3" fill="${headwearColor.base}"/><rect x="15" y="7" width="2" height="1" fill="#ffffff"/><rect x="5" y="11" width="22" height="3" fill="#141416"/><rect x="6" y="11" width="20" height="2" fill="${headwearColor.shadow}"/><rect x="14" y="13" width="12" height="1" fill="#141416" opacity="0.5"/>`;
  } else if (config.headwear === "beanie") {
    headwearMarkup = `<rect x="6" y="4" width="20" height="8" fill="#141416"/><rect x="7" y="5" width="18" height="7" fill="${headwearColor.base}"/><rect x="10" y="5" width="12" height="2" fill="${headwearColor.accent}"/><rect x="5" y="10" width="22" height="4" fill="#141416"/><rect x="6" y="11" width="20" height="2" fill="${headwearColor.shadow}"/><rect x="14" y="2" width="4" height="3" fill="${headwearColor.accent}"/>`;
  } else if (config.headwear === "headphones") {
    headwearMarkup = `<rect x="7" y="3" width="18" height="4" fill="#141416"/><rect x="8" y="4" width="16" height="2" fill="${headwearColor.accent}"/><rect x="3" y="12" width="5" height="10" fill="#141416"/><rect x="4" y="13" width="3" height="8" fill="${headwearColor.base}"/><rect x="4" y="16" width="3" height="2" fill="${headwearColor.accent}"/><rect x="24" y="12" width="5" height="10" fill="#141416"/><rect x="25" y="13" width="3" height="8" fill="${headwearColor.base}"/><rect x="25" y="16" width="3" height="2" fill="${headwearColor.accent}"/>`;
  } else if (config.headwear === "bandana") {
    headwearMarkup = `<rect x="6" y="9" width="20" height="4" fill="#141416"/><rect x="7" y="10" width="18" height="3" fill="${headwearColor.base}"/><rect x="10" y="10" width="12" height="1" fill="${headwearColor.accent}"/><rect x="4" y="10" width="3" height="6" fill="${headwearColor.shadow}"/>`;
  }

  // Glasses
  let glassesMarkup = "";
  if (config.glasses === "pixelShades") {
    glassesMarkup = `<rect x="6" y="13" width="20" height="6" fill="#000000"/><rect x="7" y="14" width="18" height="4" fill="${glassesColor.lens}"/><rect x="8" y="14" width="2" height="1" fill="${glassesColor.glint}"/><rect x="10" y="15" width="2" height="1" fill="${glassesColor.glint}"/><rect x="12" y="16" width="2" height="1" fill="${glassesColor.glint}"/><rect x="18" y="14" width="2" height="1" fill="${glassesColor.glint}"/><rect x="20" y="15" width="2" height="1" fill="${glassesColor.glint}"/><rect x="22" y="16" width="2" height="1" fill="${glassesColor.glint}"/>`;
  } else if (config.glasses === "retroRound") {
    glassesMarkup = `<rect x="7" y="13" width="7" height="6" fill="${glassesColor.frame}"/><rect x="8" y="14" width="5" height="4" fill="#ffffff" opacity="0.25"/><rect x="18" y="13" width="7" height="6" fill="${glassesColor.frame}"/><rect x="19" y="14" width="5" height="4" fill="#ffffff" opacity="0.25"/><rect x="14" y="15" width="4" height="1" fill="${glassesColor.frame}"/>`;
  } else if (config.glasses === "vrVisor") {
    glassesMarkup = `<rect x="6" y="13" width="20" height="6" fill="#0f172a"/><rect x="7" y="14" width="18" height="4" fill="${glassesColor.lens}"/><rect x="8" y="15" width="16" height="2" fill="${glassesColor.glint}"/>`;
  }

  // Aura (Clean Subtle Pixel Sparkles)
  let auraMarkup = "";
  if (config.aura === "sparkles") {
    auraMarkup = `<g fill="#ffffff" opacity="0.9"><rect x="3" y="6" width="1" height="2"/><rect x="2" y="7" width="3" height="1"/><rect x="28" y="5" width="1" height="2"/><rect x="27" y="6" width="3" height="1"/><rect x="4" y="24" width="1" height="2"/><rect x="3" y="25" width="3" height="1"/><rect x="27" y="23" width="1" height="2"/><rect x="26" y="24" width="3" height="1"/></g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="200" height="200" shape-rendering="crispEdges" style="image-rendering:pixelated;">${bgMarkup}${headMarkup}${accentMarkup}${browsMarkup}${leftEyeMarkup}${rightEyeMarkup}${facialHairMarkup}${mouthMarkup}${hairFrontMarkup}${headwearMarkup}${glassesMarkup}${auraMarkup}</svg>`;
}

/**
 * Encodes the SVG into a data URI that can be placed in <img src="..." />
 */
export function pixelAvatarToDataUri(config: PixelAvatarConfig): string {
  const svg = pixelAvatarToSvgMarkup(config);
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Triggers client-side download of the SVG file
 */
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

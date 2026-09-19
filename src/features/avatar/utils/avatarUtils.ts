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
import {
  DEFAULT_AVATAR_CONFIG,
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
  BACKGROUND_PALETTES,
  SHIRT_PALETTES,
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
    "darkBrown",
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
    "lightBeard",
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
  const shirtColors: ShirtColor[] = [
    "navy",
    "crimson",
    "charcoal",
    "emerald",
    "purple",
    "amber",
    "white",
    "teal",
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
    shirtColor: pickRandom(shirtColors),
    background: pickRandom(backgrounds),
    bgColor: "#15803d",
    aura: pickRandom(auras),
  };
}

function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

/**
 * Deterministically generates a consistent, 100% transparent pixel avatar config from a seed string (e.g. username).
 */
export function getDeterministicAvatarConfig(seed: string): PixelAvatarConfig {
  const hash = hashString(seed.toLowerCase().trim() || "upfler");

  const skinTones: SkinTone[] = ["peach", "light", "tan", "warmBrown", "deepBronze", "paleGhost"];
  const headShapes: HeadShape[] = ["classic", "classic", "round", "square"];
  const hairStyles: HairStyle[] = ["trainer", "spiky", "messy", "curly", "sidePart", "buzz"];
  const hairColors: HairColor[] = ["brown", "silver", "black", "golden", "fireRed", "emerald"];
  const eyes: EyeExpression[] = ["trainer", "focused", "happy", "cool", "wink"];
  const eyeColors: EyeColor[] = ["dark", "darkBrown", "oceanBlue", "amber", "emerald", "crimson"];
  const eyebrows: EyebrowStyle[] = ["neutral", "intense", "raised", "soft"];
  const mouths: MouthExpression[] = ["smile", "smirk", "grin", "neutral"];
  const facialHairs: FacialHair[] = ["none", "none", "none", "lightBeard", "mustache", "stubble", "beard"];
  const headwears: Headwear[] = ["none", "none", "none", "trainerCap", "beanie", "headphones", "bandana"];
  const headwearColors: HeadwearColor[] = ["red", "blue", "charcoal", "emerald", "gold"];
  const glassesList: Glasses[] = ["none", "none", "none", "pixelShades", "retroRound", "vrVisor"];
  const glassesColors: GlassesColor[] = ["black", "gold", "neonCyan", "silver"];
  const accessories: FaceAccessory[] = ["none", "none", "none", "blush", "earring", "freckles"];
  const shirtColors: ShirtColor[] = [
    "navy",
    "crimson",
    "charcoal",
    "emerald",
    "purple",
    "amber",
    "white",
    "teal",
  ];
  const auras: AuraEffect[] = ["none", "none", "none", "sparkles"];

  const backgrounds: BackgroundPattern[] = [
    "emerald",
    "sunset",
    "purple",
    "ocean",
    "dark",
    "slate",
  ];
  const selectedBg = backgrounds[(hash >> 24) % backgrounds.length];
  const bgPalette = BACKGROUND_PALETTES[selectedBg] || BACKGROUND_PALETTES.none;

  return {
    skinTone: skinTones[hash % skinTones.length],
    headShape: headShapes[(hash >> 1) % headShapes.length],
    hairStyle: hairStyles[(hash >> 3) % hairStyles.length],
    hairColor: hairColors[(hash >> 5) % hairColors.length],
    eyes: eyes[(hash >> 7) % eyes.length],
    eyeColor: eyeColors[(hash >> 9) % eyeColors.length],
    eyebrows: eyebrows[(hash >> 11) % eyebrows.length],
    mouth: mouths[(hash >> 13) % mouths.length],
    facialHair: facialHairs[(hash >> 15) % facialHairs.length],
    headwear: headwears[(hash >> 17) % headwears.length],
    headwearColor: headwearColors[(hash >> 19) % headwearColors.length],
    glasses: glassesList[(hash >> 21) % glassesList.length],
    glassesColor: glassesColors[(hash >> 23) % glassesColors.length],
    accessory: accessories[(hash >> 25) % accessories.length],
    shirtColor: shirtColors[(hash >> 26) % shirtColors.length],
    background: selectedBg,
    bgColor: bgPalette.base,
    aura: auras[(hash >> 27) % auras.length],
    displayMode: "framed",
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
  const shirt =
    SHIRT_PALETTES[config.shirtColor || "navy"] || SHIRT_PALETTES.navy;

  const outline = "#0c0805";

  // Neck & T-Shirt Shoulders
  const shirtMarkup = `<polygon points="10,27 22,27 22,28 24,28 24,29 26,29 26,30 28,30 28,32 4,32 4,30 6,30 6,29 8,29 8,28 10,28" fill="${outline}"/><polygon points="11,28 21,28 21,29 23,29 23,30 25,30 25,31 27,31 27,32 5,32 5,31 7,31 7,30 9,30 9,29 11,29" fill="${shirt.base}"/><rect x="5" y="31" width="2" height="1" fill="${shirt.shadow}"/><rect x="25" y="31" width="2" height="1" fill="${shirt.shadow}"/><rect x="7" y="30" width="2" height="1" fill="${shirt.shadow}"/><rect x="23" y="30" width="2" height="1" fill="${shirt.shadow}"/><rect x="9" y="29" width="1" height="1" fill="${shirt.shadow}"/><rect x="22" y="29" width="1" height="1" fill="${shirt.shadow}"/><rect x="11" y="26" width="10" height="2" fill="${outline}"/><rect x="12" y="26" width="8" height="1" fill="${shirt.collar}"/><rect x="13" y="27" width="6" height="1" fill="${shirt.collar}"/><rect x="13" y="28" width="6" height="1" fill="${shirt.shadow}"/><rect x="11" y="22" width="10" height="5" fill="${outline}"/><rect x="12" y="22" width="8" height="4" fill="${skin.base}"/><rect x="12" y="22" width="8" height="3" fill="${skin.shadow}"/><rect x="12" y="25" width="1" height="1" fill="${skin.shadow}"/><rect x="19" y="25" width="1" height="1" fill="${skin.shadow}"/>`;

  // Head & Skin
  let jawMarkup = "";
  if (config.headShape === "square") {
    jawMarkup = `<rect x="7" y="22" width="18" height="2" fill="${outline}"/><rect x="8" y="22" width="16" height="2" fill="${skin.base}"/><rect x="9" y="24" width="14" height="2" fill="${outline}"/><rect x="10" y="24" width="12" height="1" fill="${skin.shadow}"/>`;
  } else if (config.headShape === "round") {
    jawMarkup = `<rect x="8" y="22" width="16" height="1" fill="${outline}"/><rect x="9" y="22" width="14" height="1" fill="${skin.base}"/><rect x="9" y="23" width="14" height="1" fill="${outline}"/><rect x="10" y="23" width="12" height="1" fill="${skin.base}"/><rect x="11" y="24" width="10" height="1" fill="${outline}"/><rect x="12" y="24" width="8" height="1" fill="${skin.shadow}"/>`;
  } else {
    // classic
    jawMarkup = `<rect x="8" y="22" width="16" height="2" fill="${outline}"/><rect x="9" y="22" width="14" height="1" fill="${skin.base}"/><rect x="10" y="23" width="12" height="2" fill="${outline}"/><rect x="11" y="23" width="10" height="1" fill="${skin.shadow}"/><rect x="12" y="24" width="8" height="1" fill="${outline}"/>`;
  }

  const headMarkup = `<rect x="4" y="13" width="3" height="6" fill="${outline}"/><rect x="5" y="14" width="2" height="4" fill="${skin.base}"/><rect x="5" y="15" width="1" height="2" fill="${skin.shadow}"/><rect x="25" y="13" width="3" height="6" fill="${outline}"/><rect x="25" y="14" width="2" height="4" fill="${skin.base}"/><rect x="26" y="15" width="1" height="2" fill="${skin.shadow}"/><rect x="6" y="8" width="20" height="15" fill="${outline}"/><rect x="7" y="8" width="18" height="14" fill="${skin.base}"/>${jawMarkup}<rect x="15" y="13" width="1" height="1" fill="${skin.shadow}"/><rect x="14" y="16" width="1" height="1" fill="${skin.shadow}"/>`;

  // Accents
  let accentMarkup = "";
  if (config.accessory === "blush") {
    accentMarkup = `<rect x="8" y="17" width="3" height="1" fill="#d97757"/><rect x="21" y="17" width="3" height="1" fill="#d97757"/>`;
  } else if (config.accessory === "earring") {
    accentMarkup = `<rect x="4" y="17" width="2" height="2" fill="#f59e0b"/><rect x="4" y="17" width="1" height="1" fill="#fef08a"/><rect x="26" y="17" width="2" height="2" fill="#f59e0b"/><rect x="27" y="17" width="1" height="1" fill="#fef08a"/>`;
  } else if (config.accessory === "freckles") {
    accentMarkup = `<g fill="#92400e" opacity="0.85"><rect x="9" y="16" width="1" height="1"/><rect x="11" y="17" width="1" height="1"/><rect x="14" y="15" width="1" height="1"/><rect x="17" y="15" width="1" height="1"/><rect x="20" y="17" width="1" height="1"/><rect x="22" y="16" width="1" height="1"/></g>`;
  }

  // Eyebrows
  let browsMarkup = "";
  if (config.eyebrows === "intense") {
    browsMarkup = `<g fill="${outline}"><rect x="8" y="11" width="2" height="1"/><rect x="10" y="12" width="3" height="1"/><rect x="18" y="12" width="3" height="1"/><rect x="21" y="11" width="2" height="1"/></g>`;
  } else if (config.eyebrows === "raised") {
    browsMarkup = `<g fill="${outline}"><rect x="8" y="12" width="4" height="1"/><rect x="19" y="10" width="4" height="1"/></g>`;
  } else if (config.eyebrows === "soft") {
    browsMarkup = `<g fill="${outline}"><rect x="8" y="12" width="3" height="1"/><rect x="10" y="11" width="2" height="1"/><rect x="19" y="11" width="2" height="1"/><rect x="20" y="12" width="3" height="1"/></g>`;
  } else {
    browsMarkup = `<g fill="${outline}"><rect x="8" y="12" width="4" height="1"/><rect x="19" y="12" width="4" height="1"/></g>`;
  }

  // Eyes
  let leftEyeMarkup = "";
  let rightEyeMarkup = "";
  if (config.eyes === "happy") {
    leftEyeMarkup = `<rect x="9" y="15" width="1" height="1" fill="${outline}"/><rect x="10" y="14" width="2" height="1" fill="${outline}"/><rect x="12" y="15" width="1" height="1" fill="${outline}"/>`;
    rightEyeMarkup = `<rect x="18" y="15" width="1" height="1" fill="${outline}"/><rect x="19" y="14" width="2" height="1" fill="${outline}"/><rect x="21" y="15" width="1" height="1" fill="${outline}"/>`;
  } else if (config.eyes === "cool") {
    leftEyeMarkup = `<rect x="9" y="14" width="4" height="2" fill="${outline}"/><rect x="10" y="15" width="2" height="1" fill="${eye.iris}"/><rect x="10" y="15" width="1" height="1" fill="#ffffff"/>`;
    rightEyeMarkup = `<rect x="18" y="14" width="4" height="2" fill="${outline}"/><rect x="19" y="15" width="2" height="1" fill="${eye.iris}"/><rect x="19" y="15" width="1" height="1" fill="#ffffff"/>`;
  } else if (config.eyes === "focused") {
    leftEyeMarkup = `<rect x="9" y="15" width="3" height="2" fill="${outline}"/><rect x="9" y="15" width="1" height="1" fill="#ffffff"/>`;
    rightEyeMarkup = `<rect x="19" y="15" width="3" height="2" fill="${outline}"/><rect x="19" y="15" width="1" height="1" fill="#ffffff"/>`;
  } else if (config.eyes === "wink") {
    leftEyeMarkup = `<rect x="9" y="14" width="3" height="3" fill="${outline}"/><rect x="9" y="15" width="2" height="2" fill="${eye.iris}"/><rect x="10" y="15" width="1" height="1" fill="${eye.pupil}"/><rect x="9" y="14" width="1" height="1" fill="#ffffff"/>`;
    rightEyeMarkup = `<rect x="18" y="14" width="1" height="1" fill="${outline}"/><rect x="19" y="15" width="4" height="1" fill="${outline}"/>`;
  } else {
    // trainer
    leftEyeMarkup = `<rect x="9" y="14" width="3" height="3" fill="${outline}"/><rect x="9" y="15" width="2" height="2" fill="${eye.iris}"/><rect x="10" y="15" width="1" height="1" fill="${eye.pupil}"/><rect x="9" y="14" width="1" height="1" fill="#ffffff"/>`;
    rightEyeMarkup = `<rect x="19" y="14" width="3" height="3" fill="${outline}"/><rect x="19" y="15" width="2" height="2" fill="${eye.iris}"/><rect x="20" y="15" width="1" height="1" fill="${eye.pupil}"/><rect x="19" y="14" width="1" height="1" fill="#ffffff"/>`;
  }

  // Facial Hair
  let facialHairMarkup = "";
  if (config.facialHair === "stubble") {
    facialHairMarkup = `<g fill="${outline}" opacity="0.35"><rect x="8" y="18" width="2" height="3"/><rect x="22" y="18" width="2" height="3"/><rect x="10" y="20" width="12" height="1"/><rect x="10" y="22" width="12" height="2"/><rect x="12" y="24" width="8" height="1"/></g>`;
  } else if (config.facialHair === "mustache") {
    facialHairMarkup = `<rect x="11" y="18" width="10" height="2" fill="${outline}"/><rect x="12" y="18" width="8" height="1" fill="${hair.base}"/><rect x="10" y="19" width="1" height="1" fill="${outline}"/><rect x="21" y="19" width="1" height="1" fill="${outline}"/>`;
  } else if (config.facialHair === "lightBeard") {
    facialHairMarkup = `<rect x="11" y="18" width="10" height="2" fill="${outline}"/><rect x="12" y="18" width="8" height="1" fill="${hair.base}"/><rect x="10" y="19" width="1" height="1" fill="${outline}"/><rect x="21" y="19" width="1" height="1" fill="${outline}"/><rect x="6" y="17" width="2" height="4" fill="${outline}"/><rect x="7" y="17" width="1" height="3" fill="${hair.base}"/><rect x="24" y="17" width="2" height="4" fill="${outline}"/><rect x="24" y="17" width="1" height="3" fill="${hair.base}"/><rect x="8" y="22" width="16" height="2" fill="${outline}"/><rect x="9" y="22" width="14" height="1" fill="${hair.base}"/><rect x="10" y="23" width="12" height="2" fill="${outline}"/><rect x="11" y="23" width="10" height="1" fill="${hair.base}"/><rect x="12" y="24" width="8" height="1" fill="${outline}"/>`;
  } else if (config.facialHair === "beard") {
    let mouthSlot = "";
    if (config.mouth === "grin") {
      mouthSlot = `<rect x="12" y="19" width="8" height="4" fill="${outline}"/><rect x="13" y="19" width="6" height="2" fill="#ffffff"/><rect x="14" y="21" width="4" height="1" fill="#dc2626"/>`;
    } else if (config.mouth === "smirk") {
      mouthSlot = `<rect x="13" y="20" width="7" height="2" fill="${outline}"/><rect x="13" y="20" width="5" height="1" fill="${skin.base}"/><rect x="17" y="19" width="2" height="1" fill="${outline}"/>`;
    } else if (config.mouth === "smile") {
      mouthSlot = `<rect x="12" y="20" width="8" height="2" fill="${outline}"/><rect x="13" y="20" width="6" height="1" fill="${skin.base}"/>`;
    } else {
      mouthSlot = `<rect x="13" y="20" width="6" height="2" fill="${outline}"/><rect x="13" y="20" width="5" height="1" fill="${skin.base}"/>`;
    }

    facialHairMarkup = `<rect x="6" y="16" width="2" height="7" fill="${outline}"/><rect x="24" y="16" width="2" height="7" fill="${outline}"/><rect x="7" y="20" width="18" height="6" fill="${outline}"/><rect x="9" y="26" width="14" height="2" fill="${outline}"/><rect x="11" y="27" width="10" height="1" fill="${outline}"/><rect x="7" y="17" width="1" height="6" fill="${hair.base}"/><rect x="24" y="17" width="1" height="6" fill="${hair.base}"/><rect x="8" y="20" width="16" height="5" fill="${hair.base}"/><rect x="10" y="25" width="12" height="2" fill="${hair.base}"/><rect x="10" y="18" width="12" height="2" fill="${outline}"/><rect x="11" y="18" width="10" height="1" fill="${hair.base}" />${mouthSlot}`;
  }

  // Mouth (rendered if not beard)
  let mouthMarkup = "";
  if (config.facialHair !== "beard") {
    if (config.mouth === "smirk") {
      mouthMarkup = `<rect x="14" y="22" width="4" height="1" fill="${outline}"/><rect x="18" y="21" width="2" height="1" fill="${outline}"/>`;
    } else if (config.mouth === "grin") {
      mouthMarkup = `<rect x="13" y="20" width="6" height="3" fill="${outline}"/><rect x="14" y="20" width="4" height="2" fill="#ffffff"/><rect x="14" y="22" width="4" height="1" fill="#dc2626"/>`;
    } else if (config.mouth === "neutral") {
      mouthMarkup = `<rect x="14" y="21" width="4" height="1" fill="${outline}"/>`;
    } else {
      mouthMarkup = `<rect x="13" y="21" width="1" height="1" fill="${outline}"/><rect x="14" y="22" width="4" height="1" fill="${outline}"/><rect x="18" y="21" width="1" height="1" fill="${outline}"/>`;
    }
  }

  // Hair Front
  let hairFrontMarkup = "";
  if (config.hairStyle === "spiky") {
    hairFrontMarkup = `<rect x="8" y="2" width="3" height="3" fill="${outline}"/><rect x="9" y="3" width="1" height="2" fill="${hair.base}"/><rect x="13" y="1" width="4" height="4" fill="${outline}"/><rect x="14" y="2" width="2" height="3" fill="${hair.base}"/><rect x="14" y="2" width="1" height="2" fill="${hair.highlight}"/><rect x="19" y="2" width="4" height="3" fill="${outline}"/><rect x="20" y="3" width="2" height="2" fill="${hair.base}"/><rect x="24" y="4" width="3" height="3" fill="${outline}"/><rect x="24" y="5" width="2" height="2" fill="${hair.base}"/><rect x="5" y="5" width="22" height="6" fill="${outline}"/><rect x="6" y="5" width="20" height="6" fill="${hair.base}"/><rect x="8" y="6" width="15" height="2" fill="${hair.highlight}"/><rect x="6" y="9" width="3" height="4" fill="${outline}"/><rect x="7" y="9" width="2" height="3" fill="${hair.base}"/><rect x="13" y="8" width="5" height="3" fill="${outline}"/><rect x="14" y="8" width="3" height="2" fill="${hair.base}"/><rect x="23" y="9" width="3" height="4" fill="${outline}"/><rect x="23" y="9" width="2" height="3" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "messy") {
    hairFrontMarkup = `<rect x="7" y="3" width="3" height="3" fill="${outline}"/><rect x="8" y="4" width="1" height="2" fill="${hair.base}"/><rect x="11" y="2" width="4" height="4" fill="${outline}"/><rect x="12" y="3" width="2" height="3" fill="${hair.base}"/><rect x="17" y="2" width="4" height="4" fill="${outline}"/><rect x="18" y="3" width="2" height="3" fill="${hair.base}"/><rect x="22" y="3" width="4" height="3" fill="${outline}"/><rect x="23" y="4" width="2" height="2" fill="${hair.base}"/><rect x="5" y="5" width="22" height="7" fill="${outline}"/><rect x="6" y="6" width="20" height="6" fill="${hair.base}"/><rect x="6" y="9" width="4" height="4" fill="${outline}"/><rect x="7" y="9" width="2" height="3" fill="${hair.base}"/><rect x="12" y="8" width="7" height="3" fill="${outline}"/><rect x="13" y="8" width="5" height="2" fill="${hair.base}"/><rect x="22" y="9" width="4" height="4" fill="${outline}"/><rect x="23" y="9" width="2" height="3" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "sidePart") {
    hairFrontMarkup = `<rect x="8" y="3" width="16" height="4" fill="${outline}"/><rect x="6" y="5" width="20" height="6" fill="${outline}"/><rect x="9" y="4" width="14" height="4" fill="${hair.base}"/><rect x="7" y="5" width="18" height="6" fill="${hair.base}"/><rect x="9" y="5" width="12" height="2" fill="${hair.highlight}"/><rect x="6" y="9" width="4" height="5" fill="${outline}"/><rect x="7" y="9" width="2" height="4" fill="${hair.base}"/><rect x="10" y="8" width="10" height="3" fill="${outline}"/><rect x="10" y="8" width="9" height="2" fill="${hair.base}"/><rect x="23" y="9" width="3" height="3" fill="${outline}"/><rect x="23" y="9" width="2" height="2" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "curly") {
    hairFrontMarkup = `<rect x="7" y="2" width="5" height="4" fill="${outline}"/><rect x="8" y="3" width="3" height="3" fill="${hair.base}"/><rect x="13" y="2" width="5" height="4" fill="${outline}"/><rect x="14" y="3" width="3" height="3" fill="${hair.base}"/><rect x="19" y="2" width="5" height="4" fill="${outline}"/><rect x="20" y="3" width="3" height="3" fill="${hair.base}"/><rect x="5" y="5" width="22" height="7" fill="${outline}"/><rect x="6" y="6" width="20" height="6" fill="${hair.base}"/><rect x="4" y="8" width="4" height="5" fill="${outline}"/><rect x="5" y="9" width="2" height="4" fill="${hair.base}"/><rect x="24" y="8" width="4" height="5" fill="${outline}"/><rect x="25" y="9" width="2" height="4" fill="${hair.base}"/><rect x="9" y="9" width="14" height="2" fill="${outline}"/><rect x="10" y="9" width="12" height="1" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "buzz") {
    hairFrontMarkup = `<rect x="7" y="5" width="18" height="5" fill="${outline}"/><rect x="6" y="7" width="20" height="4" fill="${outline}"/><rect x="8" y="6" width="16" height="4" fill="${hair.base}"/><rect x="7" y="7" width="18" height="3" fill="${hair.base}"/><rect x="8" y="8" width="16" height="1" fill="${hair.highlight}" opacity="0.6"/><rect x="6" y="9" width="2" height="4" fill="${outline}"/><rect x="7" y="9" width="1" height="3" fill="${hair.base}"/><rect x="24" y="9" width="2" height="4" fill="${outline}"/><rect x="24" y="9" width="1" height="3" fill="${hair.base}"/>`;
  } else {
    // trainer
    hairFrontMarkup = `<rect x="9" y="3" width="2" height="2" fill="${outline}"/><rect x="15" y="3" width="3" height="2" fill="${outline}"/><rect x="23" y="4" width="2" height="2" fill="${outline}"/><rect x="6" y="5" width="20" height="7" fill="${outline}"/><rect x="5" y="7" width="22" height="6" fill="${outline}"/><rect x="7" y="5" width="18" height="6" fill="${hair.base}"/><rect x="6" y="7" width="20" height="5" fill="${hair.base}"/><rect x="8" y="6" width="15" height="2" fill="${hair.highlight}"/><rect x="5" y="8" width="3" height="9" fill="${outline}"/><rect x="6" y="8" width="2" height="8" fill="${hair.base}"/><rect x="24" y="8" width="3" height="9" fill="${outline}"/><rect x="24" y="8" width="2" height="8" fill="${hair.base}"/><rect x="6" y="9" width="3" height="4" fill="${outline}"/><rect x="7" y="9" width="2" height="3" fill="${hair.base}"/><rect x="10" y="8" width="4" height="3" fill="${outline}"/><rect x="11" y="8" width="3" height="2" fill="${hair.base}"/><rect x="16" y="8" width="4" height="3" fill="${outline}"/><rect x="17" y="8" width="3" height="2" fill="${hair.base}"/><rect x="23" y="9" width="3" height="4" fill="${outline}"/><rect x="23" y="9" width="2" height="3" fill="${hair.base}"/>`;
  }

  // Headwear
  let headwearMarkup = "";
  if (config.headwear === "trainerCap") {
    headwearMarkup = `<rect x="5" y="3" width="22" height="7" fill="${outline}"/><rect x="6" y="4" width="20" height="6" fill="${headwearColor.base}"/><rect x="11" y="4" width="10" height="5" fill="${headwearColor.accent}"/><rect x="14" y="5" width="4" height="3" fill="${headwearColor.base}"/><rect x="4" y="9" width="24" height="3" fill="${outline}"/><rect x="5" y="9" width="22" height="2" fill="${headwearColor.shadow}"/>`;
  } else if (config.headwear === "beanie") {
    headwearMarkup = `<rect x="5" y="2" width="22" height="8" fill="${outline}"/><rect x="6" y="3" width="20" height="7" fill="${headwearColor.base}"/><rect x="9" y="3" width="14" height="2" fill="${headwearColor.accent}"/><rect x="4" y="8" width="24" height="4" fill="${outline}"/><rect x="5" y="9" width="22" height="2" fill="${headwearColor.shadow}"/><rect x="14" y="1" width="4" height="3" fill="${outline}"/><rect x="15" y="1" width="2" height="2" fill="${headwearColor.accent}"/>`;
  } else if (config.headwear === "headphones") {
    headwearMarkup = `<rect x="6" y="2" width="20" height="4" fill="${outline}"/><rect x="7" y="3" width="18" height="2" fill="${headwearColor.accent}"/><rect x="2" y="11" width="5" height="11" fill="${outline}"/><rect x="3" y="12" width="3" height="9" fill="${headwearColor.base}"/><rect x="3" y="15" width="3" height="3" fill="${headwearColor.accent}"/><rect x="25" y="11" width="5" height="11" fill="${outline}"/><rect x="26" y="12" width="3" height="9" fill="${headwearColor.base}"/><rect x="26" y="15" width="3" height="3" fill="${headwearColor.accent}"/>`;
  } else if (config.headwear === "bandana") {
    headwearMarkup = `<rect x="5" y="7" width="22" height="4" fill="${outline}"/><rect x="6" y="8" width="20" height="3" fill="${headwearColor.base}"/><rect x="10" y="8" width="12" height="1" fill="${headwearColor.accent}"/><rect x="2" y="8" width="4" height="7" fill="${outline}"/><rect x="3" y="9" width="2" height="5" fill="${headwearColor.shadow}"/>`;
  }

  // Glasses
  let glassesMarkup = "";
  if (config.glasses === "pixelShades") {
    glassesMarkup = `<rect x="6" y="13" width="20" height="6" fill="${outline}"/><rect x="7" y="14" width="18" height="4" fill="${glassesColor.lens}"/><rect x="8" y="14" width="2" height="1" fill="${glassesColor.glint}"/><rect x="10" y="15" width="2" height="1" fill="${glassesColor.glint}"/><rect x="12" y="16" width="2" height="1" fill="${glassesColor.glint}"/><rect x="18" y="14" width="2" height="1" fill="${glassesColor.glint}"/><rect x="20" y="15" width="2" height="1" fill="${glassesColor.glint}"/><rect x="22" y="16" width="2" height="1" fill="${glassesColor.glint}"/>`;
  } else if (config.glasses === "retroRound") {
    glassesMarkup = `<rect x="7" y="12" width="8" height="7" fill="${outline}"/><rect x="8" y="13" width="6" height="5" fill="#ffffff" opacity="0.35"/><rect x="9" y="13" width="1" height="2" fill="#ffffff"/><rect x="17" y="12" width="8" height="7" fill="${outline}"/><rect x="18" y="13" width="6" height="5" fill="#ffffff" opacity="0.35"/><rect x="19" y="13" width="1" height="2" fill="#ffffff"/><rect x="14" y="14" width="4" height="2" fill="${outline}"/>`;
  } else if (config.glasses === "vrVisor") {
    glassesMarkup = `<rect x="5" y="13" width="22" height="6" fill="${outline}"/><rect x="6" y="14" width="20" height="4" fill="#0f172a"/><rect x="7" y="15" width="18" height="2" fill="#38bdf8"/>`;
  }

  // Aura (Clean Subtle Pixel Sparkles)
  let auraMarkup = "";
  if (config.aura === "sparkles") {
    auraMarkup = `<g fill="#ffffff" opacity="0.9"><rect x="3" y="6" width="1" height="2"/><rect x="2" y="7" width="3" height="1"/><rect x="28" y="5" width="1" height="2"/><rect x="27" y="6" width="3" height="1"/><rect x="4" y="24" width="1" height="2"/><rect x="3" y="25" width="3" height="1"/><rect x="27" y="23" width="1" height="2"/><rect x="26" y="24" width="3" height="1"/></g>`;
  }

  // Background
  const bg =
    (config.background && BACKGROUND_PALETTES[config.background]) ||
    BACKGROUND_PALETTES.none;
  const bgColor =
    config.bgColor && config.bgColor !== "transparent"
      ? config.bgColor
      : bg.base;
  const bgMarkup = `<rect width="32" height="32" fill="${bgColor}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="200" height="200" shape-rendering="crispEdges" style="image-rendering:pixelated;">${bgMarkup}${shirtMarkup}${headMarkup}${accentMarkup}${browsMarkup}${leftEyeMarkup}${rightEyeMarkup}${mouthMarkup}${hairFrontMarkup}${facialHairMarkup}${headwearMarkup}${glassesMarkup}${auraMarkup}</svg>`;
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

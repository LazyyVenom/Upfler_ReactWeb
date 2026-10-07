import type {
  AvatarManifestResponse,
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
  FREE_AVATAR_ITEMS,
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
  BACKGROUND_PALETTES,
  SHIRT_PALETTES,
} from "../data/avatarPresets";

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

export function clearStoredAvatarConfig(): void {
  try {
    localStorage.removeItem(AVATAR_CONFIG_STORAGE_KEY);
  } catch {
    return;
  }
}

function basePick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

const CURATED_EXPRESSIONS: {
  id: string;
  label: string;
  eyes: EyeExpression;
  eyebrows: EyebrowStyle;
  mouth: MouthExpression;
}[] = [
  { id: "confident", label: "Confident", eyes: "trainer", eyebrows: "neutral", mouth: "smile" },
  { id: "joyful", label: "Joyful", eyes: "happy", eyebrows: "soft", mouth: "grin" },
  { id: "chill", label: "Chill", eyes: "cool", eyebrows: "soft", mouth: "smile" },
  { id: "focused", label: "Focused", eyes: "focused", eyebrows: "intense", mouth: "neutral" },
  { id: "playful", label: "Playful", eyes: "wink", eyebrows: "soft", mouth: "smirk" },
];

export function createUnlockedPredicate(
  manifest: AvatarManifestResponse | null,
): (slot: string, slug: string) => boolean {
  return (slot, slug) => {
    const item = manifest?.items_by_slot[slot]?.find((i) => i.slug === slug);
    return !item || item.is_unlocked;
  };
}

export function getRandomPixelAvatar(
  isUnlocked: (slot: string, slug: string) => boolean = () => true,
): PixelAvatarConfig {
  const pickRandom = <T extends string>(slot: string, list: T[]): T => {
    const allowed = list.filter((v) => isUnlocked(slot, v));
    return allowed.length > 0 ? basePick(allowed) : list[0];
  };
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

  const selectedBg = pickRandom("background", backgrounds);
  const bgPalette = BACKGROUND_PALETTES[selectedBg] || BACKGROUND_PALETTES.emerald;
  const allowedExpressions = CURATED_EXPRESSIONS.filter((e) =>
    isUnlocked("eyes", e.eyes),
  );
  const expr =
    allowedExpressions.length > 0
      ? basePick(allowedExpressions)
      : CURATED_EXPRESSIONS[0];

  return {
    skinTone: pickRandom("skinTone", skinTones),
    headShape: pickRandom("headShape", headShapes),
    hairStyle: pickRandom("hairStyle", hairStyles),
    hairColor: pickRandom("hairColor", hairColors),
    eyes: expr.eyes,
    eyeColor: pickRandom("eyeColor", eyeColors),
    eyebrows: expr.eyebrows,
    mouth: expr.mouth,
    facialHair: pickRandom("facialHair", facialHairs),
    headwear: pickRandom("headwear", headwears),
    headwearColor: pickRandom("headwearColor", headwearColors),
    glasses: pickRandom("glasses", glassesList),
    glassesColor: pickRandom("glassesColor", glassesColors),
    accessory: pickRandom("accessory", accessories),
    shirtColor: pickRandom("shirtColor", shirtColors),
    background: selectedBg,
    bgColor: bgPalette.base,
    aura: pickRandom("aura", auras),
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

export function createFreePredicate(
  manifest: AvatarManifestResponse | null,
): (slot: string, slug: string) => boolean {
  return (slot, slug) => {
    const items = manifest?.items_by_slot[slot];
    if (items) {
      const item = items.find((i) => i.slug === slug);
      return !!item && item.tier === "FREE" && item.required_value === 0;
    }
    const free = FREE_AVATAR_ITEMS[slot];
    return !free || free.includes(slug);
  };
}

export function getDeterministicAvatarConfig(
  seed: string,
  isAllowed: (slot: string, slug: string) => boolean = createFreePredicate(null),
): PixelAvatarConfig {
  const hash = hashString(seed.toLowerCase().trim() || "upfler");

  const pick = <K extends keyof PixelAvatarConfig>(
    slot: K,
    list: NonNullable<PixelAvatarConfig[K]>[],
    shift: number,
  ): NonNullable<PixelAvatarConfig[K]> => {
    const allowed = list.filter((v) => isAllowed(slot, String(v)));
    return allowed.length > 0
      ? allowed[(hash >> shift) % allowed.length]
      : (DEFAULT_AVATAR_CONFIG[slot] as NonNullable<PixelAvatarConfig[K]>);
  };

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

  const selectedBg = pick("background", backgrounds, 24);
  const bgPalette = BACKGROUND_PALETTES[selectedBg] || BACKGROUND_PALETTES.emerald;
  const allowedExpressions = CURATED_EXPRESSIONS.filter(
    (e) =>
      isAllowed("eyes", e.eyes) &&
      isAllowed("eyebrows", e.eyebrows) &&
      isAllowed("mouth", e.mouth),
  );
  const expr =
    allowedExpressions.length > 0
      ? allowedExpressions[(hash >> 7) % allowedExpressions.length]
      : DEFAULT_AVATAR_CONFIG;

  return {
    skinTone: pick("skinTone", skinTones, 0),
    headShape: pick("headShape", headShapes, 1),
    hairStyle: pick("hairStyle", hairStyles, 3),
    hairColor: pick("hairColor", hairColors, 5),
    eyes: expr.eyes,
    eyeColor: pick("eyeColor", eyeColors, 9),
    eyebrows: expr.eyebrows,
    mouth: expr.mouth,
    facialHair: pick("facialHair", facialHairs, 12),
    headwear: pick("headwear", headwears, 14),
    headwearColor: pick("headwearColor", headwearColors, 16),
    glasses: pick("glasses", glassesList, 18),
    glassesColor: pick("glassesColor", glassesColors, 20),
    accessory: pick("accessory", accessories, 22),
    shirtColor: pick("shirtColor", shirtColors, 26),
    background: selectedBg,
    bgColor: bgPalette.base,
    aura: pick("aura", auras, 27),
    displayMode: "framed",
  };
}

function pixelAvatarToSvgMarkup(config: PixelAvatarConfig): string {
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

  const shirtMarkup = `<rect x="11" y="22" width="10" height="5" fill="${outline}"/><rect x="12" y="22" width="8" height="5" fill="${skin.base}"/><rect x="12" y="22" width="8" height="3" fill="${skin.shadow}"/><polygon points="9,27 23,27 23,28 25,28 25,29 27,29 27,30 29,30 29,32 3,32 3,30 5,30 5,29 7,29 7,28 9,28" fill="${outline}"/><polygon points="10,28 22,28 22,29 24,29 24,30 26,30 26,31 28,31 28,32 4,32 4,31 6,31 6,30 8,30 8,29 10,29" fill="${shirt.base}"/><rect x="12" y="27" width="8" height="1" fill="${outline}"/><rect x="11" y="27" width="1" height="1" fill="${shirt.collar}"/><rect x="20" y="27" width="1" height="1" fill="${shirt.collar}"/><rect x="12" y="28" width="8" height="1" fill="${shirt.collar}"/>`;

  let jawMarkup = "";
  if (config.headShape === "square") {
    jawMarkup = `<rect x="7" y="22" width="18" height="2" fill="${outline}"/><rect x="8" y="22" width="16" height="2" fill="${skin.base}"/><rect x="9" y="24" width="14" height="2" fill="${outline}"/><rect x="10" y="24" width="12" height="1" fill="${skin.shadow}"/>`;
  } else if (config.headShape === "round") {
    jawMarkup = `<rect x="8" y="22" width="16" height="1" fill="${outline}"/><rect x="9" y="22" width="14" height="1" fill="${skin.base}"/><rect x="9" y="23" width="14" height="1" fill="${outline}"/><rect x="10" y="23" width="12" height="1" fill="${skin.base}"/><rect x="11" y="24" width="10" height="1" fill="${outline}"/><rect x="12" y="24" width="8" height="1" fill="${skin.shadow}"/>`;
  } else {
    jawMarkup = `<rect x="8" y="22" width="16" height="2" fill="${outline}"/><rect x="9" y="22" width="14" height="1" fill="${skin.base}"/><rect x="10" y="23" width="12" height="2" fill="${outline}"/><rect x="11" y="23" width="10" height="1" fill="${skin.shadow}"/><rect x="12" y="24" width="8" height="1" fill="${outline}"/>`;
  }

  const headMarkup = `<rect x="4" y="13" width="3" height="6" fill="${outline}"/><rect x="5" y="14" width="2" height="4" fill="${skin.base}"/><rect x="5" y="15" width="1" height="2" fill="${skin.shadow}"/><rect x="25" y="13" width="3" height="6" fill="${outline}"/><rect x="25" y="14" width="2" height="4" fill="${skin.base}"/><rect x="26" y="15" width="1" height="2" fill="${skin.shadow}"/><rect x="6" y="8" width="20" height="15" fill="${outline}"/><rect x="7" y="8" width="18" height="14" fill="${skin.base}"/>${jawMarkup}`;

  let accentMarkup = "";
  if (config.accessory === "blush") {
    accentMarkup = `<rect x="9" y="17" width="3" height="1" fill="#f43f5e" opacity="0.65"/><rect x="19" y="17" width="3" height="1" fill="#f43f5e" opacity="0.65"/>`;
  } else if (config.accessory === "earring") {
    if (config.headwear === "headphones") {
      accentMarkup = `<rect x="4" y="21" width="2" height="2" fill="#f59e0b"/><rect x="4" y="21" width="1" height="1" fill="#fef08a"/><rect x="26" y="21" width="2" height="2" fill="#f59e0b"/><rect x="27" y="21" width="1" height="1" fill="#fef08a"/>`;
    } else {
      accentMarkup = `<rect x="4" y="17" width="2" height="2" fill="#f59e0b"/><rect x="4" y="17" width="1" height="1" fill="#fef08a"/><rect x="26" y="17" width="2" height="2" fill="#f59e0b"/><rect x="27" y="17" width="1" height="1" fill="#fef08a"/>`;
    }
  }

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
    leftEyeMarkup = `<rect x="9" y="14" width="3" height="3" fill="${outline}"/><rect x="9" y="15" width="2" height="2" fill="${eye.iris}"/><rect x="10" y="15" width="1" height="1" fill="${eye.pupil}"/><rect x="9" y="14" width="1" height="1" fill="#ffffff"/>`;
    rightEyeMarkup = `<rect x="19" y="14" width="3" height="3" fill="${outline}"/><rect x="19" y="15" width="2" height="2" fill="${eye.iris}"/><rect x="20" y="15" width="1" height="1" fill="${eye.pupil}"/><rect x="19" y="14" width="1" height="1" fill="#ffffff"/>`;
  }

  let facialHairMarkup = "";
  if (config.facialHair === "shaved" || config.facialHair === "stubble") {
    facialHairMarkup = `<g fill="${outline}" opacity="0.35"><rect x="12" y="18" width="1" height="1"/><rect x="14" y="18" width="1" height="1"/><rect x="17" y="18" width="1" height="1"/><rect x="19" y="18" width="1" height="1"/><rect x="7" y="18" width="1" height="1"/><rect x="8" y="19" width="1" height="1"/><rect x="7" y="20" width="1" height="1"/><rect x="9" y="21" width="1" height="1"/><rect x="24" y="18" width="1" height="1"/><rect x="23" y="19" width="1" height="1"/><rect x="24" y="20" width="1" height="1"/><rect x="22" y="21" width="1" height="1"/><rect x="11" y="21" width="1" height="1"/><rect x="13" y="21" width="1" height="1"/><rect x="15" y="21" width="1" height="1"/><rect x="18" y="21" width="1" height="1"/><rect x="20" y="21" width="1" height="1"/><rect x="10" y="22" width="1" height="1"/><rect x="12" y="22" width="1" height="1"/><rect x="14" y="22" width="1" height="1"/><rect x="17" y="22" width="1" height="1"/><rect x="19" y="22" width="1" height="1"/><rect x="21" y="22" width="1" height="1"/><rect x="11" y="23" width="1" height="1"/><rect x="13" y="23" width="1" height="1"/><rect x="15" y="23" width="1" height="1"/><rect x="18" y="23" width="1" height="1"/><rect x="12" y="24" width="1" height="1"/><rect x="14" y="24" width="1" height="1"/><rect x="17" y="24" width="1" height="1"/></g>`;
  } else if (config.facialHair === "mustache") {
    facialHairMarkup = `<rect x="11" y="18" width="10" height="2" fill="${outline}"/><rect x="12" y="18" width="8" height="1" fill="${hair.base}"/><rect x="10" y="19" width="1" height="1" fill="${outline}"/><rect x="21" y="19" width="1" height="1" fill="${outline}"/>`;
  } else if (config.facialHair === "lightBeard") {
    facialHairMarkup = `<rect x="6" y="16" width="2" height="6" fill="${outline}"/><rect x="7" y="17" width="1" height="4" fill="${hair.base}"/><rect x="24" y="16" width="2" height="6" fill="${outline}"/><rect x="24" y="17" width="1" height="4" fill="${hair.base}"/><rect x="8" y="21" width="3" height="2" fill="${outline}"/><rect x="8" y="21" width="2" height="1" fill="${hair.base}"/><rect x="21" y="21" width="3" height="2" fill="${outline}"/><rect x="22" y="21" width="2" height="1" fill="${hair.base}"/><rect x="10" y="23" width="12" height="2" fill="${outline}"/><rect x="11" y="23" width="10" height="1" fill="${hair.base}"/><rect x="12" y="24" width="8" height="1" fill="${outline}"/><rect x="11" y="18" width="10" height="2" fill="${outline}"/><rect x="12" y="18" width="8" height="2" fill="${hair.base}"/><rect x="10" y="19" width="1" height="1" fill="${outline}"/><rect x="21" y="19" width="1" height="1" fill="${outline}"/><rect x="13" y="18" width="2" height="1" fill="${hair.highlight}"/><rect x="17" y="18" width="2" height="1" fill="${hair.highlight}"/>`;
  } else if (config.facialHair === "beard") {
    let mouthSlot = "";
    if (config.mouth === "grin") {
      mouthSlot = `<rect x="12" y="19" width="8" height="2" fill="${outline}"/><rect x="13" y="19" width="6" height="1" fill="#ffffff"/>`;
    } else if (config.mouth === "smirk") {
      mouthSlot = `<rect x="13" y="19" width="6" height="2" fill="${outline}"/><rect x="14" y="19" width="4" height="1" fill="#dc2626"/>`;
    } else if (config.mouth === "smile") {
      mouthSlot = `<rect x="13" y="19" width="6" height="2" fill="${outline}"/><rect x="14" y="19" width="4" height="1" fill="#dc2626"/>`;
    } else {
      mouthSlot = `<rect x="13" y="19" width="6" height="1" fill="${outline}"/>`;
    }

    facialHairMarkup = `<rect x="6" y="16" width="2" height="6" fill="${outline}"/><rect x="7" y="17" width="1" height="5" fill="${hair.base}"/><rect x="24" y="16" width="2" height="6" fill="${outline}"/><rect x="24" y="17" width="1" height="5" fill="${hair.base}"/><rect x="7" y="21" width="18" height="4" fill="${outline}"/><rect x="8" y="21" width="16" height="3" fill="${hair.base}"/><rect x="9" y="24" width="14" height="2" fill="${outline}"/><rect x="10" y="24" width="12" height="1" fill="${hair.base}"/><rect x="11" y="25" width="10" height="1" fill="${outline}"/><rect x="10" y="18" width="12" height="2" fill="${outline}"/><rect x="11" y="18" width="10" height="1" fill="${hair.base}"/><rect x="10" y="19" width="1" height="1" fill="${outline}"/><rect x="21" y="19" width="1" height="1" fill="${outline}"/><rect x="12" y="19" width="8" height="2" fill="${skin.base}"/>${mouthSlot}`;
  }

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

  const hasHat = config.headwear === "trainerCap" || config.headwear === "beanie";
  const hasHeadwearExceptBandana = config.headwear && config.headwear !== "none" && config.headwear !== "bandana";

  let hairFrontMarkup = "";
  if (config.hairStyle === "spiky") {
    const topSpikes = !hasHeadwearExceptBandana
      ? `<rect x="8" y="2" width="3" height="3" fill="${outline}"/><rect x="9" y="3" width="1" height="2" fill="${hair.base}"/><rect x="13" y="1" width="4" height="4" fill="${outline}"/><rect x="14" y="2" width="2" height="3" fill="${hair.base}"/><rect x="14" y="2" width="1" height="2" fill="${hair.highlight}"/><rect x="19" y="2" width="4" height="3" fill="${outline}"/><rect x="20" y="3" width="2" height="2" fill="${hair.base}"/><rect x="24" y="4" width="3" height="3" fill="${outline}"/><rect x="24" y="5" width="2" height="2" fill="${hair.base}"/>`
      : "";
    hairFrontMarkup = `${topSpikes}<rect x="5" y="5" width="22" height="6" fill="${outline}"/><rect x="6" y="5" width="20" height="6" fill="${hair.base}"/><rect x="8" y="6" width="15" height="2" fill="${hair.highlight}"/><rect x="6" y="9" width="3" height="4" fill="${outline}"/><rect x="7" y="9" width="2" height="3" fill="${hair.base}"/><rect x="7" y="12" width="1" height="1" fill="${outline}"/><rect x="13" y="8" width="5" height="3" fill="${outline}"/><rect x="14" y="8" width="3" height="2" fill="${hair.base}"/><rect x="23" y="9" width="3" height="4" fill="${outline}"/><rect x="23" y="9" width="2" height="3" fill="${hair.base}"/><rect x="24" y="12" width="1" height="1" fill="${outline}"/>`;
  } else if (config.hairStyle === "messy") {
    const topMessy = !hasHat
      ? `<rect x="7" y="3" width="3" height="3" fill="${outline}"/><rect x="8" y="4" width="1" height="2" fill="${hair.base}"/><rect x="11" y="2" width="4" height="4" fill="${outline}"/><rect x="12" y="3" width="2" height="3" fill="${hair.base}"/><rect x="17" y="2" width="4" height="4" fill="${outline}"/><rect x="18" y="3" width="2" height="3" fill="${hair.base}"/><rect x="22" y="3" width="4" height="3" fill="${outline}"/><rect x="23" y="4" width="2" height="2" fill="${hair.base}"/>`
      : "";
    hairFrontMarkup = `${topMessy}<rect x="5" y="5" width="22" height="7" fill="${outline}"/><rect x="6" y="6" width="20" height="6" fill="${hair.base}"/><rect x="6" y="9" width="4" height="4" fill="${outline}"/><rect x="7" y="9" width="2" height="3" fill="${hair.base}"/><rect x="12" y="8" width="7" height="3" fill="${outline}"/><rect x="13" y="8" width="5" height="2" fill="${hair.base}"/><rect x="22" y="9" width="4" height="4" fill="${outline}"/><rect x="23" y="9" width="2" height="3" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "sidePart") {
    const topDome = !hasHat
      ? `<rect x="8" y="3" width="16" height="4" fill="${outline}"/>`
      : "";
    hairFrontMarkup = `${topDome}<rect x="6" y="5" width="20" height="6" fill="${outline}"/><rect x="9" y="4" width="14" height="4" fill="${hair.base}"/><rect x="7" y="5" width="18" height="6" fill="${hair.base}"/><rect x="9" y="5" width="12" height="2" fill="${hair.highlight}"/><rect x="6" y="9" width="4" height="5" fill="${outline}"/><rect x="7" y="9" width="2" height="4" fill="${hair.base}"/><rect x="10" y="8" width="10" height="3" fill="${outline}"/><rect x="10" y="8" width="9" height="2" fill="${hair.base}"/><rect x="23" y="9" width="3" height="3" fill="${outline}"/><rect x="23" y="9" width="2" height="2" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "curly") {
    const topCurls = !hasHat
      ? `<rect x="7" y="2" width="5" height="4" fill="${outline}"/><rect x="8" y="3" width="3" height="3" fill="${hair.base}"/><rect x="13" y="2" width="5" height="4" fill="${outline}"/><rect x="14" y="3" width="3" height="3" fill="${hair.base}"/><rect x="19" y="2" width="5" height="4" fill="${outline}"/><rect x="20" y="3" width="3" height="3" fill="${hair.base}"/>`
      : "";
    hairFrontMarkup = `${topCurls}<rect x="5" y="5" width="22" height="7" fill="${outline}"/><rect x="6" y="6" width="20" height="6" fill="${hair.base}"/><rect x="4" y="8" width="4" height="5" fill="${outline}"/><rect x="5" y="9" width="2" height="4" fill="${hair.base}"/><rect x="24" y="8" width="4" height="5" fill="${outline}"/><rect x="25" y="9" width="2" height="4" fill="${hair.base}"/><rect x="9" y="9" width="14" height="2" fill="${outline}"/><rect x="10" y="9" width="12" height="1" fill="${hair.base}"/>`;
  } else if (config.hairStyle === "buzz") {
    hairFrontMarkup = `<rect x="7" y="5" width="18" height="5" fill="${outline}"/><rect x="6" y="7" width="20" height="4" fill="${outline}"/><rect x="8" y="6" width="16" height="4" fill="${hair.base}"/><rect x="7" y="7" width="18" height="3" fill="${hair.base}"/><rect x="8" y="8" width="16" height="1" fill="${hair.highlight}" opacity="0.6"/><rect x="6" y="9" width="2" height="4" fill="${outline}"/><rect x="7" y="9" width="1" height="3" fill="${hair.base}"/><rect x="24" y="9" width="2" height="4" fill="${outline}"/><rect x="24" y="9" width="1" height="3" fill="${hair.base}"/>`;
  } else {
    const topTufts = !hasHat
      ? `<rect x="9" y="3" width="2" height="2" fill="${outline}"/><rect x="15" y="3" width="3" height="2" fill="${outline}"/><rect x="23" y="4" width="2" height="2" fill="${outline}"/>`
      : "";
    hairFrontMarkup = `${topTufts}<rect x="6" y="5" width="20" height="7" fill="${outline}"/><rect x="5" y="7" width="22" height="6" fill="${outline}"/><rect x="7" y="5" width="18" height="6" fill="${hair.base}"/><rect x="6" y="7" width="20" height="5" fill="${hair.base}"/><rect x="8" y="6" width="15" height="2" fill="${hair.highlight}"/><rect x="5" y="8" width="3" height="9" fill="${outline}"/><rect x="6" y="8" width="2" height="8" fill="${hair.base}"/><rect x="24" y="8" width="3" height="9" fill="${outline}"/><rect x="24" y="8" width="2" height="8" fill="${hair.base}"/><rect x="6" y="9" width="3" height="4" fill="${outline}"/><rect x="7" y="9" width="2" height="3" fill="${hair.base}"/><rect x="10" y="8" width="4" height="3" fill="${outline}"/><rect x="11" y="8" width="3" height="2" fill="${hair.base}"/><rect x="16" y="8" width="4" height="3" fill="${outline}"/><rect x="17" y="8" width="3" height="2" fill="${hair.base}"/><rect x="23" y="9" width="3" height="4" fill="${outline}"/><rect x="23" y="9" width="2" height="3" fill="${hair.base}"/>`;
  }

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

  let glassesMarkup = "";
  if (config.glasses === "pixelShades") {
    glassesMarkup = `<rect x="6" y="13" width="20" height="5" fill="${outline}"/><rect x="7" y="14" width="18" height="3" fill="${glassesColor.lens}"/><rect x="8" y="14" width="2" height="1" fill="${glassesColor.glint}"/><rect x="10" y="15" width="2" height="1" fill="${glassesColor.glint}"/><rect x="18" y="14" width="2" height="1" fill="${glassesColor.glint}"/><rect x="20" y="15" width="2" height="1" fill="${glassesColor.glint}"/>`;
  } else if (config.glasses === "retroRound") {
    glassesMarkup = `<rect x="8" y="12" width="6" height="1" fill="${outline}"/><rect x="7" y="13" width="8" height="5" fill="${outline}"/><rect x="8" y="18" width="6" height="1" fill="${outline}"/><rect x="9" y="13" width="4" height="1" fill="#ffffff" opacity="0.35"/><rect x="8" y="14" width="6" height="3" fill="#ffffff" opacity="0.35"/><rect x="9" y="17" width="4" height="1" fill="#ffffff" opacity="0.35"/><rect x="9" y="14" width="1" height="2" fill="#ffffff"/><rect x="18" y="12" width="6" height="1" fill="${outline}"/><rect x="17" y="13" width="8" height="5" fill="${outline}"/><rect x="18" y="18" width="6" height="1" fill="${outline}"/><rect x="19" y="13" width="4" height="1" fill="#ffffff" opacity="0.35"/><rect x="18" y="14" width="6" height="3" fill="#ffffff" opacity="0.35"/><rect x="19" y="17" width="4" height="1" fill="#ffffff" opacity="0.35"/><rect x="19" y="14" width="1" height="2" fill="#ffffff"/><rect x="14" y="14" width="4" height="2" fill="${outline}"/>`;
  } else if (config.glasses === "vrVisor") {
    glassesMarkup = `<rect x="5" y="13" width="22" height="5" fill="${outline}"/><rect x="6" y="14" width="20" height="3" fill="#0f172a"/><rect x="7" y="14" width="18" height="2" fill="#38bdf8"/><rect x="8" y="14" width="3" height="1" fill="#e0f2fe"/>`;
  }

  let auraMarkup = "";
  if (config.aura === "sparkles") {
    auraMarkup = `<g fill="#ffffff" opacity="0.9"><rect x="3" y="6" width="1" height="2"/><rect x="2" y="7" width="3" height="1"/><rect x="28" y="5" width="1" height="2"/><rect x="27" y="6" width="3" height="1"/><rect x="4" y="24" width="1" height="2"/><rect x="3" y="25" width="3" height="1"/><rect x="27" y="23" width="1" height="2"/><rect x="26" y="24" width="3" height="1"/></g>`;
  }

  const bg =
    (config.background && BACKGROUND_PALETTES[config.background]) ||
    BACKGROUND_PALETTES.none;
  const bgColor =
    config.bgColor && config.bgColor !== "transparent"
      ? config.bgColor
      : bg.base;
  const bgMarkup = `<rect width="32" height="32" fill="${bgColor}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="200" height="200" shape-rendering="crispEdges" style="image-rendering:pixelated;">${bgMarkup}${shirtMarkup}${headMarkup}${browsMarkup}${leftEyeMarkup}${rightEyeMarkup}${mouthMarkup}${hairFrontMarkup}${facialHairMarkup}${headwearMarkup}${accentMarkup}${glassesMarkup}${auraMarkup}</svg>`;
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

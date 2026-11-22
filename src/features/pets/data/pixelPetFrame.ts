import type { PetAnim, PetMood, PetSpeciesId, PetStage } from "../types/pet";
import { PET_SPECIES_CATALOG } from "./petSpecies";
import { PET_SPRITE_SOURCES } from "./petSpriteSources";

export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
}

type Palette = (typeof PET_SPECIES_CATALOG)[string]["palette"];
type EyeStyle = "open" | "closed" | "smile";
type Glyph = readonly string[];

interface SpritePart {
  x: number;
  y: number;
  w: number;
  key: string;
}

interface CompiledSprite {
  parts: SpritePart[];
  eyes: [number, number][];
  eyeColor: string;
  inks: Record<string, string>;
  legY: number;
  mouth: [number, number];
  crown: [number, number];
  shadow: { x: number; y: number; w: number };
}

export const PET_ANIM_TIMING: Record<PetAnim, { frames: number; ms: number }> = {
  idle: { frames: 2, ms: 560 },
  happy: { frames: 4, ms: 120 },
  eating: { frames: 4, ms: 220 },
  sleeping: { frames: 2, ms: 900 },
};

export const PET_ANIM_DURATION_MS: Record<"happy" | "eating", number> = {
  happy: 1920,
  eating: 2640,
};

const FALLBACK_SPECIES = "fox";
const HEART_RED = "#f43f5e";
const HEART_DEEP = "#be123c";
const HEART_SHINE = "#ffe4e6";
const EYE_WHITE = "#ffffff";
const ZZZ_LARGE = "#60a5fa";
const ZZZ_SMALL = "#93c5fd";
const SHADOW = "#000000";
const TREAT = "#d97706";
const TREAT_LIGHT = "#fbbf24";
const TREAT_EDGE = "#78350f";
const TREAT_CHIP = "#451a03";

const BIG_Z: Glyph = ["#####", "...#.", "..#..", ".#...", "#####"];
const SMALL_Z: Glyph = ["####", "..#.", ".#..", "####"];
const HEART: Glyph = ["rr.rr", "rwrrr", "rrrrd", ".rrd.", "..d.."];
const SMALL_HEART: Glyph = ["r.r", "rrd", ".d."];
const TREAT_BITES: Glyph[] = [
  [".dddd.", "dhhmmd", "dhcmmd", "dmmmcd", "dmcmmd", ".dddd."],
  [".ddd..", "dhhd..", "dhcmd.", "dmmmcd", "dmcmmd", ".dddd."],
  [".dd...", "dhd...", "dhd...", "dmmd..", "dmcmd.", ".ddd.."],
];
const HOP_OFFSETS = [0, -2, -3, -2];
const BITE_STEPS = [0, 1, 1, 2];

const compiled = new Map<string, CompiledSprite>();

function compileSprite(speciesId: string, stage: PetStage): CompiledSprite {
  const id = PET_SPRITE_SOURCES[speciesId] ? speciesId : FALLBACK_SPECIES;
  const cacheKey = `${id}:${stage}`;
  const cached = compiled.get(cacheKey);
  if (cached) return cached;
  const source = PET_SPRITE_SOURCES[id][stage];
  const parts: SpritePart[] = [];
  let left = 32;
  let right = 0;
  let bottom = 0;
  source.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === key) end++;
      if (key !== ".") {
        parts.push({ x, y, w: end - x, key });
        bottom = y + 1;
        if (y >= source.legY) {
          left = Math.min(left, x);
          right = Math.max(right, end);
        }
      }
      x = end;
    }
  });
  const sprite: CompiledSprite = {
    parts,
    eyes: source.eyes,
    eyeColor: source.eyeColor,
    inks: source.inks,
    legY: source.legY,
    mouth: source.mouth,
    crown: source.crown,
    shadow: { x: left - 1, y: bottom, w: right - left + 2 },
  };
  compiled.set(cacheKey, sprite);
  return sprite;
}

function toneColor(key: string, palette: Palette, inks: Record<string, string>) {
  switch (key) {
    case "o":
      return palette.dark;
    case "p":
      return palette.primary;
    case "s":
      return palette.secondary;
    case "a":
      return palette.accent;
    case "l":
      return palette.light;
    case "u":
      return palette.aura ?? palette.primary;
    default:
      return inks[key] ?? palette.primary;
  }
}

function eyeStyle(anim: PetAnim, mood: PetMood, step: number): EyeStyle {
  switch (anim) {
    case "sleeping":
      return "closed";
    case "happy":
      return "smile";
    case "eating":
      return step % 2 === 1 ? "smile" : "open";
    default:
      if (mood === "sleepy") return "closed";
      if (mood === "ecstatic") return "smile";
      return "open";
  }
}

function bodyRects(
  sprite: CompiledSprite,
  palette: Palette,
  eyes: EyeStyle,
  blush: boolean,
): PixelRect[] {
  const rects: PixelRect[] = sprite.parts.map((part) => ({
    x: part.x,
    y: part.y,
    w: part.w,
    h: 1,
    fill: toneColor(part.key, palette, sprite.inks),
  }));
  const dark = palette.dark;
  for (const [x, y] of sprite.eyes) {
    if (eyes === "closed") {
      rects.push({ x, y: y + 2, w: 3, h: 1, fill: dark });
      rects.push({ x: x - 1, y: y + 1, w: 1, h: 1, fill: dark });
    } else if (eyes === "smile") {
      rects.push({ x, y, w: 3, h: 1, fill: dark });
      rects.push({ x: x - 1, y: y + 1, w: 1, h: 1, fill: dark });
      rects.push({ x: x + 3, y: y + 1, w: 1, h: 1, fill: dark });
    } else {
      rects.push({ x, y, w: 3, h: 3, fill: dark });
      rects.push({ x: x + 1, y, w: 2, h: 2, fill: sprite.eyeColor });
      rects.push({ x: x + 1, y, w: 1, h: 1, fill: EYE_WHITE });
    }
    if (blush) {
      rects.push({ x: x - 1, y: y + 3, w: 2, h: 1, fill: HEART_RED, opacity: 0.7 });
    }
  }
  return rects;
}

function shift(rects: PixelRect[], dy: number): PixelRect[] {
  return dy === 0 ? rects : rects.map((r) => ({ ...r, y: r.y + dy }));
}

function clipRows(rects: PixelRect[], from: number, to: number): PixelRect[] {
  const out: PixelRect[] = [];
  for (const r of rects) {
    const top = Math.max(r.y, from);
    const bottom = Math.min(r.y + r.h, to);
    if (bottom > top) out.push({ ...r, y: top, h: bottom - top });
  }
  return out;
}

function glyph(
  rows: Glyph,
  x: number,
  y: number,
  colors: Record<string, string>,
): PixelRect[] {
  const width = rows[0].length;
  const left = Math.min(Math.max(x, 0), 32 - width);
  const top = Math.min(Math.max(y, 0), 32 - rows.length);
  const out: PixelRect[] = [];
  rows.forEach((row, r) => {
    for (let c = 0; c < width; c++) {
      const fill = colors[row[c]];
      if (fill) out.push({ x: left + c, y: top + r, w: 1, h: 1, fill });
    }
  });
  return out;
}

function zzz(crown: [number, number], step: number): PixelRect[] {
  const [x, y] = crown;
  return [
    ...glyph(SMALL_Z, x + step, y - step, { "#": ZZZ_SMALL }),
    ...glyph(BIG_Z, x + 3 + step, y - 6 - step, { "#": ZZZ_LARGE }),
  ];
}

function hearts(crown: [number, number], step: number): PixelRect[] {
  const [x, y] = crown;
  const out = glyph(HEART, x + 1, y - 1 - step, {
    r: HEART_RED,
    w: HEART_SHINE,
    d: HEART_DEEP,
  });
  if (step >= 2) {
    out.push(...glyph(SMALL_HEART, x - 4, y + 3 - step, { r: HEART_RED, d: HEART_DEEP }));
  }
  return out;
}

function food(mouth: [number, number], step: number): PixelRect[] {
  const [x, y] = mouth;
  const rows = TREAT_BITES[BITE_STEPS[step]];
  const out = glyph(rows, x - rows[0].length + 1, y, {
    m: TREAT,
    h: TREAT_LIGHT,
    d: TREAT_EDGE,
    c: TREAT_CHIP,
  });
  if (step >= 2) {
    out.push({ x: x - 3, y: y + step + 5, w: 1, h: 1, fill: TREAT_LIGHT });
    out.push({ x, y: y + step + 6, w: 1, h: 1, fill: TREAT });
  }
  return out;
}

export function composePetFrame(
  speciesId: PetSpeciesId,
  stage: PetStage,
  mood: PetMood,
  anim: PetAnim,
  frame: number,
): PixelRect[] {
  const palette = (PET_SPECIES_CATALOG[speciesId] ?? PET_SPECIES_CATALOG[FALLBACK_SPECIES])
    .palette;
  const sprite = compileSprite(speciesId, stage);
  const step = frame % PET_ANIM_TIMING[anim].frames;
  const hop = anim === "happy" ? HOP_OFFSETS[step] : 0;
  const breathe =
    anim === "idle" || anim === "sleeping"
      ? step
      : anim === "happy"
        ? step === 0
          ? 1
          : 0
        : step % 2;
  const blush = anim === "happy" || (anim === "idle" && mood === "ecstatic");
  const body = bodyRects(sprite, palette, eyeStyle(anim, mood, step), blush);

  const inset = Math.floor(Math.abs(hop) / 2) + 1;
  const out: PixelRect[] = [
    {
      x: sprite.shadow.x + inset,
      y: sprite.shadow.y,
      w: sprite.shadow.w - inset * 2,
      h: 1,
      fill: SHADOW,
      opacity: 0.16,
    },
  ];
  if (breathe === 0) {
    out.push(...shift(body, hop));
  } else {
    out.push(...shift(clipRows(body, sprite.legY, Infinity), hop));
    out.push(...shift(clipRows(body, -Infinity, sprite.legY), hop + breathe));
  }
  if (anim === "eating") out.push(...shift(food(sprite.mouth, step), hop + breathe));
  if (anim === "happy") out.push(...hearts(sprite.crown, step));
  if (anim === "sleeping") out.push(...zzz(sprite.crown, step));
  else if (anim === "idle" && mood === "sleepy") out.push(...zzz(sprite.crown, 0));
  return out;
}

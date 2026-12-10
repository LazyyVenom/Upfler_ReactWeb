import type { HairStyle, PixelAvatarConfig } from "../types/avatar";
import {
  SKIN_PALETTES,
  HAIR_PALETTES,
  EYE_PALETTES,
  HEADWEAR_PALETTES,
  GLASSES_PALETTES,
  BACKGROUND_PALETTES,
  SHIRT_PALETTES,
} from "../data/avatarPresets";

export type AvatarRect = {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
};

export type AvatarPolygon = { points: string; fill: string };

export type AvatarGroup = {
  fill: string;
  opacity: number;
  rects: [number, number, number, number][];
};

export type AvatarShape = AvatarRect | AvatarPolygon | AvatarGroup;

export const FEMININE_HAIR_STYLES: readonly HairStyle[] = [
  "long",
  "ponytail",
  "bun",
  "bob",
  "braids",
  "wavy",
];

const OUTLINE = "#0c0805";
const LIP = "#c25b6e";
const LIP_SHADOW = "#8e3446";
const TIE = "#c25b6e";

export function buildAvatarShapes(config: PixelAvatarConfig): AvatarShape[] {
  const skin = SKIN_PALETTES[config.skinTone] || SKIN_PALETTES.peach;
  const hair = HAIR_PALETTES[config.hairColor] || HAIR_PALETTES.brown;
  const eye = EYE_PALETTES[config.eyeColor] || EYE_PALETTES.dark;
  const hw = HEADWEAR_PALETTES[config.headwearColor] || HEADWEAR_PALETTES.red;
  const glassesColor =
    GLASSES_PALETTES[config.glassesColor] || GLASSES_PALETTES.black;
  const shirt =
    SHIRT_PALETTES[config.shirtColor || "navy"] || SHIRT_PALETTES.navy;
  const O = OUTLINE;

  const shapes: AvatarShape[] = [];
  const r = (x: number, y: number, w: number, h: number, fill: string, opacity?: number) => {
    shapes.push(opacity === undefined ? { x, y, w, h, fill } : { x, y, w, h, fill, opacity });
  };
  const poly = (points: string, fill: string) => {
    shapes.push({ points, fill });
  };
  const group = (fill: string, opacity: number, rects: [number, number, number, number][]) => {
    shapes.push({ fill, opacity, rects });
  };

  const hasHat = config.headwear === "trainerCap" || config.headwear === "beanie";
  const hasTopHeadwear =
    hasHat || config.headwear === "headphones";

  const background = () => {
    if (config.background === "none" || config.bgColor === "transparent") return;
    const bg = (config.background && BACKGROUND_PALETTES[config.background]) || null;
    const bgColor =
      config.bgColor && config.bgColor !== "transparent" ? config.bgColor : bg?.base;
    if (!bgColor || bgColor === "transparent") return;
    r(0, 0, 32, 32, bgColor);
  };

  const neckAndShirt = () => {
    r(11, 22, 10, 5, O);
    r(12, 22, 8, 5, skin.base);
    r(12, 22, 8, 3, skin.shadow);
    poly(
      "9,27 23,27 23,28 25,28 25,29 27,29 27,30 29,30 29,32 3,32 3,30 5,30 5,29 7,29 7,28 9,28",
      O,
    );
    poly(
      "10,28 22,28 22,29 24,29 24,30 26,30 26,31 28,31 28,32 4,32 4,31 6,31 6,30 8,30 8,29 10,29",
      shirt.base,
    );
    r(12, 27, 8, 1, O);
    r(11, 27, 1, 1, shirt.collar);
    r(20, 27, 1, 1, shirt.collar);
    r(12, 28, 8, 1, shirt.collar);
  };

  const hairBack = () => {
    switch (config.hairStyle) {
      case "long":
      case "wavy":
        r(4, 6, 24, 21, O);
        r(5, 7, 22, 19, hair.shadow);
        return;
      case "braids":
        r(5, 6, 22, 18, O);
        r(6, 7, 20, 16, hair.shadow);
        return;
      case "bob":
        r(4, 6, 24, 18, O);
        r(5, 7, 22, 16, hair.shadow);
        return;
      case "ponytail":
        r(26, 4, 4, 1, O);
        r(25, 5, 6, 4, O);
        r(27, 9, 5, 12, O);
        r(28, 21, 3, 2, O);
        r(29, 23, 1, 1, O);
        r(26, 5, 4, 3, hair.base);
        r(28, 8, 3, 13, hair.base);
        r(29, 21, 1, 2, hair.base);
        r(30, 10, 1, 10, hair.shadow);
        r(28, 10, 1, 6, hair.highlight);
        r(27, 5, 2, 1, hair.highlight);
        r(27, 8, 4, 1, O);
        r(28, 8, 2, 1, TIE);
        return;
      default:
        return;
    }
  };

  const headAndSkin = () => {
    r(4, 13, 3, 6, O);
    r(5, 14, 2, 4, skin.base);
    r(5, 15, 1, 2, skin.shadow);
    r(25, 13, 3, 6, O);
    r(25, 14, 2, 4, skin.base);
    r(26, 15, 1, 2, skin.shadow);

    r(6, 8, 20, 15, O);
    r(7, 8, 18, 14, skin.base);

    switch (config.headShape) {
      case "square":
        r(7, 22, 18, 2, O);
        r(8, 22, 16, 2, skin.base);
        r(9, 24, 14, 2, O);
        r(10, 24, 12, 1, skin.shadow);
        return;
      case "round":
        r(8, 22, 16, 1, O);
        r(9, 22, 14, 1, skin.base);
        r(9, 23, 14, 1, O);
        r(10, 23, 12, 1, skin.base);
        r(11, 24, 10, 1, O);
        r(12, 24, 8, 1, skin.shadow);
        return;
      case "classic":
      default:
        r(8, 22, 16, 2, O);
        r(9, 22, 14, 1, skin.base);
        r(10, 23, 12, 2, O);
        r(11, 23, 10, 1, skin.shadow);
        r(12, 24, 8, 1, O);
        return;
    }
  };

  const accessory = () => {
    switch (config.accessory) {
      case "blush":
        r(9, 17, 3, 1, "#f43f5e", 0.65);
        r(19, 17, 3, 1, "#f43f5e", 0.65);
        return;
      case "earring":
        if (config.headwear === "headphones") {
          r(4, 21, 2, 2, "#f59e0b");
          r(4, 21, 1, 1, "#fef08a");
          r(26, 21, 2, 2, "#f59e0b");
          r(27, 21, 1, 1, "#fef08a");
          return;
        }
        r(4, 17, 2, 2, "#f59e0b");
        r(4, 17, 1, 1, "#fef08a");
        r(26, 17, 2, 2, "#f59e0b");
        r(27, 17, 1, 1, "#fef08a");
        return;
      default:
        return;
    }
  };

  const brows = () => {
    switch (config.eyebrows) {
      case "intense":
        r(8, 11, 2, 1, O);
        r(10, 12, 3, 1, O);
        r(18, 12, 3, 1, O);
        r(21, 11, 2, 1, O);
        return;
      case "raised":
        r(8, 12, 4, 1, O);
        r(19, 10, 4, 1, O);
        return;
      case "soft":
        r(8, 12, 3, 1, O);
        r(10, 11, 2, 1, O);
        r(19, 11, 2, 1, O);
        r(20, 12, 3, 1, O);
        return;
      case "neutral":
      default:
        r(8, 12, 4, 1, O);
        r(19, 12, 4, 1, O);
        return;
    }
  };

  const leftEye = () => {
    switch (config.eyes) {
      case "happy":
        r(9, 15, 1, 1, O);
        r(10, 14, 2, 1, O);
        r(12, 15, 1, 1, O);
        return;
      case "cool":
        r(9, 14, 4, 2, O);
        r(10, 15, 2, 1, eye.iris);
        r(10, 15, 1, 1, "#ffffff");
        return;
      case "focused":
        r(9, 15, 3, 2, O);
        r(9, 15, 1, 1, "#ffffff");
        return;
      case "lashes":
        r(8, 14, 4, 1, O);
        r(7, 13, 1, 1, O);
        r(9, 15, 3, 2, O);
        r(10, 15, 2, 2, eye.iris);
        r(11, 16, 1, 1, eye.pupil);
        r(10, 15, 1, 1, "#ffffff");
        return;
      case "wink":
      case "trainer":
      default:
        r(9, 14, 3, 3, O);
        r(9, 15, 2, 2, eye.iris);
        r(10, 15, 1, 1, eye.pupil);
        r(9, 14, 1, 1, "#ffffff");
        return;
    }
  };

  const rightEye = () => {
    switch (config.eyes) {
      case "happy":
        r(18, 15, 1, 1, O);
        r(19, 14, 2, 1, O);
        r(21, 15, 1, 1, O);
        return;
      case "cool":
        r(18, 14, 4, 2, O);
        r(19, 15, 2, 1, eye.iris);
        r(19, 15, 1, 1, "#ffffff");
        return;
      case "focused":
        r(19, 15, 3, 2, O);
        r(19, 15, 1, 1, "#ffffff");
        return;
      case "wink":
        r(18, 14, 1, 1, O);
        r(19, 15, 4, 1, O);
        return;
      case "lashes":
        r(19, 14, 4, 1, O);
        r(23, 13, 1, 1, O);
        r(19, 15, 3, 2, O);
        r(19, 15, 2, 2, eye.iris);
        r(19, 16, 1, 1, eye.pupil);
        r(20, 15, 1, 1, "#ffffff");
        return;
      case "trainer":
      default:
        r(19, 14, 3, 3, O);
        r(19, 15, 2, 2, eye.iris);
        r(20, 15, 1, 1, eye.pupil);
        r(19, 14, 1, 1, "#ffffff");
        return;
    }
  };

  const beardMouthSlot = () => {
    switch (config.mouth) {
      case "grin":
        r(12, 19, 8, 2, O);
        r(13, 19, 6, 1, "#ffffff");
        return;
      case "smirk":
      case "smile":
        r(13, 19, 6, 2, O);
        r(14, 19, 4, 1, "#dc2626");
        return;
      case "lipstick":
        r(13, 19, 6, 2, O);
        r(14, 19, 4, 1, LIP);
        return;
      case "neutral":
      default:
        r(13, 19, 6, 1, O);
        return;
    }
  };

  const facialHair = () => {
    switch (config.facialHair) {
      case "shaved":
      case "stubble": {
        const dots: [number, number][] = [
          [12, 18], [14, 18], [17, 18], [19, 18],
          [7, 18], [8, 19], [7, 20], [9, 21],
          [24, 18], [23, 19], [24, 20], [22, 21],
          [11, 21], [13, 21], [15, 21], [18, 21], [20, 21],
          [10, 22], [12, 22], [14, 22], [17, 22], [19, 22], [21, 22],
          [11, 23], [13, 23], [15, 23], [18, 23],
          [12, 24], [14, 24], [17, 24],
        ];
        group(O, 0.35, dots.map(([x, y]) => [x, y, 1, 1]));
        return;
      }
      case "mustache":
        r(11, 18, 10, 2, O);
        r(12, 18, 8, 1, hair.base);
        r(10, 19, 1, 1, O);
        r(21, 19, 1, 1, O);
        return;
      case "lightBeard":
        r(6, 16, 2, 6, O);
        r(7, 17, 1, 4, hair.base);
        r(24, 16, 2, 6, O);
        r(24, 17, 1, 4, hair.base);
        r(8, 21, 3, 2, O);
        r(8, 21, 2, 1, hair.base);
        r(21, 21, 3, 2, O);
        r(22, 21, 2, 1, hair.base);
        r(10, 23, 12, 2, O);
        r(11, 23, 10, 1, hair.base);
        r(12, 24, 8, 1, O);
        r(11, 18, 10, 2, O);
        r(12, 18, 8, 2, hair.base);
        r(10, 19, 1, 1, O);
        r(21, 19, 1, 1, O);
        r(13, 18, 2, 1, hair.highlight);
        r(17, 18, 2, 1, hair.highlight);
        return;
      case "beard":
        r(6, 16, 2, 6, O);
        r(7, 17, 1, 5, hair.base);
        r(24, 16, 2, 6, O);
        r(24, 17, 1, 5, hair.base);
        r(7, 21, 18, 4, O);
        r(8, 21, 16, 3, hair.base);
        r(9, 24, 14, 2, O);
        r(10, 24, 12, 1, hair.base);
        r(11, 25, 10, 1, O);
        r(10, 18, 12, 2, O);
        r(11, 18, 10, 1, hair.base);
        r(10, 19, 1, 1, O);
        r(21, 19, 1, 1, O);
        r(12, 19, 8, 2, skin.base);
        beardMouthSlot();
        return;
      case "none":
      default:
        return;
    }
  };

  const mouth = () => {
    if (config.facialHair === "beard") return;
    switch (config.mouth) {
      case "smirk":
        r(14, 22, 4, 1, O);
        r(18, 21, 2, 1, O);
        return;
      case "grin":
        r(13, 20, 6, 3, O);
        r(14, 20, 4, 2, "#ffffff");
        r(14, 22, 4, 1, "#dc2626");
        return;
      case "neutral":
        r(14, 21, 4, 1, O);
        return;
      case "lipstick":
        r(13, 21, 1, 1, O);
        r(18, 21, 1, 1, O);
        r(14, 21, 4, 1, LIP);
        r(14, 22, 4, 1, LIP_SHADOW);
        return;
      case "smile":
      default:
        r(13, 21, 1, 1, O);
        r(14, 22, 4, 1, O);
        r(18, 21, 1, 1, O);
        return;
    }
  };

  const crown = () => {
    if (!hasHat) {
      r(8, 3, 16, 1, O);
      r(6, 4, 20, 1, O);
      r(9, 4, 14, 1, hair.base);
    }
    r(5, 5, 22, 6, O);
    r(7, 4, 18, 1, hasHat ? O : hair.base);
    r(6, 5, 20, 5, hair.base);
    r(9, 5, 10, 1, hair.highlight);
    r(8, 6, 4, 1, hair.highlight);
  };

  const sweptFringe = () => {
    r(6, 10, 10, 1, hair.base);
    r(6, 11, 6, 1, hair.base);
    r(6, 12, 3, 1, hair.base);
    r(16, 10, 1, 1, O);
    r(12, 11, 4, 1, O);
    r(9, 12, 3, 1, O);
    r(7, 13, 2, 1, O);
    r(17, 9, 9, 1, hair.base);
    r(17, 10, 8, 1, O);
    r(24, 10, 2, 1, hair.base);
    r(16, 9, 1, 1, hair.shadow);
  };

  const sideLocks = (bottom: number, wavy: boolean) => {
    const len = bottom - 9;
    if (!wavy) {
      r(3, 9, 4, len + 1, O);
      r(25, 9, 4, len + 1, O);
      r(4, 9, 2, len, hair.base);
      r(26, 9, 2, len, hair.base);
      r(4, 10, 1, len - 4, hair.highlight);
      r(27, 12, 1, len - 4, hair.shadow);
    } else {
      for (let y = 9; y < bottom; y += 3) {
        const off = Math.floor((y - 9) / 3) % 2 === 1 ? -1 : 0;
        const h = Math.min(3, bottom - y);
        r(3 + off, y, 4, h + 1, O);
        r(25 - off, y, 4, h + 1, O);
      }
      for (let y = 9; y < bottom; y += 3) {
        const off = Math.floor((y - 9) / 3) % 2 === 1 ? -1 : 0;
        const h = Math.min(3, bottom - y);
        r(4 + off, y, 2, h, hair.base);
        r(26 - off, y, 2, h, hair.base);
        r(4 + off, y, 1, h, hair.highlight);
        r(27 - off, y, 1, h, hair.shadow);
        if (off === -1) {
          r(5, y, 1, h, hair.base);
          r(26, y, 1, h, hair.base);
        }
      }
    }
    r(6, 9, 1, 4, hair.base);
    r(25, 9, 1, 3, hair.base);
  };

  const feminineFront = () => {
    switch (config.hairStyle) {
      case "long":
        crown();
        sideLocks(29, false);
        sweptFringe();
        return;
      case "wavy":
        crown();
        sideLocks(29, true);
        sweptFringe();
        return;
      case "bob":
        crown();
        r(3, 9, 5, 14, O);
        r(24, 9, 5, 14, O);
        r(4, 9, 3, 13, hair.base);
        r(25, 9, 3, 13, hair.base);
        r(4, 22, 3, 1, O);
        r(25, 22, 3, 1, O);
        r(7, 22, 1, 1, O);
        r(24, 22, 1, 1, O);
        r(4, 10, 1, 10, hair.highlight);
        r(27, 11, 1, 10, hair.shadow);
        r(6, 10, 20, 1, hair.base);
        r(7, 11, 18, 1, O);
        r(6, 11, 1, 1, hair.base);
        r(25, 11, 1, 1, hair.base);
        r(10, 10, 1, 1, hair.shadow);
        r(15, 10, 1, 1, hair.shadow);
        r(20, 10, 1, 1, hair.shadow);
        return;
      case "braids": {
        crown();
        r(6, 9, 1, 4, hair.base);
        r(25, 9, 1, 4, hair.base);
        r(5, 9, 1, 5, O);
        r(26, 9, 1, 5, O);
        for (const bx of [3, 25]) {
          r(bx, 12, 4, 16, O);
          for (let y = 13; y < 27; y += 3) {
            r(bx + 1, y, 2, 2, hair.base);
            r(bx + 1, y, 1, 1, hair.highlight);
          }
          r(bx + 1, 27, 2, 2, O);
          r(bx + 1, 27, 2, 1, hair.shadow);
          r(bx + 1, 29, 2, 1, O);
        }
        sweptFringe();
        return;
      }
      case "ponytail":
        crown();
        r(4, 9, 3, 6, O);
        r(5, 9, 2, 5, hair.base);
        r(25, 9, 3, 4, O);
        r(25, 9, 2, 3, hair.base);
        sweptFringe();
        return;
      case "bun":
        if (!hasTopHeadwear) {
          r(12, 0, 8, 1, O);
          r(11, 1, 10, 3, O);
          r(12, 1, 8, 2, hair.base);
          r(13, 1, 3, 1, hair.highlight);
          r(13, 3, 6, 1, TIE);
        }
        crown();
        r(4, 9, 3, 6, O);
        r(5, 9, 2, 5, hair.base);
        r(25, 9, 3, 6, O);
        r(25, 9, 2, 5, hair.base);
        r(6, 10, 20, 1, hair.base);
        r(6, 11, 4, 1, hair.base);
        r(22, 11, 4, 1, hair.base);
        r(10, 11, 12, 1, O);
        r(7, 12, 3, 1, O);
        r(22, 12, 3, 1, O);
        r(4, 15, 2, 4, O);
        r(5, 14, 1, 4, hair.base);
        r(26, 15, 2, 4, O);
        r(26, 14, 1, 4, hair.base);
        return;
      default:
        return;
    }
  };

  const hairFront = () => {
    if (FEMININE_HAIR_STYLES.includes(config.hairStyle)) {
      feminineFront();
      return;
    }
    const hasHeadwearExceptBandana =
      config.headwear &&
      config.headwear !== "none" &&
      config.headwear !== "bandana" &&
      config.headwear !== "bow" &&
      config.headwear !== "flowerClip";

    switch (config.hairStyle) {
      case "spiky":
        if (!hasHeadwearExceptBandana) {
          r(8, 2, 3, 3, O);
          r(9, 3, 1, 2, hair.base);
          r(13, 1, 4, 4, O);
          r(14, 2, 2, 3, hair.base);
          r(14, 2, 1, 2, hair.highlight);
          r(19, 2, 4, 3, O);
          r(20, 3, 2, 2, hair.base);
          r(24, 4, 3, 3, O);
          r(24, 5, 2, 2, hair.base);
        }
        r(5, 5, 22, 6, O);
        r(6, 5, 20, 6, hair.base);
        r(8, 6, 15, 2, hair.highlight);
        r(6, 9, 3, 4, O);
        r(7, 9, 2, 3, hair.base);
        r(7, 12, 1, 1, O);
        r(13, 8, 5, 3, O);
        r(14, 8, 3, 2, hair.base);
        r(23, 9, 3, 4, O);
        r(23, 9, 2, 3, hair.base);
        r(24, 12, 1, 1, O);
        return;
      case "messy":
        if (!hasHat) {
          r(7, 3, 3, 3, O);
          r(8, 4, 1, 2, hair.base);
          r(11, 2, 4, 4, O);
          r(12, 3, 2, 3, hair.base);
          r(17, 2, 4, 4, O);
          r(18, 3, 2, 3, hair.base);
          r(22, 3, 4, 3, O);
          r(23, 4, 2, 2, hair.base);
        }
        r(5, 5, 22, 7, O);
        r(6, 6, 20, 6, hair.base);
        r(6, 9, 4, 4, O);
        r(7, 9, 2, 3, hair.base);
        r(12, 8, 7, 3, O);
        r(13, 8, 5, 2, hair.base);
        r(22, 9, 4, 4, O);
        r(23, 9, 2, 3, hair.base);
        return;
      case "sidePart":
        if (!hasHat) r(8, 3, 16, 4, O);
        r(6, 5, 20, 6, O);
        r(9, 4, 14, 4, hair.base);
        r(7, 5, 18, 6, hair.base);
        r(9, 5, 12, 2, hair.highlight);
        r(6, 9, 4, 5, O);
        r(7, 9, 2, 4, hair.base);
        r(10, 8, 10, 3, O);
        r(10, 8, 9, 2, hair.base);
        r(23, 9, 3, 3, O);
        r(23, 9, 2, 2, hair.base);
        return;
      case "curly":
        if (!hasHat) {
          r(7, 2, 5, 4, O);
          r(8, 3, 3, 3, hair.base);
          r(13, 2, 5, 4, O);
          r(14, 3, 3, 3, hair.base);
          r(19, 2, 5, 4, O);
          r(20, 3, 3, 3, hair.base);
        }
        r(5, 5, 22, 7, O);
        r(6, 6, 20, 6, hair.base);
        r(4, 8, 4, 5, O);
        r(5, 9, 2, 4, hair.base);
        r(24, 8, 4, 5, O);
        r(25, 9, 2, 4, hair.base);
        r(9, 9, 14, 2, O);
        r(10, 9, 12, 1, hair.base);
        return;
      case "buzz":
        r(7, 5, 18, 5, O);
        r(6, 7, 20, 4, O);
        r(8, 6, 16, 4, hair.base);
        r(7, 7, 18, 3, hair.base);
        r(8, 8, 16, 1, hair.highlight, 0.6);
        r(6, 9, 2, 4, O);
        r(7, 9, 1, 3, hair.base);
        r(24, 9, 2, 4, O);
        r(24, 9, 1, 3, hair.base);
        return;
      case "trainer":
      default:
        if (!hasHat) {
          r(9, 3, 2, 2, O);
          r(15, 3, 3, 2, O);
          r(23, 4, 2, 2, O);
        }
        r(6, 5, 20, 7, O);
        r(5, 7, 22, 6, O);
        r(7, 5, 18, 6, hair.base);
        r(6, 7, 20, 5, hair.base);
        r(8, 6, 15, 2, hair.highlight);
        r(5, 8, 3, 9, O);
        r(6, 8, 2, 8, hair.base);
        r(24, 8, 3, 9, O);
        r(24, 8, 2, 8, hair.base);
        r(6, 9, 3, 4, O);
        r(7, 9, 2, 3, hair.base);
        r(10, 8, 4, 3, O);
        r(11, 8, 3, 2, hair.base);
        r(16, 8, 4, 3, O);
        r(17, 8, 3, 2, hair.base);
        r(23, 9, 3, 4, O);
        r(23, 9, 2, 3, hair.base);
        return;
    }
  };

  const headwear = () => {
    switch (config.headwear) {
      case "trainerCap":
        r(5, 3, 22, 7, O);
        r(6, 4, 20, 6, hw.base);
        r(11, 4, 10, 5, hw.accent);
        r(14, 5, 4, 3, hw.base);
        r(4, 9, 24, 3, O);
        r(5, 9, 22, 2, hw.shadow);
        return;
      case "beanie":
        r(5, 2, 22, 8, O);
        r(6, 3, 20, 7, hw.base);
        r(9, 3, 14, 2, hw.accent);
        r(4, 8, 24, 4, O);
        r(5, 9, 22, 2, hw.shadow);
        r(14, 1, 4, 3, O);
        r(15, 1, 2, 2, hw.accent);
        return;
      case "headphones":
        r(6, 2, 20, 4, O);
        r(7, 3, 18, 2, hw.accent);
        r(2, 11, 5, 11, O);
        r(3, 12, 3, 9, hw.base);
        r(3, 15, 3, 3, hw.accent);
        r(25, 11, 5, 11, O);
        r(26, 12, 3, 9, hw.base);
        r(26, 15, 3, 3, hw.accent);
        return;
      case "bandana":
        r(5, 7, 22, 4, O);
        r(6, 8, 20, 3, hw.base);
        r(10, 8, 12, 1, hw.accent);
        r(2, 8, 4, 7, O);
        r(3, 9, 2, 5, hw.shadow);
        return;
      case "bow":
        r(18, 1, 4, 7, O);
        r(26, 1, 4, 7, O);
        r(21, 2, 6, 5, O);
        r(19, 2, 2, 5, hw.base);
        r(21, 3, 2, 3, hw.base);
        r(25, 3, 2, 3, hw.base);
        r(27, 2, 2, 5, hw.base);
        r(19, 5, 2, 1, hw.shadow);
        r(27, 5, 2, 1, hw.shadow);
        r(19, 2, 1, 2, hw.accent, 0.7);
        r(27, 2, 1, 1, hw.accent, 0.7);
        r(23, 3, 2, 3, hw.shadow);
        r(23, 3, 1, 1, hw.base);
        return;
      case "flowerClip":
        r(5, 4, 3, 1, O);
        r(4, 5, 5, 1, O);
        r(3, 6, 7, 3, O);
        r(4, 9, 5, 1, O);
        r(5, 10, 3, 1, O);
        r(5, 5, 3, 5, hw.base);
        r(4, 6, 5, 3, hw.base);
        r(6, 5, 1, 1, hw.shadow);
        r(6, 9, 1, 1, hw.shadow);
        r(4, 7, 1, 1, hw.shadow);
        r(8, 7, 1, 1, hw.shadow);
        r(5, 5, 1, 1, hw.accent, 0.7);
        r(6, 7, 1, 1, "#facc15");
        return;
      case "none":
      default:
        return;
    }
  };

  const glasses = () => {
    switch (config.glasses) {
      case "pixelShades":
        r(6, 13, 20, 5, O);
        r(7, 14, 18, 3, glassesColor.lens);
        r(8, 14, 2, 1, glassesColor.glint);
        r(10, 15, 2, 1, glassesColor.glint);
        r(18, 14, 2, 1, glassesColor.glint);
        r(20, 15, 2, 1, glassesColor.glint);
        return;
      case "retroRound":
        r(8, 12, 6, 1, O);
        r(7, 13, 8, 5, O);
        r(8, 18, 6, 1, O);
        r(9, 13, 4, 1, "#ffffff", 0.35);
        r(8, 14, 6, 3, "#ffffff", 0.35);
        r(9, 17, 4, 1, "#ffffff", 0.35);
        r(9, 14, 1, 2, "#ffffff");
        r(18, 12, 6, 1, O);
        r(17, 13, 8, 5, O);
        r(18, 18, 6, 1, O);
        r(19, 13, 4, 1, "#ffffff", 0.35);
        r(18, 14, 6, 3, "#ffffff", 0.35);
        r(19, 17, 4, 1, "#ffffff", 0.35);
        r(19, 14, 1, 2, "#ffffff");
        r(14, 14, 4, 2, O);
        return;
      case "vrVisor":
        r(5, 13, 22, 5, O);
        r(6, 14, 20, 3, "#0f172a");
        r(7, 14, 18, 2, "#38bdf8");
        r(8, 14, 3, 1, "#e0f2fe");
        return;
      case "none":
      default:
        return;
    }
  };

  const aura = () => {
    if (config.aura !== "sparkles") return;
    group("#ffffff", 0.9, [
      [3, 6, 1, 2],
      [2, 7, 3, 1],
      [28, 5, 1, 2],
      [27, 6, 3, 1],
      [4, 24, 1, 2],
      [3, 25, 3, 1],
      [27, 23, 1, 2],
      [26, 24, 3, 1],
    ]);
  };

  background();
  hairBack();
  neckAndShirt();
  headAndSkin();
  brows();
  leftEye();
  rightEye();
  mouth();
  hairFront();
  facialHair();
  headwear();
  accessory();
  glasses();
  aura();

  return shapes;
}

export function avatarShapesToMarkup(shapes: AvatarShape[]): string {
  return shapes
    .map((s) =>
      "rects" in s
        ? `<g fill="${s.fill}" opacity="${s.opacity}">${s.rects
            .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`)
            .join("")}</g>`
        : "points" in s
        ? `<polygon points="${s.points}" fill="${s.fill}"/>`
        : `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="${s.fill}"${
            s.opacity === undefined ? "" : ` opacity="${s.opacity}"`
          }/>`,
    )
    .join("");
}

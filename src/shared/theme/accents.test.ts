import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ACCENTS, ACCENT_IDS } from "./accents";

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
}

function luminance([r, g, b]: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrast(a: Rgb, b: Rgb): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function mix(a: Rgb, b: Rgb, weightA: number): Rgb {
  return a.map((v, i) => v * weightA + b[i] * (1 - weightA)) as Rgb;
}

const css = readFileSync(resolve(__dirname, "../../index.css"), "utf8");

function themeVar(theme: "light" | "dark", name: string): Rgb {
  const selector = theme === "light" ? /(?:^|\n):root\s*{([^}]*)}/g : /\n\.dark\s*{([^}]*)}/g;
  const pattern = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`);
  const value = [...css.matchAll(selector)].map((block) => block[1].match(pattern)?.[1]).find(Boolean);
  if (!value) throw new Error(`missing --${name} for ${theme}`);
  return parseHex(value);
}

function dangerContrast(theme: "light" | "dark"): Rgb {
  try {
    return themeVar(theme, "ui-danger-contrast");
  } catch {
    return themeVar("light", "ui-danger-contrast");
  }
}

const BLACK: Rgb = [0, 0, 0];
const WHITE: Rgb = [255, 255, 255];
const MIN = 4.5;

describe.each(["light", "dark"] as const)("%s theme contrast", (theme) => {
  const base = themeVar(theme, "ui-base");
  const surface = themeVar(theme, "ui-surface");

  it.each(ACCENT_IDS)("%s text on accent fill and hover", (id) => {
    const { value, contrast: text } = ACCENTS[id][theme];
    const fill = parseHex(value);
    const hover = mix(fill, theme === "light" ? BLACK : WHITE, 0.85);
    expect(contrast(parseHex(text), fill)).toBeGreaterThanOrEqual(MIN);
    expect(contrast(parseHex(text), hover)).toBeGreaterThanOrEqual(MIN);
  });

  it.each(ACCENT_IDS)("%s accent as text on base and surface", (id) => {
    const fill = parseHex(ACCENTS[id][theme].value);
    expect(contrast(fill, base)).toBeGreaterThanOrEqual(MIN);
    expect(contrast(fill, surface)).toBeGreaterThanOrEqual(MIN);
  });

  it("danger button text on danger fill", () => {
    expect(contrast(dangerContrast(theme), themeVar(theme, "ui-danger"))).toBeGreaterThanOrEqual(MIN);
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import {
  RAPID_RELOAD_COOLDOWN_MS,
  RAPID_RELOAD_WINDOW_MS,
  noteNavigation,
} from "@/core/cache/rapidRefresh";

let storage: Storage;

beforeEach(() => {
  sessionStorage.clear();
  storage = sessionStorage;
});

describe("noteNavigation", () => {
  it("does not clear after two reloads", () => {
    expect(noteNavigation("reload", 1_000, storage)).toBe(false);
    expect(noteNavigation("reload", 2_000, storage)).toBe(false);
  });

  it("clears once on the third reload inside the window", () => {
    expect(noteNavigation("reload", 1_000, storage)).toBe(false);
    expect(noteNavigation("reload", 2_000, storage)).toBe(false);
    expect(noteNavigation("reload", 3_000, storage)).toBe(true);
    expect(noteNavigation("reload", 4_000, storage)).toBe(false);
  });

  it("ignores reloads spread beyond the window", () => {
    const gap = RAPID_RELOAD_WINDOW_MS / 2 + 1;
    expect(noteNavigation("reload", 0, storage)).toBe(false);
    expect(noteNavigation("reload", gap, storage)).toBe(false);
    expect(noteNavigation("reload", gap * 2, storage)).toBe(false);
  });

  it("respects the cooldown after a forced clear", () => {
    noteNavigation("reload", 0, storage);
    noteNavigation("reload", 100, storage);
    expect(noteNavigation("reload", 200, storage)).toBe(true);
    let now = 300;
    for (let i = 0; i < 6; i++) {
      expect(noteNavigation("reload", now, storage)).toBe(false);
      now += 100;
    }
    now = 200 + RAPID_RELOAD_COOLDOWN_MS;
    noteNavigation("reload", now, storage);
    noteNavigation("reload", now + 100, storage);
    expect(noteNavigation("reload", now + 200, storage)).toBe(true);
  });

  it("does not count normal navigations", () => {
    expect(noteNavigation("navigate", 0, storage)).toBe(false);
    expect(noteNavigation("reload", 100, storage)).toBe(false);
    expect(noteNavigation("back_forward", 200, storage)).toBe(false);
    expect(noteNavigation("navigate", 300, storage)).toBe(false);
    expect(noteNavigation("reload", 400, storage)).toBe(false);
  });

  it("survives a corrupt log", () => {
    storage.setItem("upfler-reloads", "{oops");
    expect(noteNavigation("reload", 0, storage)).toBe(false);
  });
});

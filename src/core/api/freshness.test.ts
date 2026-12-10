import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFreshness } from "@/core/api/freshness";

let monotonic = 0;

beforeEach(() => {
  monotonic = 1_000;
  vi.spyOn(performance, "now").mockImplementation(() => monotonic);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createFreshness", () => {
  it("joins an in-flight load instead of starting another", async () => {
    const freshness = createFreshness(60_000);
    let resolve!: () => void;
    const load = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const first = freshness.ensure(load);
    const second = freshness.ensure(load);
    expect(second).toBe(first);
    resolve();
    await first;
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("skips while fresh and reloads once the max age passes", async () => {
    const freshness = createFreshness(60_000);
    const load = vi.fn(async () => freshness.markFresh());
    await freshness.ensure(load);
    monotonic += 59_000;
    await freshness.ensure(load);
    expect(load).toHaveBeenCalledTimes(1);
    monotonic += 2_000;
    await freshness.ensure(load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("ignores wall-clock jumps", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const freshness = createFreshness(60_000);
    const load = vi.fn(async () => freshness.markFresh());
    await freshness.ensure(load);
    vi.setSystemTime(Date.now() - 3_600_000);
    await freshness.ensure(load);
    expect(load).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("retries after a failed load that never marked fresh", async () => {
    const freshness = createFreshness(60_000);
    const load = vi.fn(async () => undefined);
    await freshness.ensure(load);
    await freshness.ensure(load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("tracks freshness per key and resets on invalidate", async () => {
    const freshness = createFreshness(60_000);
    const load = vi.fn(async (key: string) => freshness.markFresh(key));
    await freshness.ensure(() => load("all"), "all");
    await freshness.ensure(() => load("following"), "following");
    expect(load).toHaveBeenCalledTimes(2);
    freshness.invalidate();
    await freshness.ensure(() => load("following"), "following");
    expect(load).toHaveBeenCalledTimes(3);
  });
});

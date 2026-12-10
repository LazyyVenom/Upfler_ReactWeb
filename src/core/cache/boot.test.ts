import { beforeEach, describe, expect, it, vi } from "vitest";

const applyUpdate = vi.fn(() => Promise.resolve());

vi.mock("@/lib/analytics", () => ({ track: vi.fn(), resetAnalytics: vi.fn() }));
vi.mock("@/core/sw/serviceWorker", () => ({
  applyUpdate: () => applyUpdate(),
  clearServiceWorkerCaches: vi.fn(() => Promise.resolve()),
  registerServiceWorker: vi.fn(() => Promise.resolve()),
}));

import { reloadAfterFailure } from "@/core/cache/boot";
import { writeCached } from "@/core/cache/dataCache";
import { defaultFailureActions } from "@/shared/components/Failure/defaultFailureActions";

const dataKeys = () => Object.keys(localStorage).filter((key) => key.startsWith("upfler-data:"));

beforeEach(() => {
  localStorage.clear();
  applyUpdate.mockClear();
  localStorage.setItem("access_token", `h.${btoa(JSON.stringify({ sub: "user-a" }))}.s`);
  writeCached("habits", [1]);
});

describe("reload after a failure", () => {
  it("wipes persisted data before updating and reloading", () => {
    reloadAfterFailure();
    expect(dataKeys()).toEqual([]);
    expect(applyUpdate).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("access_token")).not.toBeNull();
  });

  it("is what the crash and update screens use", () => {
    for (const kind of ["crash", "update"] as const) {
      writeCached("habits", [1]);
      const reload = defaultFailureActions(kind, true).find((action) => action.label === "Reload");
      reload?.onClick?.();
      expect(dataKeys()).toEqual([]);
    }
    expect(applyUpdate).toHaveBeenCalledTimes(2);
  });
});

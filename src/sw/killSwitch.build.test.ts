// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { build } from "vite";
import { KILL_WORKER } from "../../plugins/serviceWorker";

const root = path.resolve(__dirname, "../..");
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "upfler-kill-"));

afterAll(() => {
  fs.rmSync(outDir, { recursive: true, force: true });
});

describe("kill switch build", () => {
  it("ships a self-removing worker and never registers one", async () => {
    const previous = process.env.VITE_SW_KILL;
    process.env.VITE_SW_KILL = "1";
    try {
      await build({ root, logLevel: "silent", build: { outDir, emptyOutDir: true } });
    } finally {
      if (previous === undefined) delete process.env.VITE_SW_KILL;
      else process.env.VITE_SW_KILL = previous;
    }
    const worker = fs.readFileSync(path.join(outDir, "sw.js"), "utf8");
    expect(worker).toBe(KILL_WORKER);
    expect(worker).toContain("unregister()");
    expect(worker).toContain("upfler-precache-");
    expect(worker).not.toContain('"fetch"');
    const scripts = fs.readdirSync(path.join(outDir, "assets")).filter((name) => name.endsWith(".js"));
    expect(scripts.length).toBeGreaterThan(0);
    for (const name of scripts) {
      expect(fs.readFileSync(path.join(outDir, "assets", name), "utf8")).not.toContain("/sw.js");
    }
  }, 120_000);
});

import fs from "node:fs";
import path from "node:path";
import { build, type Plugin } from "vite";

const SHELL_FILE = "shell.html";
const PUBLIC_FILE = /\.(png|svg|ico|webmanifest)$/;
const MAX_PUBLIC_BYTES = 64 * 1024;
const MAX_EAGER_ASSET_BYTES = 300 * 1024;
export const KILL_WORKER = `self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith("upfler-precache-")).map((name) => caches.delete(name))))
      .then(() => self.registration.unregister()),
  );
});
`;

const ENTRY_SCRIPT = /<script type="module"[^>]*\ssrc="(\/assets\/[^"]+\.js)"/;

function listFiles(dir: string): string[] {
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => fs.statSync(path.join(dir, name)).isFile()) : [];
}

export function precacheList(outDir: string, shell: string): string[] {
  const assetsDir = path.join(outDir, "assets");
  const assets = listFiles(assetsDir)
    .filter((name) => !name.endsWith(".map"))
    .filter(
      (name) =>
        shell.includes(`/assets/${name}`) ||
        (!name.endsWith(".woff2") && fs.statSync(path.join(assetsDir, name)).size <= MAX_EAGER_ASSET_BYTES),
    )
    .map((name) => `/assets/${name}`);
  const publicFiles = listFiles(outDir)
    .filter((name) => PUBLIC_FILE.test(name) && fs.statSync(path.join(outDir, name)).size <= MAX_PUBLIC_BYTES)
    .map((name) => `/${name}`);
  return [`/${SHELL_FILE}`, ...publicFiles, ...assets].sort();
}

export function serviceWorker(buildId: string): Plugin {
  let root = "";
  let outDir = "";
  let kill = false;
  return {
    name: "upfler-service-worker",
    apply: "build",
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
      kill = config.env.VITE_SW_KILL === "1";
    },
    closeBundle: {
      order: "post",
      sequential: true,
      async handler() {
        if (kill) {
          fs.writeFileSync(path.join(outDir, "sw.js"), KILL_WORKER);
          return;
        }
        const shellFile = path.join(outDir, SHELL_FILE);
        if (!fs.existsSync(shellFile)) return;
        const shell = fs.readFileSync(shellFile, "utf8");
        const entry = ENTRY_SCRIPT.exec(shell)?.[1];
        if (!entry) throw new Error("service worker: entry script not found in shell.html");
        const result = await build({
          configFile: false,
          root,
          logLevel: "warn",
          publicDir: false,
          define: {
            __SW_BUILD_ID__: JSON.stringify(buildId),
            __SW_ENTRY__: JSON.stringify(entry),
            __SW_PRECACHE__: JSON.stringify(precacheList(outDir, shell)),
          },
          build: {
            write: false,
            emptyOutDir: false,
            minify: true,
            target: "es2020",
            lib: {
              entry: path.resolve(root, "src/sw/sw.ts"),
              formats: ["iife"],
              name: "upflerServiceWorker",
              fileName: () => "sw.js",
            },
          },
        });
        const outputs = Array.isArray(result) ? result : [result];
        const chunk = outputs
          .flatMap((output) => ("output" in output ? output.output : []))
          .find((item) => item.type === "chunk");
        if (!chunk || chunk.type !== "chunk") throw new Error("service worker: build produced no output");
        fs.writeFileSync(path.join(outDir, "sw.js"), chunk.code);
      },
    },
  };
}

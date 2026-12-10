import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { upflerSeo } from "./seo/vitePlugin";
import { serviceWorker } from "./plugins/serviceWorker";
import { splitIcons } from "./plugins/splitIcons";
import { routePreload } from "./plugins/routePreload";
import { chunkGroups } from "./plugins/chunkGroups";
import { readFileSync } from "fs";

const pkg = JSON.parse(readFileSync(path.resolve(__dirname, "package.json"), "utf8")) as {
  version: string;
};

const buildId = `${pkg.version}-${Date.now().toString(36)}`;

function buildVersionFile(): Plugin {
  return {
    name: "upfler-build-version",
    apply: "build",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify({ buildId }),
      });
    },
  };
}

export default defineConfig({
  plugins: [splitIcons(), routePreload(), react(), tailwindcss(), upflerSeo(), buildVersionFile(), serviceWorker(buildId)],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_ID__: JSON.stringify(buildId),
  },
  build: {
    rollupOptions: {
      treeshake: {
        moduleSideEffects: (id) => !/[\\/]src[\\/].+[\\/]index\.tsx?$/.test(id),
      },
      output: {
        experimentalMinChunkSize: 4_000,
        manualChunks: chunkGroups(__dirname),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});

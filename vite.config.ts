import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { upflerSeo } from "./seo/vitePlugin";
import { serviceWorker } from "./plugins/serviceWorker";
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

const VENDOR_REACT = /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|cookie|set-cookie-parser)[\\/]/;

function vendorChunks(id: string) {
  if (VENDOR_REACT.test(id)) return "vendor-react";
  return undefined;
}

export default defineConfig({
  plugins: [react(), tailwindcss(), upflerSeo(), buildVersionFile(), serviceWorker(buildId)],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_ID__: JSON.stringify(buildId),
  },
  build: {
    rollupOptions: {
      output: {
        experimentalMinChunkSize: 4_000,
        manualChunks: vendorChunks,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});

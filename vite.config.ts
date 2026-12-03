import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { upflerSeo } from "./seo/vitePlugin";

export default defineConfig({
  plugins: [react(), tailwindcss(), upflerSeo()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});

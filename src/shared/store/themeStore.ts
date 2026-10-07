import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { useAccentStore } from "./accentStore";

type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  applyThemeLocal: (theme: Theme) => void;
}

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
    return "dark";
  } catch {
    return "dark";
  }
}

function applyTheme(theme: Theme) {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

  // Dynamically update favicon based on theme
  const faviconSvg = document.getElementById(
    "favicon-svg",
  ) as HTMLLinkElement | null;
  if (faviconSvg) {
    faviconSvg.href =
      theme === "dark" ? "/upfler-icon-light.svg" : "/upfler-icon.svg";
  }

  // Dynamically update theme-color meta for browser chrome and overscroll areas
  const themeMeta = document.getElementById(
    "theme-color-meta",
  ) as HTMLMetaElement | null;
  if (themeMeta) {
    themeMeta.content = theme === "dark" ? "#09090b" : "#f4f4f5";
  }
}

const initialTheme = getInitialTheme();

/** Called once from main.tsx, before render, so the favicon and browser chrome
 *  match the stored theme regardless of which route loads first. */
export function initTheme() {
  applyTheme(initialTheme);
}

function syncTheme(theme: Theme) {
  if (!localStorage.getItem("access_token")) return;
  api.patch(endpoints.me, { theme }).catch(() => undefined);
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initialTheme,

  applyThemeLocal: (theme) => {
    try {
      localStorage.setItem("theme", theme);
    } catch {
      void 0;
    }
    applyTheme(theme);
    useAccentStore.getState().reapplyAccent(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next: Theme = get().theme === "light" ? "dark" : "light";
    get().applyThemeLocal(next);
    syncTheme(next);
  },

  setTheme: (theme) => {
    get().applyThemeLocal(theme);
    syncTheme(theme);
  },
}));

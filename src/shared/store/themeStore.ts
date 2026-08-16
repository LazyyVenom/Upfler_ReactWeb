import { create } from "zustand";
import { useAccentStore } from "./accentStore";

type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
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

export const useThemeStore = create<ThemeState>((set) => ({
  theme: initialTheme,

  toggleTheme: () =>
    set((state) => {
      const next: Theme = state.theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      applyTheme(next);
      useAccentStore.getState().reapplyAccent(next);
      return { theme: next };
    }),

  setTheme: (theme) => {
    localStorage.setItem("theme", theme);
    applyTheme(theme);
    useAccentStore.getState().reapplyAccent(theme);
    set({ theme });
  },
}));

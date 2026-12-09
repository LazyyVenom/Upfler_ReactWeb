import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { useAccentStore } from "./accentStore";
import { useToastStore } from "./toastStore";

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
    return "light";
  } catch {
    return "light";
  }
}

function applyTheme(theme: Theme) {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

  const faviconSvg = document.getElementById(
    "favicon-svg",
  ) as HTMLLinkElement | null;
  if (faviconSvg) {
    faviconSvg.href =
      theme === "dark" ? "/upfler-icon-light.svg" : "/upfler-icon.svg";
  }

  const themeMeta = document.getElementById(
    "theme-color-meta",
  ) as HTMLMetaElement | null;
  const base = getComputedStyle(document.documentElement)
    .getPropertyValue("--ui-base")
    .trim();
  if (themeMeta && base) {
    themeMeta.content = base;
  }
}

const initialTheme = getInitialTheme();

export function initTheme() {
  applyTheme(initialTheme);
}

export const useThemeStore = create<ThemeState>((set, get) => {
  const syncTheme = (theme: Theme, previous: Theme) => {
    if (!localStorage.getItem("access_token")) return;
    api.patch(endpoints.me, { theme }).catch(() => {
      if (get().theme !== theme) return;
      get().applyThemeLocal(previous);
      useToastStore.getState().push({ text: "Could not save theme" });
    });
  };

  return {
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
      const previous = get().theme;
      const next: Theme = previous === "light" ? "dark" : "light";
      get().applyThemeLocal(next);
      syncTheme(next, previous);
    },

    setTheme: (theme) => {
      const previous = get().theme;
      get().applyThemeLocal(theme);
      syncTheme(theme, previous);
    },
  };
});

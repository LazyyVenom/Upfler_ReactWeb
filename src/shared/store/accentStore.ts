import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { useToastStore } from "@/shared/store/toastStore";
import {
  ACCENTS,
  DEFAULT_ACCENT,
  isAccentId,
  type AccentId,
} from "@/shared/theme/accents";

const STORAGE_KEY = "accent";

interface AccentState {
  accent: AccentId;
  setAccent: (accent: AccentId) => Promise<void>;
  hydrateAccent: (accent: string | null | undefined) => void;
  reapplyAccent: (themeMode?: "light" | "dark") => void;
  resetAccent: () => void;
}

function readStoredAccent(): AccentId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isAccentId(stored) ? stored : DEFAULT_ACCENT;
  } catch {
    return DEFAULT_ACCENT;
  }
}

function writeStoredAccent(accent: AccentId | null) {
  try {
    if (accent) localStorage.setItem(STORAGE_KEY, accent);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}

function getCurrentTheme(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyAccent(accent: AccentId, themeMode?: "light" | "dark") {
  const mode = themeMode ?? getCurrentTheme();
  const { value, contrast } = ACCENTS[accent][mode];
  const root = document.documentElement;
  root.style.setProperty("--ui-accent", value);
  root.style.setProperty("--ui-accent-contrast", contrast);
}

const initialAccent = readStoredAccent();

export function initAccent() {
  applyAccent(initialAccent);
}

export const useAccentStore = create<AccentState>((set, get) => ({
  accent: initialAccent,

  setAccent: async (accent) => {
    const previous = get().accent;
    if (accent === previous) return;
    applyAccent(accent);
    set({ accent });
    writeStoredAccent(accent);
    try {
      await api.patch(endpoints.me, { accent_color: accent });
    } catch {
      if (get().accent !== accent) return;
      applyAccent(previous);
      set({ accent: previous });
      writeStoredAccent(previous);
      useToastStore.getState().push({ text: "Could not save accent color" });
    }
  },

  hydrateAccent: (accent) => {
    if (!isAccentId(accent) || accent === get().accent) return;
    applyAccent(accent);
    set({ accent });
    writeStoredAccent(accent);
  },

  reapplyAccent: (themeMode) => {
    applyAccent(get().accent, themeMode);
  },

  resetAccent: () => {
    applyAccent(DEFAULT_ACCENT);
    set({ accent: DEFAULT_ACCENT });
    writeStoredAccent(null);
  },
}));

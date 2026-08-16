import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import {
  ACCENTS,
  DEFAULT_ACCENT,
  isAccentId,
  type AccentId,
} from "@/shared/theme/accents";

const STORAGE_KEY = "accent";

interface AccentState {
  accent: AccentId;
  /** User picked it here — persist locally and push to their account. */
  setAccent: (accent: AccentId) => Promise<void>;
  /** Server told us what it is — apply without echoing it back. */
  hydrateAccent: (accent: string | null | undefined) => void;
  /** Re-apply accent whenever the theme toggles between light and dark */
  reapplyAccent: (themeMode?: "light" | "dark") => void;
}

function readStoredAccent(): AccentId {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isAccentId(stored) ? stored : DEFAULT_ACCENT;
  } catch {
    return DEFAULT_ACCENT;
  }
}

function getCurrentTheme(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyAccent(accent: AccentId, themeMode?: "light" | "dark") {
  const mode = themeMode ?? getCurrentTheme();
  const { value, contrast } = ACCENTS[accent][mode];
  const root = document.documentElement;
  root.style.setProperty("--ui-accent", value);
  root.style.setProperty("--ui-accent-contrast", contrast);
}

const initialAccent = readStoredAccent();

/** Called once from main.tsx, before render, so the accent paints without a flash. */
export function initAccent() {
  applyAccent(initialAccent);
}

export const useAccentStore = create<AccentState>((set, get) => ({
  accent: initialAccent,

  setAccent: async (accent) => {
    if (accent === get().accent) return;
    applyAccent(accent);
    set({ accent });
    try {
      localStorage.setItem(STORAGE_KEY, accent);
    } catch {
      // private mode — the accent still applies for this session
    }
    try {
      await api.patch(endpoints.me, { accent_color: accent });
    } catch {
      // the choice is already applied and stored locally; a failed sync
      // must not revert what the user just picked
    }
  },

  hydrateAccent: (accent) => {
    if (!isAccentId(accent) || accent === get().accent) return;
    applyAccent(accent);
    set({ accent });
    try {
      localStorage.setItem(STORAGE_KEY, accent);
    } catch {
      // ignore
    }
  },

  reapplyAccent: (themeMode) => {
    applyAccent(get().accent, themeMode);
  },
}));

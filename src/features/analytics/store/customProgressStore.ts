import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import {
  getEntries,
  getTrackers,
  patchTracker,
  postEntry,
  postTracker,
  putValue,
  removeEntry,
  removeTracker,
} from "@/features/analytics/services/trackersApi";
import type {
  EntryResponse,
  TrackerResponse,
  TrackerUpdate,
} from "@/features/analytics/types/trackers";

export type ColorThemeKey = "emerald" | "amber" | "rose" | "indigo" | "cyan";

export interface CustomProgressLog {
  id: string;
  amount: number;
  note?: string;
  timestamp: string;
}

export interface CustomProgressItem {
  id: string;
  title: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  unitPosition: "prefix" | "suffix";
  step: number;
  colorTheme: ColorThemeKey;
  createdAt: string;
}

export interface ColorThemeDefinition {
  name: string;
  barColor: string;
  dotColor: string;
  textColor: string;
  bgTint: string;
  badgeBg: string;
  accentBorder: string;
  hex: string;
}

export const COLOR_THEMES: Record<ColorThemeKey, ColorThemeDefinition> = {
  emerald: {
    name: "Emerald",
    barColor: "bg-[#2eb87b]",
    dotColor: "bg-[#2eb87b]",
    textColor: "text-[#1f945f] dark:text-[#42cf89]",
    bgTint: "bg-[#2eb87b]/12",
    badgeBg: "bg-[#2eb87b]/10 text-[#1f945f] dark:text-[#42cf89] border border-[#2eb87b]/25",
    accentBorder: "border-[#2eb87b]/40",
    hex: "#2eb87b",
  },
  amber: {
    name: "Amber",
    barColor: "bg-[#e0962d]",
    dotColor: "bg-[#e0962d]",
    textColor: "text-[#b86f0d] dark:text-[#f3b255]",
    bgTint: "bg-[#e0962d]/12",
    badgeBg: "bg-[#e0962d]/10 text-[#b86f0d] dark:text-[#f3b255] border border-[#e0962d]/25",
    accentBorder: "border-[#e0962d]/40",
    hex: "#e0962d",
  },
  rose: {
    name: "Rose",
    barColor: "bg-[#de486c]",
    dotColor: "bg-[#de486c]",
    textColor: "text-[#b8274a] dark:text-[#ed6f8d]",
    bgTint: "bg-[#de486c]/12",
    badgeBg: "bg-[#de486c]/10 text-[#b8274a] dark:text-[#ed6f8d] border border-[#de486c]/25",
    accentBorder: "border-[#de486c]/40",
    hex: "#de486c",
  },
  indigo: {
    name: "Indigo",
    barColor: "bg-[#6674de]",
    dotColor: "bg-[#6674de]",
    textColor: "text-[#4a57c4] dark:text-[#8a96ed]",
    bgTint: "bg-[#6674de]/12",
    badgeBg: "bg-[#6674de]/10 text-[#4a57c4] dark:text-[#8a96ed] border border-[#6674de]/25",
    accentBorder: "border-[#6674de]/40",
    hex: "#6674de",
  },
  cyan: {
    name: "Cyan",
    barColor: "bg-[#26aac7]",
    dotColor: "bg-[#26aac7]",
    textColor: "text-[#147e96] dark:text-[#48c4e0]",
    bgTint: "bg-[#26aac7]/12",
    badgeBg: "bg-[#26aac7]/10 text-[#147e96] dark:text-[#48c4e0] border border-[#26aac7]/25",
    accentBorder: "border-[#26aac7]/40",
    hex: "#26aac7",
  },
};

const THEME_KEYS = Object.keys(COLOR_THEMES) as ColorThemeKey[];

function isColorThemeKey(value: string | null): value is ColorThemeKey {
  return value !== null && (THEME_KEYS as string[]).includes(value);
}

function toItem(t: TrackerResponse): CustomProgressItem {
  return {
    id: t.id,
    title: t.title,
    currentValue: t.current_value,
    targetValue: t.target_value,
    unit: t.unit_label ?? "",
    unitPosition: t.unit_position,
    step: t.step,
    colorTheme: isColorThemeKey(t.color_theme) ? t.color_theme : "indigo",
    createdAt: t.created_at,
  };
}

function toLog(e: EntryResponse): CustomProgressLog {
  return {
    id: e.id,
    amount: e.amount,
    note: e.note ?? undefined,
    timestamp: e.created_at,
  };
}

function toUpdate(
  partial: Partial<Omit<CustomProgressItem, "id">>,
): TrackerUpdate {
  const body: TrackerUpdate = {};
  if (partial.title !== undefined) body.title = partial.title;
  if (partial.targetValue !== undefined) body.target_value = partial.targetValue;
  if (partial.unit !== undefined) body.unit_label = partial.unit || null;
  if (partial.unitPosition !== undefined) body.unit_position = partial.unitPosition;
  if (partial.step !== undefined) body.step = partial.step;
  if (partial.colorTheme !== undefined) body.color_theme = partial.colorTheme;
  return body;
}

interface CustomProgressState {
  items: CustomProgressItem[];
  entriesById: Record<string, CustomProgressLog[]>;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  clearProgress: () => void;
  fetchItems: () => Promise<boolean>;
  fetchEntries: (id: string) => Promise<void>;
  addItem: (item: {
    title: string;
    targetValue: number;
    currentValue?: number;
    unit?: string;
    unitPosition?: "prefix" | "suffix";
    step?: number;
    colorTheme?: ColorThemeKey;
  }) => Promise<CustomProgressItem | null>;
  addProgress: (id: string, amount: number, note?: string) => Promise<boolean>;
  setCurrentValue: (id: string, value: number, note?: string) => Promise<boolean>;
  updateItem: (
    id: string,
    partial: Partial<Omit<CustomProgressItem, "id">>,
  ) => Promise<boolean>;
  deleteItem: (id: string) => Promise<boolean>;
  deleteLog: (itemId: string, logId: string) => Promise<boolean>;
}

export const useCustomProgressStore = create<CustomProgressState>((set, get) => {
  const replaceItem = (t: TrackerResponse) =>
    set((s) => ({
      items: s.items.map((i) => (i.id === t.id ? toItem(t) : i)),
    }));

  const failed = (err: unknown, fallback: string) => {
    set({ error: getApiError(err, fallback) });
    return false;
  };

  return {
    items: [],
    entriesById: {},
    loading: false,
    error: null,

    clearError: () => set({ error: null }),

    clearProgress: () =>
      set({ items: [], entriesById: {}, loading: false, error: null }),

    fetchItems: async () => {
      set({ loading: true, error: null });
      try {
        const trackers = await getTrackers();
        set({ items: trackers.map(toItem), loading: false });
        return true;
      } catch (err) {
        set({
          loading: false,
          error: getApiError(err, "Failed to load trackers"),
        });
        return false;
      }
    },

    fetchEntries: async (id) => {
      try {
        const entries = await getEntries(id);
        set((s) => ({
          entriesById: { ...s.entriesById, [id]: entries.map(toLog) },
        }));
      } catch (err) {
        failed(err, "Failed to load history");
      }
    },

    addItem: async (data) => {
      set({ error: null });
      try {
        const created = await postTracker({
          title: data.title.trim(),
          target_value: Math.max(1, Number(data.targetValue) || 100),
          unit_label: data.unit?.trim() || null,
          unit_position: data.unitPosition ?? "suffix",
          step: Math.max(1, Number(data.step) || 1),
          color_theme: data.colorTheme ?? "emerald",
        });
        let item = toItem(created);
        set((s) => ({ items: [...s.items, item] }));
        if (data.currentValue && data.currentValue > 0) {
          try {
            const withValue = await putValue(created.id, data.currentValue);
            item = toItem(withValue);
            replaceItem(withValue);
          } catch (err) {
            useToastStore.getState().push({
              text: getApiError(err, "Tracker created, starting value not saved"),
            });
          }
        }
        return item;
      } catch (err) {
        failed(err, "Failed to create tracker");
        return null;
      }
    },

    addProgress: async (id, amount, note) => {
      if (amount === 0) return false;
      set({ error: null });
      try {
        const tracker = await postEntry(id, amount, note?.trim());
        replaceItem(tracker);
        if (get().entriesById[id]) await get().fetchEntries(id);
        return true;
      } catch (err) {
        return failed(err, "Failed to log progress");
      }
    },

    setCurrentValue: async (id, value, note) => {
      set({ error: null });
      try {
        const tracker = await putValue(id, value, note?.trim());
        replaceItem(tracker);
        if (get().entriesById[id]) await get().fetchEntries(id);
        return true;
      } catch (err) {
        return failed(err, "Failed to update value");
      }
    },

    updateItem: async (id, partial) => {
      set({ error: null });
      try {
        const patched = await patchTracker(id, toUpdate(partial));
        replaceItem(patched);
        if (
          partial.currentValue !== undefined &&
          partial.currentValue !== patched.current_value
        ) {
          const withValue = await putValue(id, partial.currentValue);
          replaceItem(withValue);
          if (get().entriesById[id]) await get().fetchEntries(id);
        }
        return true;
      } catch (err) {
        return failed(err, "Failed to update tracker");
      }
    },

    deleteItem: async (id) => {
      set({ error: null });
      try {
        await removeTracker(id);
        set((s) => {
          const rest = { ...s.entriesById };
          delete rest[id];
          return { items: s.items.filter((i) => i.id !== id), entriesById: rest };
        });
        return true;
      } catch (err) {
        return failed(err, "Failed to delete tracker");
      }
    },

    deleteLog: async (itemId, logId) => {
      set({ error: null });
      try {
        await removeEntry(itemId, logId);
        set((s) => ({
          entriesById: {
            ...s.entriesById,
            [itemId]: (s.entriesById[itemId] ?? []).filter((l) => l.id !== logId),
          },
        }));
        return await get().fetchItems();
      } catch (err) {
        return failed(err, "Failed to delete entry");
      }
    },
  };
});

export function formatProgressDisplay(item: CustomProgressItem): {
  valueDisplay: string;
  percentage: number;
  percentageDisplay: string;
} {
  const { currentValue, targetValue, unit, unitPosition } = item;
  const rawPct = targetValue > 0 ? (currentValue / targetValue) * 100 : 0;
  const percentage = Math.min(100, Math.round(rawPct * 100) / 100);

  let valueDisplay = "";

  if (unit === "₹") {
    const currStr = currentValue.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const targetStr = targetValue.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    valueDisplay = `₹${currStr} / ₹${targetStr}`;
  } else if (unit === "$") {
    const currStr = currentValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const targetStr = targetValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    valueDisplay = `$${currStr} / $${targetStr}`;
  } else if (unit.toUpperCase() === "K") {
    valueDisplay = `${currentValue.toLocaleString()} / ${targetValue.toLocaleString()} K`;
  } else if (unitPosition === "prefix" && unit) {
    valueDisplay = `${unit}${currentValue.toLocaleString()} / ${unit}${targetValue.toLocaleString()}`;
  } else if (unit) {
    valueDisplay = `${currentValue.toLocaleString()} / ${targetValue.toLocaleString()} ${unit}`;
  } else {
    valueDisplay = `${currentValue.toLocaleString()} / ${targetValue.toLocaleString()}`;
  }

  const percentageDisplay =
    percentage % 1 === 0 ? `${percentage}%` : `${percentage.toFixed(2)}%`;

  return {
    valueDisplay,
    percentage,
    percentageDisplay,
  };
}

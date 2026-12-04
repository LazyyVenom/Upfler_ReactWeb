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
import { formatAmount } from "@/shared/utils/number";
import { PublishingType } from "@/shared/types/publishing_types";
import { registerUserScopedReset } from "@/core/session/userScope";
import {
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure/failureKind";

export type ColorThemeKey = "emerald" | "amber" | "rose" | "indigo" | "cyan";

interface CustomProgressLog {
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
  publishingType: PublishingType;
  createdAt: string;
}

interface ColorThemeDefinition {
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
    barColor: "bg-ui-series-emerald",
    dotColor: "bg-ui-series-emerald",
    textColor: "text-ui-series-emerald-text",
    bgTint: "bg-ui-series-emerald/12",
    badgeBg: "bg-ui-series-emerald/10 text-ui-series-emerald-text border border-ui-series-emerald/25",
    accentBorder: "border-ui-series-emerald/40",
    hex: "var(--ui-series-emerald)",
  },
  amber: {
    name: "Amber",
    barColor: "bg-ui-series-amber",
    dotColor: "bg-ui-series-amber",
    textColor: "text-ui-series-amber-text",
    bgTint: "bg-ui-series-amber/12",
    badgeBg: "bg-ui-series-amber/10 text-ui-series-amber-text border border-ui-series-amber/25",
    accentBorder: "border-ui-series-amber/40",
    hex: "var(--ui-series-amber)",
  },
  rose: {
    name: "Rose",
    barColor: "bg-ui-series-rose",
    dotColor: "bg-ui-series-rose",
    textColor: "text-ui-series-rose-text",
    bgTint: "bg-ui-series-rose/12",
    badgeBg: "bg-ui-series-rose/10 text-ui-series-rose-text border border-ui-series-rose/25",
    accentBorder: "border-ui-series-rose/40",
    hex: "var(--ui-series-rose)",
  },
  indigo: {
    name: "Indigo",
    barColor: "bg-ui-series-indigo",
    dotColor: "bg-ui-series-indigo",
    textColor: "text-ui-series-indigo-text",
    bgTint: "bg-ui-series-indigo/12",
    badgeBg: "bg-ui-series-indigo/10 text-ui-series-indigo-text border border-ui-series-indigo/25",
    accentBorder: "border-ui-series-indigo/40",
    hex: "var(--ui-series-indigo)",
  },
  cyan: {
    name: "Cyan",
    barColor: "bg-ui-series-cyan",
    dotColor: "bg-ui-series-cyan",
    textColor: "text-ui-series-cyan-text",
    bgTint: "bg-ui-series-cyan/12",
    badgeBg: "bg-ui-series-cyan/10 text-ui-series-cyan-text border border-ui-series-cyan/25",
    accentBorder: "border-ui-series-cyan/40",
    hex: "var(--ui-series-cyan)",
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
    publishingType: t.publishing_type ?? PublishingType.PRIVATE,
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
  if (partial.publishingType !== undefined)
    body.publishing_type = partial.publishingType;
  return body;
}

interface CustomProgressState {
  items: CustomProgressItem[];
  entriesById: Record<string, CustomProgressLog[]>;
  loading: boolean;
  error: string | null;
  loadFailure: FailureKind | null;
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
    publishingType?: PublishingType;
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

const POSITIVE_MIN = 0.01;

let epoch = 0;
let fetchSeq = 0;
const writeSeq = new Map<string, number>();

function nextWrite(id: string): number {
  const seq = (writeSeq.get(id) ?? 0) + 1;
  writeSeq.set(id, seq);
  return seq;
}

function positive(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.max(POSITIVE_MIN, n) : fallback;
}

export const useCustomProgressStore = create<CustomProgressState>((set, get) => {
  const replaceItem = (t: TrackerResponse) =>
    set((s) => ({
      items: s.items.map((i) => (i.id === t.id ? toItem(t) : i)),
    }));

  const failed = (err: unknown, fallback: string, startEpoch: number) => {
    if (startEpoch === epoch) set({ error: getApiError(err, fallback) });
    return false;
  };

  return {
    items: [],
    entriesById: {},
    loading: false,
    error: null,
    loadFailure: null,

    clearError: () => set({ error: null }),

    fetchItems: async () => {
      const startEpoch = epoch;
      const seq = ++fetchSeq;
      set({ loading: true, error: null, loadFailure: null });
      try {
        const trackers = await getTrackers();
        if (startEpoch !== epoch) return false;
        if (seq !== fetchSeq) return true;
        set({ items: trackers.map(toItem), loading: false });
        return true;
      } catch (err) {
        if (startEpoch !== epoch || seq !== fetchSeq) return false;
        set({
          loading: false,
          error: getApiError(err, "Failed to load trackers"),
          loadFailure: failureKindFromError(err),
        });
        return false;
      }
    },

    fetchEntries: async (id) => {
      const startEpoch = epoch;
      try {
        const entries = await getEntries(id);
        if (startEpoch !== epoch) return;
        set((s) => ({
          entriesById: { ...s.entriesById, [id]: entries.map(toLog) },
        }));
      } catch (err) {
        if (startEpoch !== epoch) return;
        set((s) => ({
          entriesById: { ...s.entriesById, [id]: s.entriesById[id] ?? [] },
        }));
        failed(err, "Failed to load history", startEpoch);
      }
    },

    addItem: async (data) => {
      const startEpoch = epoch;
      set({ error: null });
      try {
        const created = await postTracker({
          title: data.title.trim(),
          target_value: positive(data.targetValue, 100),
          unit_label: data.unit?.trim() || null,
          unit_position: data.unitPosition ?? "suffix",
          step: positive(data.step, 1),
          color_theme: data.colorTheme ?? "emerald",
          publishing_type: data.publishingType ?? PublishingType.PRIVATE,
        });
        if (startEpoch !== epoch) return null;
        let item = toItem(created);
        set((s) => ({ items: [...s.items, item] }));
        if (data.currentValue && data.currentValue > 0) {
          try {
            const withValue = await putValue(created.id, data.currentValue);
            if (startEpoch !== epoch) return null;
            item = toItem(withValue);
            replaceItem(withValue);
          } catch (err) {
            if (startEpoch !== epoch) return null;
            useToastStore.getState().push({
              text: getApiError(err, "Tracker created, starting value not saved"),
            });
          }
        }
        return item;
      } catch (err) {
        failed(err, "Failed to create tracker", startEpoch);
        return null;
      }
    },

    addProgress: async (id, amount, note) => {
      if (amount === 0) return false;
      const startEpoch = epoch;
      set({ error: null });
      const seq = nextWrite(id);
      try {
        const tracker = await postEntry(id, amount, note?.trim());
        if (startEpoch !== epoch) return false;
        if (writeSeq.get(id) === seq) replaceItem(tracker);
        if (get().entriesById[id]) await get().fetchEntries(id);
        return startEpoch === epoch;
      } catch (err) {
        return failed(err, "Failed to log progress", startEpoch);
      }
    },

    setCurrentValue: async (id, value, note) => {
      const startEpoch = epoch;
      set({ error: null });
      const seq = nextWrite(id);
      try {
        const tracker = await putValue(id, value, note?.trim());
        if (startEpoch !== epoch) return false;
        if (writeSeq.get(id) === seq) replaceItem(tracker);
        if (get().entriesById[id]) await get().fetchEntries(id);
        return startEpoch === epoch;
      } catch (err) {
        return failed(err, "Failed to update value", startEpoch);
      }
    },

    updateItem: async (id, partial) => {
      const startEpoch = epoch;
      set({ error: null });
      try {
        const patched = await patchTracker(id, toUpdate(partial));
        if (startEpoch !== epoch) return false;
        replaceItem(patched);
        if (
          partial.currentValue !== undefined &&
          partial.currentValue !== patched.current_value
        ) {
          const withValue = await putValue(id, partial.currentValue);
          if (startEpoch !== epoch) return false;
          replaceItem(withValue);
          if (get().entriesById[id]) await get().fetchEntries(id);
        }
        return startEpoch === epoch;
      } catch (err) {
        return failed(err, "Failed to update tracker", startEpoch);
      }
    },

    deleteItem: async (id) => {
      const startEpoch = epoch;
      set({ error: null });
      try {
        await removeTracker(id);
        if (startEpoch !== epoch) return false;
        set((s) => {
          const rest = { ...s.entriesById };
          delete rest[id];
          return { items: s.items.filter((i) => i.id !== id), entriesById: rest };
        });
        return true;
      } catch (err) {
        return failed(err, "Failed to delete tracker", startEpoch);
      }
    },

    deleteLog: async (itemId, logId) => {
      const startEpoch = epoch;
      set({ error: null });
      try {
        await removeEntry(itemId, logId);
        if (startEpoch !== epoch) return false;
        set((s) => ({
          entriesById: {
            ...s.entriesById,
            [itemId]: (s.entriesById[itemId] ?? []).filter((l) => l.id !== logId),
          },
        }));
        return await get().fetchItems();
      } catch (err) {
        return failed(err, "Failed to delete entry", startEpoch);
      }
    },

    clearProgress: () => {
      epoch++;
      writeSeq.clear();
      set({ items: [], entriesById: {}, loading: false, error: null, loadFailure: null });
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
    valueDisplay = `${formatAmount(currentValue)} / ${formatAmount(targetValue)} K`;
  } else if (unitPosition === "prefix" && unit) {
    valueDisplay = `${unit}${formatAmount(currentValue)} / ${unit}${formatAmount(targetValue)}`;
  } else if (unit) {
    valueDisplay = `${formatAmount(currentValue)} / ${formatAmount(targetValue)} ${unit}`;
  } else {
    valueDisplay = `${formatAmount(currentValue)} / ${formatAmount(targetValue)}`;
  }

  const percentageDisplay =
    percentage % 1 === 0 ? `${percentage}%` : `${percentage.toFixed(2)}%`;

  return {
    valueDisplay,
    percentage,
    percentageDisplay,
  };
}

registerUserScopedReset(() => useCustomProgressStore.getState().clearProgress());

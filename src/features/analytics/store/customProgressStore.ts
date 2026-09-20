import { create } from "zustand";

export type ColorThemeKey = "emerald" | "amber" | "rose" | "indigo" | "cyan";

export interface CustomProgressLog {
  id: string;
  amount: number;
  note?: string;
  timestamp: string; // ISO string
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
  history: CustomProgressLog[];
  createdAt: string;
  updatedAt: string;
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
    name: "Emerald Green",
    barColor: "bg-emerald-500",
    dotColor: "bg-emerald-500",
    textColor: "text-emerald-600 dark:text-emerald-400",
    bgTint: "bg-emerald-500/8 dark:bg-emerald-500/15",
    badgeBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
    accentBorder: "border-emerald-500/40",
    hex: "#10b981",
  },
  amber: {
    name: "Warm Peach / Amber",
    barColor: "bg-amber-500",
    dotColor: "bg-amber-500",
    textColor: "text-amber-600 dark:text-amber-400",
    bgTint: "bg-amber-500/8 dark:bg-amber-500/15",
    badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
    accentBorder: "border-amber-500/40",
    hex: "#f59e0b",
  },
  rose: {
    name: "Crimson / Rose",
    barColor: "bg-rose-500",
    dotColor: "bg-rose-500",
    textColor: "text-rose-600 dark:text-rose-400",
    bgTint: "bg-rose-500/8 dark:bg-rose-500/15",
    badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20",
    accentBorder: "border-rose-500/40",
    hex: "#f43f5e",
  },
  indigo: {
    name: "Royal Indigo",
    barColor: "bg-indigo-500",
    dotColor: "bg-indigo-500",
    textColor: "text-indigo-600 dark:text-indigo-400",
    bgTint: "bg-indigo-500/8 dark:bg-indigo-500/15",
    badgeBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20",
    accentBorder: "border-indigo-500/40",
    hex: "#6366f1",
  },
  cyan: {
    name: "Vivid Sky / Cyan",
    barColor: "bg-cyan-500",
    dotColor: "bg-cyan-500",
    textColor: "text-cyan-600 dark:text-cyan-400",
    bgTint: "bg-cyan-500/8 dark:bg-cyan-500/15",
    badgeBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20",
    accentBorder: "border-cyan-500/40",
    hex: "#06b6d4",
  },
};

const STORAGE_KEY = "upfler-custom-progress-trackers";

const INITIAL_DEMO_ITEMS: CustomProgressItem[] = [
  {
    id: "prog-emergency-fund",
    title: "Emergency Fund",
    currentValue: 160000,
    targetValue: 300000,
    unit: "₹",
    unitPosition: "prefix",
    step: 10000,
    colorTheme: "emerald",
    history: [
      {
        id: "log-1",
        amount: 60000,
        note: "Transferred monthly savings",
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "log-2",
        amount: 100000,
        note: "Initial emergency deposit",
        timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "prog-gaming-pc",
    title: "Savings For Gaming PC",
    currentValue: 0,
    targetValue: 300000,
    unit: "₹",
    unitPosition: "prefix",
    step: 5000,
    colorTheme: "amber",
    history: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "prog-subscribers",
    title: "Subscribers",
    currentValue: 28,
    targetValue: 50,
    unit: "K",
    unitPosition: "suffix",
    step: 1,
    colorTheme: "rose",
    history: [
      {
        id: "log-3",
        amount: 5,
        note: "Viral breakdown thread",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "prog-book-chapters",
    title: "Book Chapters: Atomic Habits",
    currentValue: 14,
    targetValue: 20,
    unit: "Chapters",
    unitPosition: "suffix",
    step: 1,
    colorTheme: "indigo",
    history: [
      {
        id: "log-4",
        amount: 2,
        note: "Finished Chapter 13 & 14",
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function loadStoredItems(): CustomProgressItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DEMO_ITEMS;
  } catch {
    return INITIAL_DEMO_ITEMS;
  }
}

function saveItems(items: CustomProgressItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors in restricted environments
  }
}

interface CustomProgressState {
  items: CustomProgressItem[];
  addItem: (item: {
    title: string;
    targetValue: number;
    currentValue?: number;
    unit?: string;
    unitPosition?: "prefix" | "suffix";
    step?: number;
    colorTheme?: ColorThemeKey;
  }) => CustomProgressItem;
  addProgress: (id: string, amount: number, note?: string) => void;
  setCurrentValue: (id: string, value: number, note?: string) => void;
  updateItem: (id: string, partial: Partial<Omit<CustomProgressItem, "id" | "history">>) => void;
  deleteItem: (id: string) => void;
  deleteLog: (itemId: string, logId: string) => void;
  resetToDefaults: () => void;
}

export const useCustomProgressStore = create<CustomProgressState>((set, get) => ({
  items: loadStoredItems(),

  addItem: (data) => {
    const now = new Date().toISOString();
    const newItem: CustomProgressItem = {
      id: `prog-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: data.title.trim() || "Untitled Tracker",
      targetValue: Math.max(1, Number(data.targetValue) || 100),
      currentValue: Math.max(0, Number(data.currentValue) || 0),
      unit: data.unit ? data.unit.trim() : "",
      unitPosition: data.unitPosition || (data.unit === "₹" || data.unit === "$" ? "prefix" : "suffix"),
      step: Math.max(1, Number(data.step) || 1),
      colorTheme: data.colorTheme || "emerald",
      history:
        data.currentValue && data.currentValue > 0
          ? [
              {
                id: `log-${Date.now()}`,
                amount: data.currentValue,
                note: "Initial starting progress",
                timestamp: now,
              },
            ]
          : [],
      createdAt: now,
      updatedAt: now,
    };

    const next = [newItem, ...get().items];
    saveItems(next);
    set({ items: next });
    return newItem;
  },

  addProgress: (id, amount, note) => {
    if (amount === 0) return;
    const now = new Date().toISOString();
    const next = get().items.map((item) => {
      if (item.id !== id) return item;
      const nextValue = Math.max(0, item.currentValue + amount);
      const newLog: CustomProgressLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount,
        note: note?.trim(),
        timestamp: now,
      };

      return {
        ...item,
        currentValue: nextValue,
        history: [newLog, ...(item.history || [])],
        updatedAt: now,
      };
    });

    saveItems(next);
    set({ items: next });
  },

  setCurrentValue: (id, value, note) => {
    const now = new Date().toISOString();
    const next = get().items.map((item) => {
      if (item.id !== id) return item;
      const diff = value - item.currentValue;
      const newLog: CustomProgressLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: diff,
        note: note?.trim() || `Adjusted total to ${value}`,
        timestamp: now,
      };

      return {
        ...item,
        currentValue: Math.max(0, value),
        history: [newLog, ...(item.history || [])],
        updatedAt: now,
      };
    });

    saveItems(next);
    set({ items: next });
  },

  updateItem: (id, partial) => {
    const now = new Date().toISOString();
    const next = get().items.map((item) => {
      if (item.id !== id) return item;
      return {
        ...item,
        ...partial,
        updatedAt: now,
      };
    });

    saveItems(next);
    set({ items: next });
  },

  deleteItem: (id) => {
    const next = get().items.filter((item) => item.id !== id);
    saveItems(next);
    set({ items: next });
  },

  deleteLog: (itemId, logId) => {
    const now = new Date().toISOString();
    const next = get().items.map((item) => {
      if (item.id !== itemId) return item;
      const targetLog = item.history.find((l) => l.id === logId);
      if (!targetLog) return item;
      const nextValue = Math.max(0, item.currentValue - targetLog.amount);
      return {
        ...item,
        currentValue: nextValue,
        history: item.history.filter((l) => l.id !== logId),
        updatedAt: now,
      };
    });

    saveItems(next);
    set({ items: next });
  },

  resetToDefaults: () => {
    saveItems(INITIAL_DEMO_ITEMS);
    set({ items: INITIAL_DEMO_ITEMS });
  },
}));

/**
 * Helper to format the numerical values matching the user's reference screenshot:
 * - Currency (₹, $): ₹1,60,000.00 / ₹3,00,000.00
 * - Suffix abbreviation (K): 28 / 50 K
 * - Words (Chapters, Pages): 14 / 20 Chapters
 */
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

  // Format percentage: 53.33%, 0%, 56% (remove trailing zeros if exact integer)
  const percentageDisplay =
    percentage % 1 === 0 ? `${percentage}%` : `${percentage.toFixed(2)}%`;

  return {
    valueDisplay,
    percentage,
    percentageDisplay,
  };
}

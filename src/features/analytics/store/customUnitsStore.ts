import { create } from "zustand";

export interface UnitItem {
  id: string;
  label: string;
  value: string;
  position: "prefix" | "suffix";
  category?: "reading" | "finance" | "fitness" | "productivity" | "custom";
  isCustom?: boolean;
}

const DEFAULT_UNITS: UnitItem[] = [
  // Reading & Learning
  { id: "u-chapters", label: "Chapters", value: "Chapters", position: "suffix", category: "reading" },
  { id: "u-pages", label: "Pages", value: "Pages", position: "suffix", category: "reading" },
  { id: "u-modules", label: "Modules", value: "Modules", position: "suffix", category: "reading" },
  { id: "u-lessons", label: "Lessons", value: "Lessons", position: "suffix", category: "reading" },
  { id: "u-books", label: "Books", value: "Books", position: "suffix", category: "reading" },
  { id: "u-articles", label: "Articles", value: "Articles", position: "suffix", category: "reading" },
  { id: "u-videos", label: "Videos", value: "Videos", position: "suffix", category: "reading" },

  // Finance
  { id: "u-inr", label: "₹ (INR)", value: "₹", position: "prefix", category: "finance" },
  { id: "u-usd", label: "$ (USD)", value: "$", position: "prefix", category: "finance" },
  { id: "u-eur", label: "€ (EUR)", value: "€", position: "prefix", category: "finance" },
  { id: "u-k", label: "K (Thousands)", value: "K", position: "suffix", category: "finance" },

  // Fitness & Wellness
  { id: "u-kg", label: "Kg", value: "Kg", position: "suffix", category: "fitness" },
  { id: "u-km", label: "Km", value: "Km", position: "suffix", category: "fitness" },
  { id: "u-liters", label: "Liters", value: "L", position: "suffix", category: "fitness" },
  { id: "u-glasses", label: "Glasses", value: "Glasses", position: "suffix", category: "fitness" },
  { id: "u-pushups", label: "Pushups", value: "Pushups", position: "suffix", category: "fitness" },
  { id: "u-reps", label: "Reps", value: "Reps", position: "suffix", category: "fitness" },
  { id: "u-minutes", label: "Minutes", value: "Mins", position: "suffix", category: "fitness" },

  // Productivity
  { id: "u-hours", label: "Hours", value: "Hours", position: "suffix", category: "productivity" },
  { id: "u-tasks", label: "Tasks", value: "Tasks", position: "suffix", category: "productivity" },
  { id: "u-words", label: "Words", value: "Words", position: "suffix", category: "productivity" },
  { id: "u-timer-blocks", label: "Timer Blocks", value: "Timer Blocks", position: "suffix", category: "productivity" },
  { id: "u-commits", label: "Commits", value: "Commits", position: "suffix", category: "productivity" },
];

const STORAGE_KEY = "upfler-custom-units";

function loadCustomUnits(): UnitItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomUnits(units: UnitItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(units));
  } catch {
    // Ignore quota errors
  }
}

interface CustomUnitsState {
  standardUnits: UnitItem[];
  customUnits: UnitItem[];
  allUnits: () => UnitItem[];
  addCustomUnit: (unit: {
    label: string;
    value?: string;
    position?: "prefix" | "suffix";
  }) => UnitItem;
  removeCustomUnit: (id: string) => void;
}

export const useCustomUnitsStore = create<CustomUnitsState>((set, get) => ({
  standardUnits: DEFAULT_UNITS,
  customUnits: loadCustomUnits(),

  allUnits: () => {
    return [...get().customUnits, ...get().standardUnits];
  },

  addCustomUnit: (data) => {
    const cleanLabel = data.label.trim();
    const cleanValue = data.value?.trim() || cleanLabel;
    const position = data.position || (cleanValue === "₹" || cleanValue === "$" || cleanValue === "€" || cleanValue === "£" ? "prefix" : "suffix");

    const newUnit: UnitItem = {
      id: `custom-unit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: cleanLabel,
      value: cleanValue,
      position,
      category: "custom",
      isCustom: true,
    };

    const next = [newUnit, ...get().customUnits.filter((u) => u.value.toLowerCase() !== cleanValue.toLowerCase())];
    saveCustomUnits(next);
    set({ customUnits: next });
    return newUnit;
  },

  removeCustomUnit: (id) => {
    const next = get().customUnits.filter((u) => u.id !== id);
    saveCustomUnits(next);
    set({ customUnits: next });
  },
}));

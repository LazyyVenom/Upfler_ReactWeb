import { create } from "zustand";
import { getApiError } from "@/core/api/errors";
import {
  getUnits,
  postUnit,
  removeUnit,
} from "@/features/analytics/services/trackersApi";
import type { UnitResponse } from "@/features/analytics/types/trackers";
import { registerUserScopedReset } from "@/core/session/userScope";

interface UnitItem {
  id: string;
  label: string;
  value: string;
  position: "prefix" | "suffix";
  category: string;
  isSystem: boolean;
}

function toUnit(u: UnitResponse): UnitItem {
  return {
    id: u.id,
    label: u.label,
    value: u.value,
    position: u.position,
    category: u.category,
    isSystem: u.is_system,
  };
}

interface CustomUnitsState {
  standardUnits: UnitItem[];
  customUnits: UnitItem[];
  loading: boolean;
  error: string | null;
  fetchUnits: () => Promise<void>;
  addCustomUnit: (unit: {
    label: string;
    value?: string;
    position?: "prefix" | "suffix";
  }) => Promise<UnitItem | null>;
  removeCustomUnit: (id: string) => Promise<void>;
  clearUnits: () => void;
}

let epoch = 0;

export const useCustomUnitsStore = create<CustomUnitsState>((set) => ({
  standardUnits: [],
  customUnits: [],
  loading: false,
  error: null,

  fetchUnits: async () => {
    const startEpoch = ++epoch;
    set({ loading: true, error: null });
    try {
      const units = (await getUnits()).map(toUnit);
      if (startEpoch !== epoch) return;
      set({
        standardUnits: units.filter((u) => u.isSystem),
        customUnits: units.filter((u) => !u.isSystem),
        loading: false,
      });
    } catch (err) {
      if (startEpoch !== epoch) return;
      set({ loading: false, error: getApiError(err, "Failed to load units") });
    }
  },

  addCustomUnit: async (data) => {
    const label = data.label.trim().slice(0, 40);
    const value = (data.value?.trim() || label).slice(0, 16);
    const position =
      data.position ??
      (["₹", "$", "€", "£"].includes(value) ? "prefix" : "suffix");
    set({ error: null });
    try {
      const created = toUnit(await postUnit({ label, value, position }));
      set((s) => ({ customUnits: [created, ...s.customUnits] }));
      return created;
    } catch (err) {
      set({ error: getApiError(err, "Failed to add unit") });
      return null;
    }
  },

  removeCustomUnit: async (id) => {
    set({ error: null });
    try {
      await removeUnit(id);
      set((s) => ({ customUnits: s.customUnits.filter((u) => u.id !== id) }));
    } catch (err) {
      set({ error: getApiError(err, "Failed to remove unit") });
    }
  },

  clearUnits: () => {
    epoch++;
    set({ standardUnits: [], customUnits: [], loading: false, error: null });
  },
}));

registerUserScopedReset(() => useCustomUnitsStore.getState().clearUnits());

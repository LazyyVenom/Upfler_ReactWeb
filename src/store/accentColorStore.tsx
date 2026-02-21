import { create } from "zustand";

export type AccentColor = "rose" | "orange";

interface AccentColorState {
  accent: AccentColor;
  setAccent: (color: AccentColor) => void;
  toggleAccent: () => void;
}

export const useAccentColor = create<AccentColorState>((set) => ({
  accent: "rose",
  setAccent: (color) => set({ accent: color }),
  toggleAccent: () =>
    set((state) => ({ accent: state.accent === "rose" ? "orange" : "rose" })),
}));

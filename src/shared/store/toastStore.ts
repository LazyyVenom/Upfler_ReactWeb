import type { ReactNode } from "react";
import { create } from "zustand";

interface ToastItem {
  id: string;
  icon?: ReactNode;
  text: string;
}

interface ToastState {
  toasts: ToastItem[];
  push: (toast: Omit<ToastItem, "id">) => string;
  dismiss: (id: string) => void;
}

const TOAST_DURATION_MS = 2500;
let counter = 0;

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (toast) => {
    const duplicate = toast.icon
      ? undefined
      : get().toasts.find((t) => !t.icon && t.text === toast.text);
    if (duplicate) return duplicate.id;
    counter += 1;
    const id = `toast-${Date.now()}-${counter}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => get().dismiss(id), TOAST_DURATION_MS);
    return id;
  },
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

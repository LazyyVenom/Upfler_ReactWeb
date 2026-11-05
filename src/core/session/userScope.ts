import { resetAnalytics } from "@/lib/analytics";

type Reset = () => void;

const resets = new Set<Reset>();

const USER_STORAGE_KEYS = [
  "upfler-focus-timer",
  "upfler-focus-stopwatch",
  "upfler-focus-pending",
  "upfler_custom_pixel_avatar",
];

export function registerUserScopedReset(reset: Reset): void {
  resets.add(reset);
}

export function resetUserScopedState(): void {
  resets.forEach((reset) => reset());
  resetAnalytics();
  USER_STORAGE_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      return;
    }
  });
}

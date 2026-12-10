import { resetAnalytics } from "@/lib/analytics";
import { wipeDataCache } from "@/core/cache/dataCache";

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

export function resetUserScopedState(reason: "logout" | "user_switch"): void {
  resets.forEach((reset) => reset());
  wipeDataCache(reason);
  resetAnalytics();
  USER_STORAGE_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      return;
    }
  });
}

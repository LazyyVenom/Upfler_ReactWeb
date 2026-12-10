export const RAPID_RELOAD_COUNT = 3;
export const RAPID_RELOAD_WINDOW_MS = 15_000;
export const RAPID_RELOAD_COOLDOWN_MS = 60_000;

const KEY = "upfler-reloads";

interface ReloadLog {
  times: number[];
  clearedAt: number;
}

type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

function readLog(storage: KeyValueStorage): ReloadLog {
  try {
    const value = JSON.parse(storage.getItem(KEY) ?? "null") as Partial<ReloadLog> | null;
    return {
      times: Array.isArray(value?.times) ? value.times.filter((t) => typeof t === "number") : [],
      clearedAt: typeof value?.clearedAt === "number" ? value.clearedAt : 0,
    };
  } catch {
    return { times: [], clearedAt: 0 };
  }
}

export function noteNavigation(type: string, now: number, storage: KeyValueStorage): boolean {
  if (type !== "reload") return false;
  const log = readLog(storage);
  const times = [...log.times.filter((t) => now - t < RAPID_RELOAD_WINDOW_MS && t <= now), now];
  const coolingDown = log.clearedAt > 0 && log.clearedAt <= now && now - log.clearedAt < RAPID_RELOAD_COOLDOWN_MS;
  const clear = times.length >= RAPID_RELOAD_COUNT && !coolingDown;
  const next: ReloadLog = clear ? { times: [], clearedAt: now } : { times, clearedAt: log.clearedAt };
  try {
    storage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  return clear;
}

export function navigationType(): string {
  try {
    const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    return entry?.type ?? "navigate";
  } catch {
    return "navigate";
  }
}

export function isRapidRefresh(): boolean {
  try {
    return noteNavigation(navigationType(), Date.now(), sessionStorage);
  } catch {
    return false;
  }
}

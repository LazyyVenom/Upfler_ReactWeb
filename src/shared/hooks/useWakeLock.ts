import { useEffect } from "react";

export function useWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;
    let pending = false;

    const acquire = () => {
      if (disposed || pending || document.visibilityState !== "visible") return;
      if (sentinel && !sentinel.released) return;
      pending = true;
      navigator.wakeLock
        .request("screen")
        .then((lock) => {
          if (disposed) void lock.release().catch(() => undefined);
          else sentinel = lock;
        })
        .catch(() => undefined)
        .finally(() => {
          pending = false;
        });
    };

    acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", acquire);
      if (sentinel && !sentinel.released) void sentinel.release().catch(() => undefined);
    };
  }, [enabled]);
}

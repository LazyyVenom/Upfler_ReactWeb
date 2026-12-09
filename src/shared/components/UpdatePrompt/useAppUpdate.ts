import { useEffect, useState } from "react";

const CHECK_INTERVAL_MS = 5 * 60 * 1000;

async function fetchLatestBuildId(): Promise<string | null> {
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { buildId?: unknown };
    return typeof data.buildId === "string" ? data.buildId : null;
  } catch {
    return null;
  }
}

export function useAppUpdate(): boolean {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD || available) return;
    let cancelled = false;

    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const latest = await fetchLatestBuildId();
      if (!cancelled && latest && latest !== __BUILD_ID__) setAvailable(true);
    };
    const onPreloadError = () => setAvailable(true);

    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("vite:preloadError", onPreloadError);
    void check();

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("vite:preloadError", onPreloadError);
    };
  }, [available]);

  return available;
}

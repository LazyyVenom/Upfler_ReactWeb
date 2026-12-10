import { track } from "@/lib/analytics";
import { hydratePersistedStores, pruneDataCache, wipeDataCache } from "@/core/cache/dataCache";
import { isRapidRefresh } from "@/core/cache/rapidRefresh";
import { clearServiceWorkerCaches, registerServiceWorker } from "@/core/sw/serviceWorker";

const BUILD_KEY = "upfler-build";

function noteBuild() {
  if (!import.meta.env.PROD) return;
  try {
    const last = localStorage.getItem(BUILD_KEY);
    if (last !== __BUILD_ID__) localStorage.setItem(BUILD_KEY, __BUILD_ID__);
    if (last && last !== __BUILD_ID__) track("cache_cleared", { reason: "new_build" });
  } catch {
    return;
  }
}

export function prepareCaches(): { rapidRefresh: boolean } {
  const rapidRefresh = isRapidRefresh();
  if (rapidRefresh) wipeDataCache("rapid_refresh");
  noteBuild();
  pruneDataCache();
  hydratePersistedStores();
  return { rapidRefresh };
}

export function startServiceWorker(rapidRefresh: boolean) {
  const start = () => {
    const cleared = rapidRefresh ? clearServiceWorkerCaches({ unregister: false }) : Promise.resolve();
    void cleared.catch(() => undefined).then(registerServiceWorker);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

export async function clearCachedDataAndReload(): Promise<void> {
  wipeDataCache("manual");
  await clearServiceWorkerCaches({ unregister: true }).catch(() => undefined);
  window.location.reload();
}

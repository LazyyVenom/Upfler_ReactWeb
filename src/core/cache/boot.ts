import { hydratePersistedStores, pruneDataCache, wipeDataCache } from "@/core/cache/dataCache";
import { isRapidRefresh } from "@/core/cache/rapidRefresh";
import { applyUpdate, clearServiceWorkerCaches, registerServiceWorker } from "@/core/sw/serviceWorker";

export function prepareCaches(): { rapidRefresh: boolean } {
  const rapidRefresh = isRapidRefresh();
  if (rapidRefresh) wipeDataCache("rapid_refresh");
  pruneDataCache();
  hydratePersistedStores();
  return { rapidRefresh };
}

export function startServiceWorker(rapidRefresh: boolean) {
  if (import.meta.env.VITE_SW_KILL === "1") {
    void clearServiceWorkerCaches({ unregister: true }).catch(() => undefined);
    return;
  }
  const start = () => {
    const cleared = rapidRefresh ? clearServiceWorkerCaches({ unregister: false }) : Promise.resolve();
    void cleared.catch(() => undefined).then(registerServiceWorker);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

export function reloadAfterFailure() {
  wipeDataCache();
  void applyUpdate();
}

export async function clearCachedDataAndReload(): Promise<void> {
  wipeDataCache("manual");
  await clearServiceWorkerCaches({ unregister: true }).catch(() => undefined);
  window.location.reload();
}

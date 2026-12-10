import { createElement, lazy, useState, type ComponentType } from "react";
import { applyUpdate } from "@/core/sw/serviceWorker";

const RELOAD_KEY = "upfler-chunk-reload-at";
const RELOAD_COOLDOWN_MS = 60_000;

export function reloadForStaleChunk(): boolean {
  if (!navigator.onLine) return false;
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  void applyUpdate();
  return true;
}

export function installChunkReloadRecovery() {
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadForStaleChunk()) event.preventDefault();
  });
}

export async function importWithReload<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (reloadForStaleChunk()) return new Promise<T>(() => {});
    throw error;
  }
}

type Module<P> = { default: ComponentType<P> };

export type PreloadableComponent<P> = ComponentType<P> & { preload: () => Promise<unknown> };

export function lazyPage<P extends object>(load: () => Promise<Module<P>>): PreloadableComponent<P> {
  let loaded: ComponentType<P> | undefined;
  let pending: Promise<Module<P>> | undefined;
  const preload = () => {
    pending ??= importWithReload(load).then(
      (mod) => {
        loaded = mod.default;
        return mod;
      },
      (error: unknown) => {
        pending = undefined;
        throw error;
      },
    );
    return pending;
  };
  const Lazy = lazy(preload);
  function LazyPage(props: P) {
    const [Resolved] = useState(() => loaded);
    return createElement((Resolved ?? Lazy) as ComponentType<P>, props);
  }
  return Object.assign(LazyPage, { preload });
}

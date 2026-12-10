export interface Freshness {
  ensure: (load: () => Promise<void>, key?: string) => Promise<void>;
  markFresh: (key?: string) => void;
  invalidate: () => void;
}

export function createFreshness(maxAgeMs: number): Freshness {
  let loadedKey: string | null = null;
  let loadedAt = 0;
  let pendingKey: string | null = null;
  let pending: Promise<void> | null = null;

  return {
    ensure: (load, key = "") => {
      if (pending && pendingKey === key) return pending;
      if (loadedKey === key && performance.now() - loadedAt < maxAgeMs) return Promise.resolve();
      const run = load();
      pending = run;
      pendingKey = key;
      const clear = () => {
        if (pending === run) {
          pending = null;
          pendingKey = null;
        }
      };
      run.then(clear, clear);
      return run;
    },
    markFresh: (key = "") => {
      loadedKey = key;
      loadedAt = performance.now();
    },
    invalidate: () => {
      loadedKey = null;
      loadedAt = 0;
      pending = null;
      pendingKey = null;
    },
  };
}

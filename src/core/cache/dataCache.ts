import type { StoreApi } from "zustand";
import { track } from "@/lib/analytics";
import type { CacheClearReason } from "@/lib/analyticsEvents";
import { currentUserId } from "@/core/session/tokenUser";

export const DATA_SCHEMA_VERSION = 1;
export const DATA_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_ENTRY_CHARS = 256_000;
export const MAX_TOTAL_CHARS = 1_000_000;

const PREFIX = "upfler-data:";
const FUTURE_SKEW_MS = 5 * 60 * 1000;

export type { CacheClearReason };

interface Envelope {
  v: number;
  uid: string;
  at: number;
  data: unknown;
}

let generation = 0;

const keyFor = (uid: string, name: string) => `${PREFIX}${DATA_SCHEMA_VERSION}:${uid}:${name}`;

function ownKeys(): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(PREFIX)) keys.push(key);
    }
  } catch {
    return keys;
  }
  return keys;
}

function remove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    return;
  }
}

function parse(raw: string | null): Envelope | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<Envelope> | null;
    if (!value || typeof value.v !== "number" || typeof value.uid !== "string" || typeof value.at !== "number") {
      return null;
    }
    return value as Envelope;
  } catch {
    return null;
  }
}

function isExpired(at: number, now: number): boolean {
  return now - at > DATA_MAX_AGE_MS || at > now + FUTURE_SKEW_MS;
}

export function readCached<T>(name: string): T | null {
  const uid = currentUserId();
  if (!uid) return null;
  const key = keyFor(uid, name);
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return null;
  }
  if (raw === null) return null;
  const envelope = parse(raw);
  if (!envelope || envelope.v !== DATA_SCHEMA_VERSION || envelope.uid !== uid || isExpired(envelope.at, Date.now())) {
    remove(key);
    return null;
  }
  return envelope.data as T;
}

export function writeCached(name: string, data: unknown, uid: string | null = currentUserId()): boolean {
  if (!uid || uid !== currentUserId()) return false;
  const key = keyFor(uid, name);
  let raw: string;
  try {
    raw = JSON.stringify({ v: DATA_SCHEMA_VERSION, uid, at: Date.now(), data } satisfies Envelope);
  } catch {
    remove(key);
    return false;
  }
  const others = ownKeys()
    .filter((other) => other !== key)
    .reduce((sum, other) => sum + (localStorage.getItem(other)?.length ?? 0), 0);
  if (raw.length > MAX_ENTRY_CHARS || others + raw.length > MAX_TOTAL_CHARS) {
    remove(key);
    return false;
  }
  try {
    localStorage.setItem(key, raw);
    return true;
  } catch {
    remove(key);
    return false;
  }
}

export function removeCached(name: string) {
  const uid = currentUserId();
  if (uid) remove(keyFor(uid, name));
}

export function wipeDataCache(reason?: CacheClearReason): number {
  generation++;
  const keys = ownKeys();
  keys.forEach(remove);
  if (reason) track("cache_cleared", { reason });
  return keys.length;
}

export function discardAfterMutation() {
  ownKeys().forEach(remove);
}

export function pruneDataCache(now = Date.now()): CacheClearReason[] {
  const uid = currentUserId();
  const reasons = new Set<CacheClearReason>();
  for (const key of ownKeys()) {
    const [version, owner] = key.slice(PREFIX.length).split(":");
    const envelope = parse(localStorage.getItem(key));
    let reason: CacheClearReason | null = null;
    if (version !== String(DATA_SCHEMA_VERSION) || !envelope || envelope.v !== DATA_SCHEMA_VERSION) reason = "schema";
    else if (!uid) reason = "logout";
    else if (owner !== uid || envelope.uid !== uid) reason = "user_switch";
    else if (isExpired(envelope.at, now)) reason = "expired";
    if (reason) {
      remove(key);
      reasons.add(reason);
    }
  }
  reasons.forEach((reason) => track("cache_cleared", { reason }));
  return [...reasons];
}

interface PersistOptions<S, D> {
  name: string;
  deps: (state: S) => readonly unknown[];
  pick: (state: S) => D | undefined;
  apply: (data: D, state: S) => Partial<S>;
}

const hydrators: (() => void)[] = [];
let hydrated = false;

function sameDeps(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
}

export function persistStore<S, D>(store: StoreApi<S>, options: PersistOptions<S, D>) {
  let applying = false;
  let scheduled = false;

  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    const startGeneration = generation;
    const uid = currentUserId();
    setTimeout(() => {
      scheduled = false;
      if (startGeneration !== generation || !uid || uid !== currentUserId()) return;
      const data = options.pick(store.getState());
      if (data !== undefined) writeCached(options.name, data, uid);
    }, 0);
  };

  store.subscribe((state, prev) => {
    if (applying || sameDeps(options.deps(state), options.deps(prev))) return;
    schedule();
  });

  const hydrate = () => {
    const data = readCached<D>(options.name);
    if (data === null) return;
    applying = true;
    try {
      store.setState(options.apply(data, store.getState()));
    } catch {
      removeCached(options.name);
    } finally {
      applying = false;
    }
  };

  hydrators.push(hydrate);
  if (hydrated) hydrate();
}

export function hydratePersistedStores() {
  hydrated = true;
  hydrators.forEach((hydrate) => hydrate());
}

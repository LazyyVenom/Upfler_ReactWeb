import {
  NAV_TIMEOUT_MS,
  SHELL_URL,
  cacheName,
  classifyRequest,
  isHashedAsset,
  isStaleCache,
  settleWithin,
  shellMatchesBuild,
} from "./strategy";

declare const __SW_BUILD_ID__: string;
declare const __SW_ENTRY__: string;
declare const __SW_PRECACHE__: string[];

interface ExtendableEvt extends Event {
  waitUntil(promise: Promise<unknown>): void;
}

interface FetchEvt extends ExtendableEvt {
  request: Request;
  preloadResponse?: Promise<Response | undefined>;
  respondWith(response: Promise<Response>): void;
}

interface MessageEvt extends ExtendableEvt {
  data: unknown;
  ports: readonly MessagePort[];
}

interface SwScope {
  location: Location;
  registration: { navigationPreload?: { enable(): Promise<void> } };
  clients: { claim(): Promise<void> };
  skipWaiting(): Promise<void>;
  addEventListener(type: "install" | "activate", listener: (event: ExtendableEvt) => void): void;
  addEventListener(type: "fetch", listener: (event: FetchEvt) => void): void;
  addEventListener(type: "message", listener: (event: MessageEvt) => void): void;
}

const scope = self as unknown as SwScope;
const CACHE = cacheName(__SW_BUILD_ID__);
const PRECACHE = new Set(__SW_PRECACHE__);

async function fetchShell(): Promise<Response> {
  const response = await fetch(SHELL_URL, { cache: "no-cache" });
  if (!response.ok) throw new Error(`shell ${response.status}`);
  const html = await response.clone().text();
  if (!shellMatchesBuild(html, __SW_ENTRY__)) throw new Error("shell belongs to another build");
  return response;
}

async function precache(): Promise<void> {
  const cache = await caches.open(CACHE);
  await cache.put(SHELL_URL, await fetchShell());
  await Promise.all(
    [...PRECACHE]
      .filter((url) => url !== SHELL_URL)
      .map(async (url) => {
        if (await cache.match(url)) return;
        const response = await fetch(url, { cache: isHashedAsset(url) ? "default" : "no-cache" });
        if (!response.ok) throw new Error(`${url} ${response.status}`);
        await cache.put(url, response);
      }),
  );
}

async function cleanup(): Promise<void> {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => isStaleCache(name, CACHE)).map((name) => caches.delete(name)));
  await scope.registration.navigationPreload?.enable().catch(() => undefined);
  await scope.clients.claim();
}

async function repairShell(): Promise<void> {
  const cache = await caches.open(CACHE);
  if (await cache.match(SHELL_URL)) return;
  const shell = await fetchShell().catch(() => null);
  if (shell) await cache.put(SHELL_URL, shell);
}

async function navigate(event: FetchEvt): Promise<Response> {
  const network = (async () => (await event.preloadResponse) ?? fetch(event.request))();
  network.catch(() => undefined);
  const response = await settleWithin(network, NAV_TIMEOUT_MS);
  if (response) {
    event.waitUntil(repairShell().catch(() => undefined));
    return response;
  }
  const cached = await caches
    .open(CACHE)
    .then((cache) => cache.match(SHELL_URL))
    .catch(() => undefined);
  return cached ?? network;
}

async function asset(event: FetchEvt): Promise<Response> {
  const path = new URL(event.request.url).pathname;
  const cache = await caches.open(CACHE);
  const hit = await cache.match(path);
  if (hit) return hit;
  const response = await fetch(event.request);
  if (response.ok && response.type === "basic") {
    event.waitUntil(cache.put(path, response.clone()).catch(() => undefined));
  }
  return response;
}

scope.addEventListener("install", (event) => {
  event.waitUntil(precache());
});

scope.addEventListener("activate", (event) => {
  event.waitUntil(cleanup());
});

scope.addEventListener("fetch", (event) => {
  const kind = classifyRequest(event.request, scope.location.origin, PRECACHE);
  if (kind === "navigate") event.respondWith(navigate(event));
  else if (kind === "asset") event.respondWith(asset(event));
});

scope.addEventListener("message", (event) => {
  const type = (event.data as { type?: unknown } | null)?.type;
  if (type === "SKIP_WAITING") event.waitUntil(scope.skipWaiting());
  else if (type === "GET_BUILD") event.ports[0]?.postMessage(__SW_BUILD_ID__);
});

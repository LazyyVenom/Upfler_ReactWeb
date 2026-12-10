import { CACHE_PREFIX, settleWithin } from "@/sw/strategy";

const SW_URL = "/sw.js";
const MESSAGE_TIMEOUT_MS = 2000;
const UPDATE_TIMEOUT_MS = 5000;
const FORCED_KEY = "upfler-forced-update";

type Listener = () => void;

let available: string | null = null;
let reloading = false;
const listeners = new Set<Listener>();

function container(): ServiceWorkerContainer | null {
  return typeof navigator !== "undefined" && "serviceWorker" in navigator ? navigator.serviceWorker : null;
}

export function isUpdateAvailable(): boolean {
  return available !== null;
}

export function onUpdateAvailable(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function markUpdateAvailable(target: string) {
  if (available !== null) return;
  available = target;
  listeners.forEach((listener) => listener());
  void container()
    ?.getRegistration()
    .then((reg) => reg?.update())
    .catch(() => undefined);
}

export function shouldForceUpdate(): boolean {
  if (available === null || reloading) return false;
  try {
    if (sessionStorage.getItem(FORCED_KEY) === available) return false;
    sessionStorage.setItem(FORCED_KEY, available);
    return true;
  } catch {
    return false;
  }
}

function askBuild(worker: ServiceWorker): Promise<string | null> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), MESSAGE_TIMEOUT_MS);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(typeof event.data === "string" ? event.data : null);
    };
    worker.postMessage({ type: "GET_BUILD" }, [channel.port2]);
  });
}

export async function handleWaitingWorker(worker: ServiceWorker, runningBuild: string): Promise<void> {
  const build = await askBuild(worker);
  if (build === runningBuild) {
    worker.postMessage({ type: "SKIP_WAITING" });
    return;
  }
  markUpdateAvailable(build ?? "service-worker");
}

function whenInstalled(worker: ServiceWorker | null): Promise<ServiceWorker | null> {
  if (!worker) return Promise.resolve(null);
  if (worker.state === "installed") return Promise.resolve(worker);
  return settleWithin(
    new Promise<ServiceWorker | null>((resolve) => {
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed") resolve(worker);
        if (worker.state === "redundant") resolve(null);
      });
    }),
    UPDATE_TIMEOUT_MS,
  );
}

function watch(reg: ServiceWorkerRegistration, sw: ServiceWorkerContainer) {
  if (reg.waiting && sw.controller) void handleWaitingWorker(reg.waiting, __BUILD_ID__);
  reg.addEventListener("updatefound", () => {
    void whenInstalled(reg.installing).then((worker) => {
      if (worker && sw.controller && reg.waiting === worker) void handleWaitingWorker(worker, __BUILD_ID__);
    });
  });
}

export async function registerServiceWorker(): Promise<void> {
  const sw = container();
  if (!sw || !import.meta.env.PROD) return;
  try {
    const reg = await sw.register(SW_URL, { updateViaCache: "none" });
    watch(reg, sw);
  } catch {
    return;
  }
}

async function activateWaiting(sw: ServiceWorkerContainer): Promise<void> {
  const reg = await sw.getRegistration();
  if (!reg) return;
  await settleWithin(reg.update(), UPDATE_TIMEOUT_MS);
  const worker = reg.waiting ?? (await whenInstalled(reg.installing));
  if (!worker || !sw.controller) return;
  const changed = new Promise<void>((resolve) =>
    sw.addEventListener("controllerchange", () => resolve(), { once: true }),
  );
  worker.postMessage({ type: "SKIP_WAITING" });
  await settleWithin(changed, UPDATE_TIMEOUT_MS);
}

export async function applyUpdate(): Promise<void> {
  if (reloading) return;
  reloading = true;
  const sw = container();
  if (sw) await activateWaiting(sw).catch(() => undefined);
  window.location.reload();
}

export async function clearServiceWorkerCaches(options: { unregister: boolean }): Promise<void> {
  if (typeof caches !== "undefined") {
    const names = await caches.keys().catch(() => [] as string[]);
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX)).map((name) => caches.delete(name)));
  }
  const sw = container();
  if (!sw) return;
  const regs = await sw.getRegistrations().catch(() => [] as readonly ServiceWorkerRegistration[]);
  await Promise.all(
    regs.map((reg) => (options.unregister ? reg.unregister() : reg.update()).catch(() => undefined)),
  );
}

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

class FakeWorker extends EventTarget {
  state = "installed";
  messages: unknown[] = [];
  build: string | null;
  constructor(build: string | null) {
    super();
    this.build = build;
  }
  postMessage(message: { type: string }, ports?: MessagePort[]) {
    this.messages.push(message.type);
    if (message.type === "GET_BUILD" && this.build !== null) ports?.[0].postMessage(this.build);
  }
}

class FakeContainer extends EventTarget {
  controller: object | null = {};
  registration: { waiting: FakeWorker | null; installing: null; update: () => Promise<void>; unregister: () => Promise<boolean> };
  constructor(waiting: FakeWorker | null) {
    super();
    this.registration = {
      waiting,
      installing: null,
      update: vi.fn(() => Promise.resolve()),
      unregister: vi.fn(() => Promise.resolve(true)),
    };
  }
  getRegistration() {
    return Promise.resolve(this.registration);
  }
  getRegistrations() {
    return Promise.resolve([this.registration]);
  }
}

async function load(waiting: FakeWorker | null) {
  vi.resetModules();
  const container = new FakeContainer(waiting);
  Object.defineProperty(navigator, "serviceWorker", { value: container, configurable: true });
  const mod = await import("@/core/sw/serviceWorker");
  return { mod, container };
}

const reload = vi.fn();

beforeEach(() => {
  sessionStorage.clear();
  reload.mockReset();
  Object.defineProperty(window, "location", { value: { ...window.location, reload }, configurable: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("waiting service worker", () => {
  it("activates silently when it already matches the running build", async () => {
    const worker = new FakeWorker("build-b");
    const { mod } = await load(worker);
    await mod.handleWaitingWorker(worker as unknown as ServiceWorker, "build-b");
    expect(worker.messages).toEqual(["GET_BUILD", "SKIP_WAITING"]);
    expect(mod.isUpdateAvailable()).toBe(false);
  });

  it("offers the update when it carries a newer build", async () => {
    const worker = new FakeWorker("build-c");
    const { mod } = await load(worker);
    const listener = vi.fn();
    mod.onUpdateAvailable(listener);
    await mod.handleWaitingWorker(worker as unknown as ServiceWorker, "build-b");
    expect(worker.messages).toEqual(["GET_BUILD"]);
    expect(mod.isUpdateAvailable()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("applyUpdate", () => {
  it("activates the waiting worker before reloading", async () => {
    const worker = new FakeWorker("build-c");
    const { mod, container } = await load(worker);
    const original = worker.postMessage.bind(worker);
    worker.postMessage = (message, ports) => {
      original(message, ports);
      if (message.type === "SKIP_WAITING") container.dispatchEvent(new Event("controllerchange"));
    };
    await mod.applyUpdate();
    expect(container.registration.update).toHaveBeenCalled();
    expect(worker.messages).toContain("SKIP_WAITING");
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("still reloads when there is no waiting worker", async () => {
    const { mod } = await load(null);
    await mod.applyUpdate();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe("forced update on navigation", () => {
  it("forces once per target build", async () => {
    const { mod } = await load(null);
    expect(mod.shouldForceUpdate()).toBe(false);
    mod.markUpdateAvailable("build-c");
    expect(mod.shouldForceUpdate()).toBe(true);
    expect(mod.shouldForceUpdate()).toBe(false);
  });
});

describe("clearServiceWorkerCaches", () => {
  it("deletes only app precaches and unregisters on request", async () => {
    const names = ["upfler-precache-a", "upfler-precache-b", "other-cache"];
    const remove = vi.fn(() => Promise.resolve(true));
    vi.stubGlobal("caches", { keys: () => Promise.resolve(names), delete: remove });
    const { mod, container } = await load(null);
    await mod.clearServiceWorkerCaches({ unregister: true });
    expect(remove.mock.calls.map((call) => (call as unknown[])[0])).toEqual(["upfler-precache-a", "upfler-precache-b"]);
    expect(container.registration.unregister).toHaveBeenCalled();
  });

  it("refreshes the worker instead of unregistering after rapid reloads", async () => {
    vi.stubGlobal("caches", { keys: () => Promise.resolve([]), delete: vi.fn() });
    const { mod, container } = await load(null);
    await mod.clearServiceWorkerCaches({ unregister: false });
    expect(container.registration.update).toHaveBeenCalled();
    expect(container.registration.unregister).not.toHaveBeenCalled();
  });
});

const SETTLE_DELAY_MS = 3000;

export function whenSettled(task: () => void, delay = SETTLE_DELAY_MS): () => void {
  let timer: number | undefined;
  let idle: number | undefined;
  const run = () => {
    timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") {
        idle = window.requestIdleCallback(task, { timeout: 2000 });
      } else {
        task();
      }
    }, delay);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    window.removeEventListener("load", run);
    window.clearTimeout(timer);
    if (idle !== undefined) window.cancelIdleCallback(idle);
  };
}

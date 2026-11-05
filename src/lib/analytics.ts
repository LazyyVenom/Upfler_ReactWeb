import posthog from "posthog-js";

const KEY = import.meta.env.VITE_POSTHOG_KEY ?? "phc_v7Z9LqjgmfqeSzQrqzFoU2nW8aa2Rdaf958hHvGqzmxj";
const HOST = import.meta.env.VITE_POSTHOG_HOST ?? "https://us.i.posthog.com";

let enabled = false;

function safe(fn: () => void) {
  try {
    fn();
  } catch {
    return;
  }
}

export function initAnalytics() {
  if (enabled || !KEY) return;
  safe(() => {
    posthog.init(KEY, {
      api_host: HOST,
      person_profiles: "identified_only",
      capture_pageview: "history_change",
      capture_pageleave: true,
      autocapture: true,
      capture_exceptions: true,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: ".ph-no-capture",
      },
    });
    posthog.register({
      environment: import.meta.env.MODE === "production" ? "production" : "development",
      platform: "web",
    });
    enabled = true;
  });
}

export function identifyUser(userId: string, username?: string | null) {
  if (!enabled) return;
  safe(() => {
    posthog.identify(userId, username ? { username } : undefined);
  });
}

export function resetAnalytics() {
  if (!enabled) return;
  safe(() => posthog.reset());
}

export function track(event: string, properties?: Record<string, unknown>) {
  if (!enabled) return;
  safe(() => posthog.capture(event, properties));
}

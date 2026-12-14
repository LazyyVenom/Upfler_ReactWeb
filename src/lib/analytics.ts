import type { CaptureResult, PostHog, Properties, SessionRecordingOptions } from "posthog-js";
import { whenSettled } from "@/shared/utils/whenSettled";
import type { AnalyticsEventName, AnalyticsEvents } from "@/lib/analyticsEvents";

const KEY = import.meta.env.VITE_POSTHOG_KEY ?? "phc_v7Z9LqjgmfqeSzQrqzFoU2nW8aa2Rdaf958hHvGqzmxj";
const HOST = import.meta.env.VITE_POSTHOG_HOST ?? "https://us.i.posthog.com";
const APP_VERSION = import.meta.env.VITE_APP_VERSION || __APP_VERSION__;

const SENSITIVE_PARAMS = ["access_token", "refresh_token", "code", "token", "id_token", "state"];
const URL_KEY = /url|referrer|pathname/i;
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const ROUTES: [RegExp, string][] = [
  [/^\/u\/[^/]+\/(followers|following)(?=\/|$)/, "/u/:username/$1"],
  [/^\/u\/[^/]+\/h\/[^/]+(?=\/|$)/, "/u/:username/h/:id"],
  [/^\/u\/[^/]+(?=\/|$)/, "/u/:username"],
  [/^\/p\/[^/]+(?=\/|$)/, "/p/:id"],
  [/^\/habits\/(?!create(?=\/|$))[^/]+(?=\/|$)/, "/habits/:id"],
  [/^\/l\/[^/]+(?=\/|$)/, "/l/:id"],
];

const MAX_QUEUED = 200;

let enabled = false;
let client: PostHog | null = null;
let loadStarted = false;
let queue: ((posthog: PostHog) => void)[] = [];
const reported = new WeakSet<object>();

function safe(fn: () => void) {
  try {
    fn();
  } catch {
    return;
  }
}

export function routePattern(pathname: string): string {
  let path = pathname.replace(UUID, ":id");
  for (const [pattern, replacement] of ROUTES) {
    if (pattern.test(path)) {
      path = path.replace(pattern, replacement);
      break;
    }
  }
  return path;
}

function sanitizeUrl(value: string): string {
  const absolute = /^https?:\/\//i.test(value);
  if (!absolute && !value.startsWith("/")) return value;
  try {
    const url = new URL(value, window.location.origin);
    url.hash = "";
    SENSITIVE_PARAMS.forEach((param) => url.searchParams.delete(param));
    url.pathname = routePattern(url.pathname);
    if (absolute) return url.toString().replace(/%3A/gi, ":");
    return `${url.pathname}${url.search}`.replace(/%3A/gi, ":");
  } catch {
    return value.split(/[?#]/)[0];
  }
}

function sanitizeProps(props: Properties | undefined) {
  if (!props) return;
  for (const key of Object.keys(props)) {
    const value: unknown = props[key];
    if (typeof value === "string" && URL_KEY.test(key)) props[key] = sanitizeUrl(value);
  }
  const chain: unknown = props.$elements_chain;
  if (typeof chain === "string") {
    props.$elements_chain = chain.replace(/href="([^"]*)"/g, (_, href: string) => `href="${sanitizeUrl(href)}"`);
  }
  const elements: unknown = props.$elements;
  if (Array.isArray(elements)) {
    elements.forEach((el: unknown) => {
      if (el && typeof el === "object") sanitizeProps(el as Properties);
    });
  }
}

function beforeSend(result: CaptureResult | null): CaptureResult | null {
  if (!result) return result;
  try {
    sanitizeProps(result.properties);
    sanitizeProps(result.$set);
    sanitizeProps(result.$set_once);
    return result;
  } catch {
    return null;
  }
}

export type AppEnvironment = "production" | "test" | "development";

const APP_ENVIRONMENTS: readonly AppEnvironment[] = ["production", "test", "development"];

function isAppEnvironment(value: string): value is AppEnvironment {
  return (APP_ENVIRONMENTS as readonly string[]).includes(value);
}

export function resolveEnvironment(configured: string | undefined, hostname: string): AppEnvironment {
  const value = configured?.trim().toLowerCase() ?? "";
  if (isAppEnvironment(value)) return value;
  const host = hostname.toLowerCase();
  if (host === "upfler.com" || host.endsWith(".upfler.com")) return "production";
  return "development";
}

const MASKED_ATTRIBUTES = new Set([
  "alt",
  "title",
  "aria-label",
  "aria-description",
  "aria-valuetext",
  "placeholder",
  "value",
  "content",
  "label",
]);
const SOURCE_ATTRIBUTES = new Set(["src", "srcset", "poster"]);
const LINK_ATTRIBUTES = new Set(["href", "xlink:href", "action"]);

function isLocalPath(value: string): boolean {
  return value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\");
}

export function maskReplayAttribute(name: string, value: string): string {
  const key = name.toLowerCase();
  if (MASKED_ATTRIBUTES.has(key) || key.startsWith("data-")) return value ? "*" : value;
  if (SOURCE_ATTRIBUTES.has(key)) return isLocalPath(value) ? value.split(/[?#]/)[0] : "";
  if (LINK_ATTRIBUTES.has(key)) {
    if (value.startsWith("#")) return "#";
    return isLocalPath(value) ? routePattern(value.split(/[?#]/)[0]) : "";
  }
  return value;
}

export const REPLAY_MASKING = {
  maskAllInputs: true,
  maskTextSelector: "*",
  blockSelector: "[data-replay-block]",
  maskAttributeFn: maskReplayAttribute,
} satisfies SessionRecordingOptions;

function run(fn: (posthog: PostHog) => void) {
  if (!enabled) return;
  if (client) {
    const posthog = client;
    safe(() => fn(posthog));
    return;
  }
  if (queue.length < MAX_QUEUED) queue.push(fn);
}

function flush(posthog: PostHog) {
  client = posthog;
  const pending = queue;
  queue = [];
  pending.forEach((fn) => safe(() => fn(posthog)));
}

function loadPosthog() {
  if (loadStarted) return;
  loadStarted = true;
  import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(KEY, {
        api_host: HOST,
        person_profiles: "identified_only",
        capture_pageview: "history_change",
        capture_pageleave: true,
        autocapture: true,
        capture_exceptions: true,
        disable_capture_url_hashes: true,
        mask_all_text: true,
        disable_surveys: true,
        capture_dead_clicks: false,
        disable_session_recording: true,
        before_send: beforeSend,
        session_recording: REPLAY_MASKING,
      });
      posthog.register({
        environment: resolveEnvironment(import.meta.env.VITE_APP_ENV, window.location.hostname),
        platform: "web",
        app_version: APP_VERSION,
      });
      flush(posthog);
      scheduleRecording(posthog);
    })
    .catch(() => {
      enabled = false;
      queue = [];
    });
}

const INTERACTIONS = ["pointerdown", "keydown", "scroll"] as const;
const RECORDING_IDLE_DELAY_MS = 4000;

function scheduleRecording(posthog: PostHog) {
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    window.clearTimeout(timer);
    INTERACTIONS.forEach((type) => window.removeEventListener(type, start, true));
    safe(() => posthog.startSessionRecording());
  };
  INTERACTIONS.forEach((type) => window.addEventListener(type, start, { capture: true, passive: true, once: true }));
  const timer = window.setTimeout(() => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(start, { timeout: 2000 });
    else start();
  }, RECORDING_IDLE_DELAY_MS);
}

function scheduleLoad() {
  whenSettled(loadPosthog);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.visibilityState === "hidden") loadPosthog();
    },
    { once: true },
  );
}

export function initAnalytics() {
  if (enabled || !KEY) return;
  enabled = true;
  safe(scheduleLoad);
}

export function identifyUser(userId: string, username?: string | null) {
  run((posthog) => posthog.identify(userId, username ? { username } : undefined));
}

export function resetAnalytics() {
  run((posthog) => {
    if (posthog.get_property("$user_state") === "identified") posthog.reset();
  });
}

export function track<E extends AnalyticsEventName>(
  event: E,
  ...args: AnalyticsEvents[E] extends Record<string, never> ? [] : [AnalyticsEvents[E]]
) {
  const timestamp = new Date();
  run((posthog) => {
    posthog.capture(event, args[0], { timestamp });
  });
}

export function reportError(error: unknown, context?: Record<string, string | number | boolean | null>) {
  if (!enabled) return;
  if (error && typeof error === "object") {
    if (reported.has(error)) return;
    reported.add(error);
  }
  run((posthog) => posthog.captureException(error, context));
}

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export type FullscreenMode = "native" | "fallback";

interface WebkitDocument {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface WebkitElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function webkitDocument() {
  return document as Document & WebkitDocument;
}

export function currentFullscreenElement(): Element | null {
  return document.fullscreenElement ?? webkitDocument().webkitFullscreenElement ?? null;
}

export function supportsNativeFullscreen(el: HTMLElement): boolean {
  const webkit = el as HTMLElement & WebkitElement;
  return (
    (document.fullscreenEnabled === true && typeof el.requestFullscreen === "function") ||
    (webkitDocument().webkitFullscreenEnabled === true &&
      typeof webkit.webkitRequestFullscreen === "function")
  );
}

async function requestNative(el: HTMLElement): Promise<boolean> {
  if (!supportsNativeFullscreen(el)) return false;
  try {
    if (document.fullscreenEnabled && el.requestFullscreen) {
      await el.requestFullscreen({ navigationUI: "hide" });
    } else {
      await (el as HTMLElement & WebkitElement).webkitRequestFullscreen?.();
    }
    return currentFullscreenElement() === el;
  } catch {
    return false;
  }
}

function exitNative() {
  const doc = webkitDocument();
  try {
    if (document.exitFullscreen && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else if (doc.webkitExitFullscreen && doc.webkitFullscreenElement) {
      void Promise.resolve(doc.webkitExitFullscreen()).catch(() => undefined);
    }
  } catch {
    return;
  }
}

export function useFullscreen<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [mode, setMode] = useState<FullscreenMode | null>(null);
  const active = mode !== null;

  const exit = useCallback(() => {
    if (ref.current && currentFullscreenElement() === ref.current) exitNative();
    setMode(null);
  }, []);

  const enter = useCallback(() => {
    flushSync(() => setMode("fallback"));
    const el = ref.current;
    if (!el) return;
    void requestNative(el).then((ok) => {
      if (ok) setMode((current) => (current ? "native" : current));
    });
  }, []);

  useEffect(() => {
    if (!active) return;
    const onChange = () => {
      const el = ref.current;
      const fullscreenEl = currentFullscreenElement();
      setMode((current) => {
        if (el && fullscreenEl === el) return "native";
        return current === "native" ? null : current;
      });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") exit();
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
      document.removeEventListener("keydown", onKey);
    };
  }, [active, exit]);

  useEffect(() => {
    if (mode !== "fallback") return;
    const root = document.documentElement;
    const { overflow } = root.style;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
    };
  }, [mode]);

  return { ref, mode, active, enter, exit };
}

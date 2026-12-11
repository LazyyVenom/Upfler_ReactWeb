import { Component, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { useToastStore } from "@/shared/store/toastStore";
import { useOnlineStatus } from "@/shared/components/Failure/useOnlineStatus";
import { useAppUpdate } from "@/shared/components/UpdatePrompt/useAppUpdate";
import { lazyPage } from "@/shared/utils/lazyPage";
import { whenSettled } from "@/shared/utils/whenSettled";

const ToastViewport = lazyPage(() =>
  import("@/shared/components/Toast/ToastViewport").then((m) => ({ default: m.ToastViewport })),
);
const OfflineBanner = lazyPage(() => import("@/shared/components/Failure/OfflineBanner"));
const UpdatePrompt = lazyPage(() => import("@/shared/components/UpdatePrompt/UpdatePrompt"));

const RETRY_DELAY_MS = 5000;
const MAX_RETRIES = 5;

class Quiet extends Component<
  { children: ReactNode; resetKey: number; onError: () => void },
  { failed: boolean; resetKey: number }
> {
  state = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(
    props: { resetKey: number },
    state: { failed: boolean; resetKey: number },
  ) {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Overlay({
  active,
  retryOn,
  preload,
  children,
}: {
  active: boolean;
  retryOn: boolean;
  preload: () => Promise<unknown>;
  children: ReactNode;
}) {
  const [attempt, setAttempt] = useState(0);
  const [failures, setFailures] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => {
      clearTimeout(timer);
      preload().then(
        () => {
          if (!cancelled) setAttempt((n) => n + 1);
        },
        () => {
          if (!cancelled) timer = setTimeout(load, RETRY_DELAY_MS);
        },
      );
    };
    const failed = failures > 0 && failures <= MAX_RETRIES;
    if (retryOn || failed) {
      timer = setTimeout(load, failed ? RETRY_DELAY_MS : 0);
    }
    window.addEventListener("online", load);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("online", load);
    };
  }, [retryOn, failures, preload]);

  const handleError = useCallback(() => setFailures((n) => n + 1), []);

  if (!active) return null;
  return (
    <Quiet resetKey={attempt} onError={handleError}>
      <Suspense fallback={null}>{children}</Suspense>
    </Quiet>
  );
}

function useLatch(active: boolean): boolean {
  const [latched, setLatched] = useState(active);
  if (active && !latched) setLatched(true);
  return latched || active;
}

export function AppOverlays() {
  const toastsShowing = useToastStore((s) => s.toasts.length > 0);
  const hasToasts = useLatch(toastsShowing);
  const online = useOnlineStatus();
  const wentOffline = useLatch(!online);
  const updateAvailable = useAppUpdate();

  useEffect(
    () =>
      whenSettled(() => {
        void ToastViewport.preload().catch(() => undefined);
        void OfflineBanner.preload().catch(() => undefined);
      }),
    [],
  );

  return (
    <>
      <Overlay active={hasToasts} retryOn={toastsShowing} preload={ToastViewport.preload}>
        <ToastViewport />
      </Overlay>
      <Overlay active={wentOffline} retryOn={!online} preload={OfflineBanner.preload}>
        <OfflineBanner />
      </Overlay>
      <Overlay active={updateAvailable} retryOn={updateAvailable} preload={UpdatePrompt.preload}>
        <UpdatePrompt />
      </Overlay>
    </>
  );
}

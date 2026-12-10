import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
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

class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useLatch(active: boolean): boolean {
  const [latched, setLatched] = useState(active);
  if (active && !latched) setLatched(true);
  return latched || active;
}

export function AppOverlays() {
  const hasToasts = useLatch(useToastStore((s) => s.toasts.length > 0));
  const wentOffline = useLatch(!useOnlineStatus());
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
    <Quiet>
      <Suspense fallback={null}>
        {hasToasts && <ToastViewport />}
        {wentOffline && <OfflineBanner />}
        {updateAvailable && <UpdatePrompt />}
      </Suspense>
    </Quiet>
  );
}

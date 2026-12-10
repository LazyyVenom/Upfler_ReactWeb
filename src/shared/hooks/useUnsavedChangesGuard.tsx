import { useEffect } from "react";
import { useBlocker } from "react-router-dom";
import ConfirmDialog from "@/shared/components/ConfirmDialog/ConfirmDialog";

export function useUnsavedChangesGuard(dirty: boolean) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    if (blocker.state === "blocked" && !dirty) blocker.reset();
  }, [blocker, dirty]);

  return blocker.state === "blocked" ? (
    <ConfirmDialog
      title="Discard unsaved changes?"
      description="You have changes on this page that haven't been saved."
      confirmLabel="Discard"
      onConfirm={() => blocker.proceed()}
      onClose={() => blocker.reset()}
    />
  ) : null;
}

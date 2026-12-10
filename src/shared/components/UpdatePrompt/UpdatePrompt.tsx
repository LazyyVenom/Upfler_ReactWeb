import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FiRefreshCw, FiX } from "react-icons/fi";
import { track } from "@/lib/analytics";
import { applyUpdate } from "@/core/sw/serviceWorker";
import { useAppUpdate } from "./useAppUpdate";

export function UpdatePrompt() {
  const available = useAppUpdate();
  const reduce = useReducedMotion();
  const [dismissed, setDismissed] = useState(false);
  const visible = available && !dismissed;

  const update = () => {
    track("app_update_accepted");
    void applyUpdate();
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[105] flex justify-center px-3">
      <AnimatePresence>
        {visible && (
          <motion.div
            role="alertdialog"
            aria-live="polite"
            aria-label="Update available"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto w-full max-w-sm flex items-center gap-3 rounded-2xl border border-ui-border bg-ui-surface-raised/95 backdrop-blur-xl pl-4 pr-2 py-2.5 shadow-2xl"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ui-accent-muted text-ui-accent">
              <FiRefreshCw className="h-4 w-4" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ui-text-heading leading-tight">New version available</p>
              <p className="text-xs text-ui-text-muted leading-tight mt-0.5 truncate">Reload to get the latest UpFler.</p>
            </div>
            <button
              type="button"
              onClick={update}
              className="shrink-0 rounded-xl bg-ui-bold text-ui-text-inverse px-3.5 py-2 text-xs font-semibold hover:opacity-90 active:scale-[0.97] transition cursor-pointer"
            >
              Update
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss"
              className="shrink-0 p-2 rounded-xl text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
            >
              <FiX className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default UpdatePrompt;

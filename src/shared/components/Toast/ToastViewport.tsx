import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TOAST_DURATION_MS, useToastStore } from "@/shared/store/toastStore";
import { Toast } from "./Toast";

function useAutoDismiss(id: string) {
  const dismiss = useToastStore((s) => s.dismiss);
  useEffect(() => {
    const timer = setTimeout(() => dismiss(id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [id, dismiss]);
}

function ToastEntry({ id, icon, text }: { id: string; icon?: React.ReactNode; text: string }) {
  useAutoDismiss(id);
  return <Toast icon={icon} text={text} />;
}

export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div className="pointer-events-none fixed bottom-above-tabbar right-4 lg:bottom-4 z-[100] flex flex-col items-end gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
          >
            <ToastEntry id={toast.id} icon={toast.icon} text={toast.text} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

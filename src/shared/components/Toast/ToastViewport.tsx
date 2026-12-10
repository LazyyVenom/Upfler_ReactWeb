import { AnimatePresence, motion } from "motion/react";
import { useToastStore } from "@/shared/store/toastStore";
import { Toast } from "./Toast";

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
            <Toast icon={toast.icon} text={toast.text} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

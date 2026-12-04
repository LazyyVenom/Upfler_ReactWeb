import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FiWifi, FiWifiOff } from "react-icons/fi";
import { useOnlineStatus } from "./useOnlineStatus";

export function OfflineBanner() {
  const online = useOnlineStatus();
  const reduce = useReducedMotion();
  const [backOnline, setBackOnline] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const onOnline = () => {
      window.clearTimeout(timer);
      setBackOnline(true);
      timer = window.setTimeout(() => setBackOnline(false), 2400);
    };
    const onOffline = () => {
      window.clearTimeout(timer);
      setBackOnline(false);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const visible = !online || backOnline;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[110] flex justify-center px-3">
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={online ? "online" : "offline"}
            role="status"
            aria-live="polite"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-ui-bold text-ui-text-inverse px-4 py-2 text-xs font-semibold shadow-lg"
          >
            {online ? <FiWifi className="w-3.5 h-3.5 shrink-0" /> : <FiWifiOff className="w-3.5 h-3.5 shrink-0" />}
            <span>{online ? "Back online" : "You're offline — we'll retry when you're back"}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default OfflineBanner;

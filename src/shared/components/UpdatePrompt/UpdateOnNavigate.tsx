import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { applyUpdate, shouldForceUpdate } from "@/core/sw/serviceWorker";

export function UpdateOnNavigate() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (shouldForceUpdate()) void applyUpdate();
  }, [pathname]);

  return null;
}

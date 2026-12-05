import { useEffect } from "react";
import { track } from "@/lib/analytics";
import type { FailureShownKind } from "@/lib/analyticsEvents";
import type { FailureKind } from "./failureKind";

const SHOWN_KIND: Record<FailureKind, FailureShownKind> = {
  notFound: "not_found",
  server: "server",
  offline: "offline",
  rateLimited: "rate_limited",
  crash: "crash",
  update: "update",
};

export function useFailureShown(kind: FailureKind) {
  useEffect(() => {
    track("failure_shown", { kind: SHOWN_KIND[kind] });
  }, [kind]);
}

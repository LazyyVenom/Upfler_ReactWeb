import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useThemeStore } from "@/shared/store/themeStore";
import { FailureActions, type FailureAction } from "./FailureActions";
import { defaultFailureActions } from "./defaultFailureActions";
import { FailurePet } from "./FailurePet";
import { FAILURE_COPY } from "./failureCopy";
import type { FailureKind } from "./failureKind";
import { useRetryOnReconnect } from "./useOnlineStatus";
import { useFailureShown } from "./useFailureShown";

export type FailureViewVariant = "page" | "panel" | "bare";

interface FailureViewProps {
  kind: FailureKind;
  title?: string;
  body?: string;
  onRetry?: () => void;
  actions?: FailureAction[];
  variant?: FailureViewVariant;
}

const SHELL: Record<FailureViewVariant, string> = {
  page: "landing-mono min-h-dvh w-full bg-ui-base",
  panel: "flex-1 w-full min-h-[420px] rounded-2xl border border-ui-border bg-ui-surface",
  bare: "w-full min-h-[360px]",
};

export function FailureView({
  kind,
  title,
  body,
  onRetry,
  actions,
  variant = "page",
}: FailureViewProps) {
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const theme = useThemeStore((s) => s.theme);
  const reduce = useReducedMotion();
  useRetryOnReconnect(kind === "offline" || kind === "server" ? onRetry : undefined);
  useFailureShown(kind);
  const copy = FAILURE_COPY[kind];
  const page = variant === "page";
  const resolved = actions ?? defaultFailureActions(kind, isLoggedIn, onRetry);

  return (
    <div
      role={kind === "notFound" ? undefined : "alert"}
      className={`relative overflow-hidden text-ui-text flex flex-col ${SHELL[variant]}`}
    >
      {kind === "notFound" && (
        <>
          <title>Page not found · UpFler</title>
          <meta name="robots" content="noindex" />
        </>
      )}
      {page && (
        <header className="relative z-10 w-full flex items-center px-5 sm:px-8 py-5">
          <Link to={isLoggedIn ? "/home" : "/"} className="flex items-center gap-2 group">
            <img
              src={theme === "dark" ? upflerIconLight : upflerIconDark}
              alt="UpFler Logo"
              width={22}
              height={22}
              className="rounded-md"
            />
            <span className="font-extrabold tracking-wide text-sm text-ui-text-heading">
              UpFler
            </span>
          </Link>
        </header>
      )}
      {copy.code && (
        <span
          aria-hidden="true"
          className={`pointer-events-none select-none absolute left-1/2 -translate-x-1/2 font-black tracking-tighter leading-none text-ui-text opacity-[0.045] ${page ? "top-1/2 -translate-y-1/2 text-[clamp(9rem,34vw,26rem)]" : "top-1/2 -translate-y-1/2 text-[clamp(7rem,22vw,14rem)]"}`}
        >
          {copy.code}
        </span>
      )}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={`relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-5 px-6 ${page ? "pb-20" : "py-10"}`}
      >
        <FailurePet kind={kind} size={page ? 144 : 112} />
        <div className="flex flex-col items-center gap-2 max-w-sm">
          <h1 className={`font-bold tracking-tight text-ui-text-heading ${page ? "text-2xl sm:text-3xl" : "text-xl"}`}>
            {title ?? copy.title}
          </h1>
          <p className="text-sm text-ui-text-muted leading-relaxed">{body ?? copy.body}</p>
        </div>
        <FailureActions actions={resolved} />
      </motion.div>
    </div>
  );
}

export default FailureView;

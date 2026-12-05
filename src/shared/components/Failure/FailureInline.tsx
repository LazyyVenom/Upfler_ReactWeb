import { FailurePet } from "./FailurePet";
import { FailureActions, type FailureAction } from "./FailureActions";
import { FAILURE_COPY } from "./failureCopy";
import { failureKindFromError, type FailureKind } from "./failureKind";
import { useRetryOnReconnect } from "./useOnlineStatus";
import { useFailureShown } from "./useFailureShown";

interface FailureInlineProps {
  kind?: FailureKind;
  error?: unknown;
  title?: string;
  body?: string;
  onRetry?: () => void;
  actions?: FailureAction[];
  compact?: boolean;
  bordered?: boolean;
  className?: string;
}

export function FailureInline({
  kind,
  error,
  title,
  body,
  onRetry,
  actions,
  compact = false,
  bordered = false,
  className = "",
}: FailureInlineProps) {
  const resolvedKind = kind ?? failureKindFromError(error);
  useRetryOnReconnect(onRetry);
  useFailureShown(resolvedKind);
  const copy = FAILURE_COPY[resolvedKind];
  const resolvedActions =
    actions ?? (onRetry ? [{ label: "Try again", onClick: onRetry, primary: !compact }] : []);
  const frame = bordered ? "rounded-2xl border border-dashed border-ui-border" : "";

  if (compact) {
    return (
      <div
        role="alert"
        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left ${frame} ${className}`}
      >
        <FailurePet kind={resolvedKind} size={40} />
        <div className="flex-1 min-w-0 flex flex-col">
          <span className="text-xs font-semibold text-ui-text-heading truncate">
            {title ?? copy.title}
          </span>
          {body && <span className="text-[11px] text-ui-text-muted truncate">{body}</span>}
        </div>
        <FailureActions actions={resolvedActions} size="sm" />
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`w-full flex flex-col items-center justify-center gap-3 px-6 py-8 text-center ${frame} ${className}`}
    >
      <FailurePet kind={resolvedKind} size={72} />
      <div className="flex flex-col items-center gap-1 max-w-xs">
        <span className="text-sm font-semibold text-ui-text-heading">{title ?? copy.title}</span>
        <span className="text-xs text-ui-text-muted leading-relaxed">{body ?? copy.body}</span>
      </div>
      <FailureActions actions={resolvedActions} size="sm" />
    </div>
  );
}

export default FailureInline;

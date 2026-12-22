import { FailurePet } from "./FailurePet";
import { FailureActions } from "./FailureActions";
import { FAILURE_COPY } from "./failureCopy";
import { failureKindFromError, type FailureKind } from "./failureKind";
import { useRetryOnReconnect } from "./useOnlineStatus";
import { useFailureShown } from "./useFailureShown";

interface FailureInlineProps {
  kind?: FailureKind;
  error?: unknown;
  title?: string;
  onRetry?: () => void;
  compact?: boolean;
  bordered?: boolean;
  className?: string;
}

export function FailureInline({
  kind,
  error,
  title,
  onRetry,
  compact = false,
  bordered = false,
  className = "",
}: FailureInlineProps) {
  const resolvedKind = kind ?? failureKindFromError(error);
  useRetryOnReconnect(onRetry);
  useFailureShown(resolvedKind);
  const copy = FAILURE_COPY[resolvedKind];
  const actions = onRetry ? [{ label: "Try again", onClick: onRetry, primary: !compact }] : [];
  const frame = bordered ? "rounded-2xl border border-dashed border-ui-border" : "";

  if (compact) {
    return (
      <div
        role="alert"
        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left ${frame} ${className}`}
      >
        <FailurePet kind={resolvedKind} size={40} />
        <span className="flex-1 min-w-0 text-xs font-semibold text-ui-text-heading truncate">
          {title ?? copy.title}
        </span>
        <FailureActions actions={actions} size="sm" />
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
        <span className="text-xs text-ui-text-muted leading-relaxed">{copy.body}</span>
      </div>
      <FailureActions actions={actions} size="sm" />
    </div>
  );
}

export default FailureInline;

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";

interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;
  headerClassName?: string;
  showCloseButton?: boolean;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function Modal({
  onClose,
  children,
  className = "",
  title,
  description,
  icon,
  headerAction,
  headerClassName = "mb-5",
  showCloseButton = true,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable =
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus();
    };
  }, []);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ui-scrim p-4 sm:p-6 overflow-y-auto"
      onClick={handleOverlayClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`bg-ui-surface p-6 sm:p-7 rounded-2xl border border-ui-border shadow-2xl relative transition-all max-h-[90vh] overflow-y-auto ${className}`}
      >
        <div className={`flex items-center gap-3 text-left ${headerClassName}`}>
          {icon && <div className="shrink-0">{icon}</div>}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h2
                id={titleId}
                className="flex-1 min-w-0 text-lg font-bold leading-snug text-ui-text-heading line-clamp-2 break-words"
              >
                {title}
              </h2>
              {headerAction && (
                <div className="shrink-0 flex items-center gap-1.5">
                  {headerAction}
                </div>
              )}
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="shrink-0 -my-1 -mr-2 p-2 text-ui-text-muted hover:text-ui-text hover:bg-ui-hover rounded-xl transition-colors cursor-pointer"
                >
                  <IoClose size={20} />
                </button>
              )}
            </div>
            {description && (
              <p id={descriptionId} className="text-xs text-ui-text-muted mt-1">
                {description}
              </p>
            )}
          </div>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;

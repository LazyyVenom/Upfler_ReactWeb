import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IoClose } from "react-icons/io5";
import { ModalCloseContext } from "@/shared/components/Modal/modalClose";

interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;
  headerClassName?: string;
  focusField?: boolean;
}

const SHEET_EXIT_MS = 200;

function animatesAsSheet() {
  return (
    window.matchMedia("(max-width: 639.98px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const FIELD =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([disabled]), textarea:not([disabled])';

function focusInitial(dialog: HTMLElement | null, focusField: boolean) {
  if (!dialog || dialog.contains(document.activeElement)) return;
  const field = focusField ? dialog.querySelector<HTMLInputElement>(FIELD) : null;
  (field ?? dialog).focus({ preventScroll: true });
  if (field?.type === "number") field.select();
}

function Modal({
  onClose,
  children,
  className = "",
  title,
  description,
  icon,
  headerAction,
  headerClassName = "mb-5",
  focusField = true,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const focusFieldRef = useRef(focusField);
  const titleId = useId();
  const descriptionId = useId();
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    if (!animatesAsSheet()) {
      onCloseRef.current();
      return;
    }
    closingRef.current = true;
    setClosing(true);
  }, []);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => onCloseRef.current(), SHEET_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        requestClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable =
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && [first, dialogRef.current].includes(document.activeElement as HTMLElement)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    focusInitial(dialogRef.current, focusFieldRef.current);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [requestClose]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) requestClose();
  };

  return createPortal(
    <ModalCloseContext.Provider value={requestClose}>
      <div
        className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ui-scrim sm:p-6 overflow-hidden sm:overflow-y-auto overscroll-contain ${closing ? "max-sm:animate-[scrimOut_200ms_ease-in_forwards]" : "max-sm:animate-[scrimIn_240ms_ease-out]"}`}
        onClick={handleOverlayClick}
      >
        <div
          ref={dialogRef}
          role="dialog"
          tabIndex={-1}
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          className={`outline-hidden bg-ui-surface max-sm:w-full px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-7 rounded-t-3xl sm:rounded-2xl border border-b-0 sm:border-b border-ui-border shadow-2xl relative max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto overscroll-contain ${closing ? "animate-[sheetDown_200ms_cubic-bezier(0.4,0,1,1)_forwards]" : "animate-[sheetUp_240ms_cubic-bezier(0.22,1,0.36,1)]"} sm:animate-none ${className}`}
        >
          <div
            aria-hidden="true"
            className="sm:hidden mx-auto mb-3 h-1 w-10 rounded-full bg-ui-border-bold"
          />
          <div
            className={`flex items-center gap-3 text-left ${headerClassName}`}
          >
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
                <button
                  type="button"
                  onClick={requestClose}
                  aria-label="Close dialog"
                  className="shrink-0 -my-2 -mr-3 p-3 text-ui-text-muted hover:text-ui-text hover:bg-ui-hover rounded-xl transition-colors cursor-pointer"
                >
                  <IoClose size={20} />
                </button>
              </div>
              {description && (
                <p
                  id={descriptionId}
                  className="text-xs text-ui-text-muted mt-1"
                >
                  {description}
                </p>
              )}
            </div>
          </div>
          {children}
        </div>
      </div>
    </ModalCloseContext.Provider>,
    document.body,
  );
}

export default Modal;

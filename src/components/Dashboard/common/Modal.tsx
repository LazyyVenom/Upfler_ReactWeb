import { useEffect } from "react";

interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

function Modal({ onClose, children, className = "" }: ModalProps) {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
    >
      <div
        className={`bg-white dark:bg-zinc-800 p-8 rounded-lg min-w-75 text-center border-2 dark:border-zinc-600 border-amber-300 ${className}`}
      >
        {children}
        <button
          onClick={onClose}
          className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default Modal;
import Modal from "@/shared/components/Modal/Modal";
import { Button } from "@/shared/components/Button";

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  busy?: boolean;
}

function ConfirmDialog({
  title,
  confirmLabel,
  onConfirm,
  onClose,
  busy = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      onClose={onClose}
      label={title}
      showCloseButton={false}
      className="max-w-sm w-full text-left"
    >
      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-semibold text-ui-text-heading">{title}</h3>
        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={busy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;

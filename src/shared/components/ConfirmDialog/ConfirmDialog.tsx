import Modal from "@/shared/components/Modal/Modal";
import { useModalClose } from "@/shared/components/Modal/modalClose";
import { Button } from "@/shared/components/Button";

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  busy?: boolean;
  description?: string;
}

function ConfirmDialog({
  title,
  confirmLabel,
  onConfirm,
  onClose,
  busy = false,
  description,
}: ConfirmDialogProps) {
  return (
    <Modal
      onClose={onClose}
      title={title}
      description={description}
      headerClassName="mb-4"
      className="max-w-sm w-full text-left"
    >
      <div className="flex items-center justify-end gap-2">
        <CancelButton onClose={onClose} />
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
    </Modal>
  );
}

export default ConfirmDialog;

function CancelButton({ onClose }: { onClose: () => void }) {
  const close = useModalClose(onClose);
  return (
    <Button type="button" variant="outline" size="sm" onClick={close}>
      Cancel
    </Button>
  );
}

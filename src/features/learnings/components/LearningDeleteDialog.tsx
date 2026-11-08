import ConfirmDialog from "@/shared/components/ConfirmDialog/ConfirmDialog";

interface LearningDeleteDialogProps {
  title: string;
  onConfirm: () => void;
  onClose: () => void;
  busy?: boolean;
}

function LearningDeleteDialog({
  title,
  onConfirm,
  onClose,
  busy,
}: LearningDeleteDialogProps) {
  return (
    <ConfirmDialog
      title={`Delete "${title}"?`}
      confirmLabel="Delete"
      onConfirm={onConfirm}
      onClose={onClose}
      busy={busy}
    />
  );
}

export default LearningDeleteDialog;

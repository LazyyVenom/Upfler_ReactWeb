import { FaPen, FaTrash } from "react-icons/fa";

interface LearningActionsProps {
  onEdit: () => void;
  onDelete: () => void;
}

function LearningActions({ onEdit, onDelete }: LearningActionsProps) {
  return (
    <div className="flex items-center gap-0.5 shrink-0 max-lg:-my-2.5 max-lg:-mr-2.5">
      <button
        type="button"
        onClick={onEdit}
        className="size-10 flex items-center justify-center lg:size-auto lg:p-1.5 text-ui-text-muted hover:text-ui-text hover:bg-ui-hover rounded-lg transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
        title="Edit learning"
      >
        <FaPen size={11} />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="size-10 flex items-center justify-center lg:size-auto lg:p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover rounded-lg transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
        title="Delete learning"
      >
        <FaTrash size={11} />
      </button>
    </div>
  );
}

export default LearningActions;

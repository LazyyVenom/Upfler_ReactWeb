interface LearningTakeawayProps {
  takeaway?: string | null;
  clamp?: boolean;
}

function LearningTakeaway({ takeaway, clamp = false }: LearningTakeawayProps) {
  if (!takeaway?.trim()) return null;
  return (
    <p
      className={`ph-no-capture text-xs sm:text-sm text-ui-text-secondary leading-relaxed whitespace-pre-wrap italic pl-3 border-l-2 border-ui-border-bold ${clamp ? "line-clamp-3" : ""}`}
    >
      "{takeaway}"
    </p>
  );
}

export default LearningTakeaway;

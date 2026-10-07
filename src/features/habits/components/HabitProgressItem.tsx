import { createElement, type FC } from "react";
import type { PublishingType } from "@/shared/types/publishing_types";
import { StreakBadge, PublishingTypeBadge } from "@/shared/components/Badge";
import { CardItem } from "@/shared/components/Card";
import { ProgressCapsule } from "@/shared/components/Progress";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { FaCheck } from "react-icons/fa";

export interface HabitProgressItemProps {
  template_id?: string;
  name: string;
  value: number;
  target_value: number;
  unit_abbreviation: string;
  streak?: number | null;
  publishing_type?: PublishingType | null;
  className?: string;
  showIcon?: boolean;
}

export const HabitProgressItem: FC<HabitProgressItemProps> = ({
  template_id,
  name,
  value,
  target_value,
  unit_abbreviation,
  streak,
  publishing_type,
  className = "",
  showIcon = true,
}) => {
  const percent =
    target_value > 0
      ? Math.min(Math.round((value / target_value) * 100), 100)
      : 0;
  const isCompleted = percent >= 100;

  return (
    <CardItem
      to={template_id ? `/habits?highlight=${template_id}#habit-${template_id}` : undefined}
      variant={isCompleted ? "completed" : "default"}
      className={`flex flex-col gap-1.5 ${className}`}
    >
      {/* Top Row: Habit Name (maximally expanded) & Badges */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          {showIcon &&
            createElement(getHabitIconComponent(name), {
              size: 12,
              className:
                "shrink-0 text-ui-text-muted group-hover:text-ui-accent transition-colors",
            })}
          <span
            className="text-xs font-semibold truncate transition-colors text-ui-text group-hover:text-ui-accent"
            title={name}
          >
            {name}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {streak !== undefined && streak !== null && streak > 0 && (
            <StreakBadge streak={streak} size="xs" />
          )}
          {publishing_type && (
            <PublishingTypeBadge publishing_type={publishing_type} />
          )}
        </div>
      </div>

      {/* Bottom Row: Slim Progress Track + Numerical Stats */}
      <div className="flex items-center gap-2.5">
        <div className="flex-1">
          <ProgressCapsule value={value} max={target_value} size="xs" />
        </div>

        {/* Compact stats */}
        <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-medium tabular-nums leading-none">
          <span className="text-ui-text-muted">
            <span className="font-semibold text-ui-text text-xs">{value}</span>
            /{target_value} {unit_abbreviation}
          </span>
          {isCompleted && (
            <FaCheck
              size={9}
              className="text-ui-accent shrink-0"
              title="Completed today"
            />
          )}
        </div>
      </div>
    </CardItem>
  );
};

// Re-export as ProgressItem for full backward compatibility
export const ProgressItem = HabitProgressItem;
export default HabitProgressItem;

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaCheck, FaPaperclip, FaTimes } from "react-icons/fa";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { getHabitIconComponent } from "@/features/habits/utils/habitIconHelper";
import { CardItem } from "@/shared/components/Card";
import Modal from "@/shared/components/Modal/Modal";
import { useModalClose } from "@/shared/components/Modal/modalClose";
import { ProgressCapsule } from "@/shared/components/Progress";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { formatAmount } from "@/shared/utils/number";
import { unitLabel } from "@/shared/utils/plural";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";

interface Props {
  selectedHabitId: string | null;
  onSelect: (habitId: string | null) => void;
  unitOf: (habit: UserHabitProgress) => string | null | undefined;
}

interface ListProps extends Props {
  habits: UserHabitProgress[];
  onDone: () => void;
}

function AttachHabitList({ habits, selectedHabitId, onSelect, unitOf, onDone }: ListProps) {
  const close = useModalClose(onDone);

  const choose = (habitId: string | null) => {
    onSelect(habitId);
    close();
  };

  return (
    <>
      {habits.length === 0 ? (
        <div className="p-4 text-center text-xs text-ui-text-muted">
          No time-based habits found.
        </div>
      ) : (
        habits.map((habit) => {
          const isSelected = habit.template_id === selectedHabitId;
          const Icon = getHabitIconComponent(habit.name);
          const isCompleted = habit.target_value > 0 && habit.value >= habit.target_value;

          return (
            <CardItem
              key={habit.template_id}
              as="button"
              onClick={() => choose(isSelected ? null : habit.template_id)}
              variant={isSelected ? "highlighted" : isCompleted ? "completed" : "default"}
              size="sm"
              className={`flex flex-col gap-1.5 text-left cursor-pointer transition-all ${
                isSelected ? "ring-1 ring-ui-accent border-ui-accent bg-ui-accent/[0.04]" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 min-w-0 w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? "text-ui-accent" : "text-ui-text-muted group-hover:text-ui-text"
                    }`}
                  >
                    <Icon size={12} />
                  </div>
                  <span
                    className={`text-xs font-semibold truncate transition-colors ${
                      isSelected ? "text-ui-accent font-bold" : "text-ui-text group-hover:text-ui-accent"
                    }`}
                    title={habit.name}
                  >
                    {habit.name}
                  </span>
                </div>

                {isSelected && (
                  <span className="text-[10px] font-bold text-ui-accent shrink-0 px-1.5 py-0.5 rounded-md bg-ui-accent/10 border border-ui-accent/20">
                    Attached
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 w-full">
                <div className="flex-1">
                  <ProgressCapsule value={habit.value} max={habit.target_value} size="xs" />
                </div>

                <div className="flex items-center gap-1 shrink-0 text-[11px] font-medium tabular-nums leading-none text-ui-text-muted">
                  <span className="font-semibold text-ui-text text-xs">
                    {formatAmount(habit.value)}
                  </span>
                  <span>
                    /{formatAmount(habit.target_value)} {unitLabel(habit.target_value, unitOf(habit))}
                  </span>
                  {isCompleted && <FaCheck size={8} className="text-ui-accent ml-0.5" />}
                </div>
              </div>
            </CardItem>
          );
        })
      )}

      {selectedHabitId && (
        <button
          type="button"
          onClick={() => choose(null)}
          className="mt-1 pt-1.5 max-sm:min-h-11 border-t border-ui-border/60 text-center text-xs text-ui-danger hover:underline cursor-pointer"
        >
          Detach Habit
        </button>
      )}
    </>
  );
}

export const AttachHabitPicker: React.FC<Props> = ({ selectedHabitId, onSelect, unitOf }) => {
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const isPhone = useMediaQuery("(max-width: 639.98px)");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const habits = useMemo(
    () => sortHabitsByTimeDetection(userHabits).detected.map(({ habit }) => habit),
    [userHabits],
  );
  const attachedHabit = userHabits.find((h) => h.template_id === selectedHabitId);

  useEffect(() => {
    if (!open || isPhone) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, isPhone]);

  const list = (
    <AttachHabitList
      habits={habits}
      selectedHabitId={selectedHabitId}
      onSelect={onSelect}
      unitOf={unitOf}
      onDone={() => setOpen(false)}
    />
  );

  return (
    <div ref={ref} className="relative">
      {attachedHabit ? (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 max-sm:min-h-11 rounded-2xl bg-ui-surface border border-ui-accent/40 text-xs shadow-2xs group">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="flex items-center gap-1.5 text-ui-accent font-semibold hover:opacity-85 cursor-pointer max-w-[170px] sm:max-w-[220px] truncate"
            title={`Attached: ${attachedHabit.name}`}
          >
            {(() => {
              const AttachedIcon = getHabitIconComponent(attachedHabit.name);
              return <AttachedIcon size={12} className="shrink-0 text-ui-accent" />;
            })()}
            <span className="truncate">{attachedHabit.name}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelect(null)}
            title="Detach habit"
            aria-label="Detach habit"
            className="text-ui-text-muted hover:text-ui-text p-0.5 max-sm:p-2 max-sm:-m-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <FaTimes size={10} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 max-sm:min-h-11 max-sm:px-4 rounded-2xl bg-ui-surface border border-ui-border hover:border-ui-border-bold text-xs text-ui-text-muted hover:text-ui-text transition-all cursor-pointer shadow-2xs group"
          title="Attach time-based habit"
        >
          <FaPaperclip size={11} className="rotate-45 group-hover:text-ui-accent transition-colors" />
          <span className="font-semibold">Attach Habit</span>
        </button>
      )}

      {open &&
        (isPhone ? (
          <Modal
            title="Attach habit"
            description={`${habits.length} time-based available`}
            onClose={() => setOpen(false)}
          >
            <div className="flex flex-col gap-1.5">{list}</div>
          </Modal>
        ) : (
          <div className="absolute right-0 top-full mt-2 z-50 w-80 max-h-72 overflow-y-auto rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xl p-2.5 flex flex-col gap-1.5 backdrop-blur-md">
            <div className="px-2 py-1 text-[11px] font-bold text-ui-text-muted flex items-center justify-between border-b border-ui-border/60 pb-1.5 mb-0.5">
              <span>Attach Time-Based Habit</span>
              <span className="text-[10px] font-medium text-ui-text-muted">
                {habits.length} available
              </span>
            </div>
            {list}
          </div>
        ))}
    </div>
  );
};

export default AttachHabitPicker;

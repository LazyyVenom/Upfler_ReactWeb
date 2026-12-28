import { useEffect, useState } from "react";
import { FaCheck, FaPlus } from "react-icons/fa";
import { track } from "@/lib/analytics";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useLoginRedirect } from "@/features/auth/hooks/useLoginRedirect";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { Button } from "@/shared/components/Button";
import Modal from "@/shared/components/Modal/Modal";
import { PublishingType } from "@/shared/types/publishing_types";
import HabitTargetForm, { type HabitTargetValues } from "./HabitTargetForm";

type AddableHabit = Pick<UserHabitProgress, "template_id" | "name" | "unit_abbreviation"> &
  Partial<Pick<UserHabitProgress, "target_value" | "target_type">>;

interface AddHabitButtonProps {
  habit: AddableHabit;
  source?: "profile" | "habits" | "home";
  onAdded?: () => void;
}

function AddHabitButton({ habit, source = "profile", onAdded }: AddHabitButtonProps) {
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const requireLogin = useLoginRedirect();
  const ready = useUserHabitDataStore((s) => s.loaded && !s.error);
  const tracked = useUserHabitDataStore((s) =>
    s.user_habits.some((h) => h.template_id === habit.template_id),
  );
  const ensureUserHabit = useUserHabitDataStore((s) => s.ensureUserHabit);
  const saveHabit = useUserHabitDataStore((s) => s.saveHabit);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isLoggedIn) void ensureUserHabit();
  }, [isLoggedIn, ensureUserHabit]);

  const handleAdd = async (values: HabitTargetValues) => {
    await saveHabit({
      template_id: habit.template_id,
      target_value: values.targetValue,
      target_type: values.targetType,
      publishing_type: values.publishingType,
    });
    track("habit_adopted", { template_id: habit.template_id, source });
    setOpen(false);
    onAdded?.();
  };

  if (isLoggedIn && tracked && !open) {
    return (
      <span className="inline-flex items-center justify-center gap-1.5 shrink-0 min-w-17 py-1 text-xs font-medium text-ui-text-muted">
        <FaCheck size={9} className="text-ui-accent" />
        Added
      </span>
    );
  }
  if (isLoggedIn && !ready && !open) return null;

  return (
    <>
      <Button
        size="xs"
        variant="secondary"
        leftIcon={<FaPlus size={9} />}
        aria-label={`Add ${habit.name} to your habits`}
        className="shrink-0 min-w-17"
        onClick={() => (isLoggedIn ? setOpen(true) : requireLogin())}
      >
        Add
      </Button>
      {open && (
        <Modal
          onClose={() => setOpen(false)}
          title={habit.name}
          className="max-w-lg w-full text-left"
        >
          <HabitTargetForm
            initial={
              habit.target_value === undefined
                ? undefined
                : {
                    targetValue: habit.target_value,
                    targetType: habit.target_type ?? "DAILY",
                    publishingType: PublishingType.PUBLIC,
                  }
            }
            unitSuffix={habit.unit_abbreviation ? ` (${habit.unit_abbreviation})` : ""}
            submitLabel="Add"
            onSubmit={handleAdd}
          />
        </Modal>
      )}
    </>
  );
}

export default AddHabitButton;

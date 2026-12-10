import { Link } from "react-router-dom";
import { FaCheck, FaChevronRight } from "react-icons/fa";
import { ProgressCapsule } from "@/shared/components/Progress/ProgressCapsule";

export interface ProfileSetupStep {
  key: string;
  label: string;
  hint: string;
  to: string;
  done: boolean;
}

export function ProfileSetupChecklist({ steps }: { steps: ProfileSetupStep[] }) {
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;

  return (
    <section className="flex flex-col gap-4 pt-5 border-t border-ui-border lg:p-5 lg:border lg:rounded-2xl lg:bg-ui-surface-raised lg:shadow-2xs">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base font-bold text-ui-text-heading">Finish setting up your profile</h2>
          <span className="text-xs font-semibold text-ui-text-muted tabular-nums shrink-0">
            {doneCount} of {steps.length}
          </span>
        </div>
        <p className="text-sm text-ui-text-muted">Help friends find you and follow your progress.</p>
        <ProgressCapsule value={doneCount} max={steps.length} size="sm" />
      </div>

      <ul className="flex flex-col divide-y divide-ui-border/60">
        {steps.map((step) => (
          <li key={step.key}>
            <Link
              to={step.to}
              aria-disabled={step.done}
              className={`flex items-center gap-3 py-3 min-h-14 group ${step.done ? "pointer-events-none" : ""}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                  step.done
                    ? "border-ui-accent bg-ui-accent text-ui-accent-contrast"
                    : "border-ui-border-bold text-transparent"
                }`}
              >
                <FaCheck size={11} />
              </span>
              <span className="flex flex-col min-w-0 flex-1">
                <span
                  className={`text-sm font-semibold truncate ${
                    step.done ? "text-ui-text-muted line-through" : "text-ui-text group-hover:text-ui-accent"
                  }`}
                >
                  {step.label}
                </span>
                {!step.done && <span className="text-xs text-ui-text-muted truncate">{step.hint}</span>}
              </span>
              {!step.done && <FaChevronRight size={11} className="shrink-0 text-ui-text-faded" />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ProfileSetupChecklist;

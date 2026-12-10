import { FaFireAlt } from "react-icons/fa";
import { FiCheck } from "react-icons/fi";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

export default function HeroMobileVisuals() {
  return (
    <div aria-hidden="true" className="w-full max-w-md flex flex-col items-center select-none">
      <div className="lp-card w-full rounded-2xl border border-ui-border bg-ui-surface/90 backdrop-blur-sm px-4 py-3.5 flex items-center gap-4 text-left">
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden min-[360px]:inline-flex w-10 h-10 rounded-xl bg-ui-accent text-ui-accent-contrast items-center justify-center">
            <FaFireAlt className="w-4 h-4" />
          </span>
          <div className="leading-tight">
            <div className="text-xl font-bold tracking-tight text-ui-text tabular-nums">28</div>
            <div className="text-[11px] text-ui-text-muted">day streak</div>
          </div>
        </div>
        <div className="ml-auto grid grid-cols-7 gap-1 min-w-0">
          {WEEK.map((day, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-[9px] font-medium text-ui-text-muted">{day}</span>
              <span
                className={`w-5 h-5 rounded-full inline-flex items-center justify-center ${
                  i < 4
                    ? "bg-ui-accent text-ui-accent-contrast"
                    : i === 4
                      ? "border-2 border-ui-accent"
                      : "border border-dashed border-ui-border-bold"
                }`}
              >
                {i < 4 && <FiCheck className="w-2.5 h-2.5" strokeWidth={3.5} />}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

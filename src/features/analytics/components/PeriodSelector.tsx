import { useAnalyticsStore } from "@/features/analytics/store/analyticsStore";
import { Dropdown, type DropdownOption } from "@/shared/components/Dropdown";

const MONTHS: DropdownOption<number>[] = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
];

const currentYear = new Date().getFullYear();
const YEARS: DropdownOption<number>[] = Array.from({ length: 5 }, (_, i) => {
  const y = currentYear - i;
  return { value: y, label: String(y) };
});

function PeriodSelector() {
  const period = useAnalyticsStore((s) => s.period);
  const setPeriod = useAnalyticsStore((s) => s.setPeriod);

  const isYearView = period.month === null;

  return (
    <div className="flex items-center gap-2 shrink-0 flex-wrap">
      {/* Year / Month Mode Toggle */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-ui-surface-raised border border-ui-border">
        <button
          type="button"
          onClick={() => setPeriod({ year: period.year, month: null })}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            isYearView
              ? "bg-ui-bold text-ui-text-inverse shadow-xs"
              : "text-ui-text-muted hover:text-ui-text"
          }`}
        >
          Year
        </button>
        <button
          type="button"
          onClick={() =>
            setPeriod({ year: period.year, month: new Date().getMonth() + 1 })
          }
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            !isYearView
              ? "bg-ui-bold text-ui-text-inverse shadow-xs"
              : "text-ui-text-muted hover:text-ui-text"
          }`}
        >
          Month
        </button>
      </div>

      {/* Year Dropdown */}
      <Dropdown<number>
        options={YEARS}
        value={period.year}
        onChange={(val) => setPeriod({ year: val, month: period.month })}
        className="w-24"
      />

      {/* Month Dropdown (visible in Month mode) */}
      {!isYearView && (
        <Dropdown<number>
          options={MONTHS}
          value={period.month ?? 1}
          onChange={(val) => setPeriod({ year: period.year, month: val })}
          className="w-24"
        />
      )}
    </div>
  );
}

export default PeriodSelector;

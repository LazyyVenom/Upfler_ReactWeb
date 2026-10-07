import { useAnalyticsStore } from "@/features/analytics/store/analyticsStore";
import { Dropdown, type DropdownOption } from "@/shared/components/Dropdown";
import { SegmentedToggle, type SegmentedToggleOption } from "@/shared/components/Tabs";
import { profileDateKey, useProfileTimeZone } from "@/features/profile/utils/profileDate";

type PeriodMode = "YEAR" | "MONTH";

const PERIOD_OPTIONS: SegmentedToggleOption<PeriodMode>[] = [
  { key: "YEAR", label: "Year" },
  { key: "MONTH", label: "Month" },
];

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
  const currentMode: PeriodMode = isYearView ? "YEAR" : "MONTH";
  const timeZone = useProfileTimeZone();
  const [todayYear, todayMonth] = profileDateKey(new Date(), timeZone)
    .split("-")
    .map(Number);
  const monthOptions =
    period.year === todayYear
      ? MONTHS.filter((m) => m.value <= todayMonth)
      : MONTHS;

  const handleModeChange = (mode: PeriodMode) => {
    if (mode === "YEAR") {
      setPeriod({ year: period.year, month: null });
    } else {
      setPeriod({ year: period.year, month: todayMonth });
    }
  };

  return (
    <div className="flex items-center gap-2 shrink-0 flex-wrap">
      <SegmentedToggle<PeriodMode>
        options={PERIOD_OPTIONS}
        activeKey={currentMode}
        onChange={handleModeChange}
      />

      <Dropdown<number>
        options={YEARS}
        value={period.year}
        onChange={(val) =>
          setPeriod({
            year: val,
            month:
              period.month && val === todayYear
                ? Math.min(period.month, todayMonth)
                : period.month,
          })
        }
        className="w-24"
      />

      {!isYearView && (
        <Dropdown<number>
          options={monthOptions}
          value={period.month ?? 1}
          onChange={(val) => setPeriod({ year: period.year, month: val })}
          className="w-24"
        />
      )}
    </div>
  );
}

export default PeriodSelector;

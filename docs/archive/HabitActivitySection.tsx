import { useState, useEffect, useMemo } from "react";
import Heatmap from "@/features/habits/components/Heatmap";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";

function seededRandom(seed: number) {
  let s = seed | 0;
  return () => {
    s ^= s << 13;
    s ^= s >> 17;
    s ^= s << 5;
    return (s >>> 0) / 0xffffffff;
  };
}

function stringToSeed(str: string): number {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(h, 33) ^ str.charCodeAt(i)) | 0;
  }
  return h;
}

function generateHabitData(
  habitId: string,
  startDate: Date,
  endDate: Date,
): Record<string, number> {
  const rand = seededRandom(stringToSeed(habitId));
  const data: Record<string, number> = {};
  const cur = new Date(startDate);
  while (cur <= endDate) {
    const ymd = cur.toISOString().split("T")[0];
    data[ymd] = rand() < 0.55 ? Math.floor(rand() * 10) + 1 : 0;
    cur.setDate(cur.getDate() + 1);
  }
  return data;
}

const TODAY = new Date();
const YEAR_AGO = new Date(TODAY);
YEAR_AGO.setFullYear(YEAR_AGO.getFullYear() - 1);

const BASE_STATS = {
  habit_id: "__loading__",
  start_date: YEAR_AGO.toISOString().split("T")[0],
  end_date: TODAY.toISOString().split("T")[0],
  data: {} as Record<string, number>,
  total_count: 0,
  streak: 0,
};

function HabitActivitySection() {
  const user_habits = useUserHabitDataStore((s) => s.user_habits);
  const fetchUserHabit = useUserHabitDataStore((s) => s.fetchUserHabit);
  const habits = useMemo(() => user_habits ?? [], [user_habits]);

  const [pickedId, setPickedId] = useState<string | null>(null);
  const [pickedDisplayedId, setPickedDisplayedId] = useState<string | null>(
    null,
  );
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  const firstId = habits[0]?.template_id ?? null;
  const selectedId = pickedId ?? firstId;
  const displayedId = pickedDisplayedId ?? firstId;

  const handleSelect = (id: string) => {
    if (id === selectedId || transitioning) return;
    setPickedId(id);
    setTransitioning(true);
    setTimeout(() => {
      setPickedDisplayedId(id);
      setTransitioning(false);
    }, 1000);
  };

  const activeHabit = habits.find((h) => h.template_id === selectedId);

  const isLoading = transitioning || displayedId === null;

  const heatmapStats = isLoading
    ? BASE_STATS
    : {
        habit_id: displayedId,
        start_date: YEAR_AGO.toISOString().split("T")[0],
        end_date: TODAY.toISOString().split("T")[0],
        data: generateHabitData(displayedId, YEAR_AGO, TODAY),
        total_count: 0,
        streak: 0,
      };

  return (
    <div className="flex justify-center pb-6">
      <div className="flex flex-col w-[95%] rounded-2xl border border-ui-border bg-ui-surface-raised p-6 transition-colors duration-200">
        {habits.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-3 mb-4 border-b border-ui-border">
            {habits.map((habit) => (
              <button
                key={habit.template_id}
                onClick={() => handleSelect(habit.template_id)}
                disabled={transitioning}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedId === habit.template_id
                    ? "bg-ui-bold text-ui-text-inverse"
                    : "bg-ui-hover text-ui-text-secondary hover:bg-ui-active"
                }`}
              >
                {habit.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-ui-text-secondary">
            Activity
            {!transitioning && activeHabit && (
              <span className="ml-1 font-normal text-ui-text-faded">
                — {activeHabit.name}
              </span>
            )}
          </h3>
          {transitioning && (
            <span className="text-xs text-ui-text-faded animate-pulse">
              loading…
            </span>
          )}
        </div>

        <Heatmap stats={heatmapStats} loading={isLoading} />
      </div>
    </div>
  );
}

export default HabitActivitySection;

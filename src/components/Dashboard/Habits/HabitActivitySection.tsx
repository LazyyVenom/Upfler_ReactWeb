import { useState, useEffect } from "react";
import Heatmap from "../../VisualAnalysis/Heatmap";
import { useUserHabitDataStore } from "../../../store/userHabitProgressStore";

// ── Seeded PRNG — deterministic, unique per habit ────────────────────────────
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
  const { user_habits, fetchUserHabit } = useUserHabitDataStore();
  const habits = user_habits ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [displayedId, setDisplayedId] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    fetchUserHabit();
  }, [fetchUserHabit]);

  useEffect(() => {
    if (habits.length > 0 && selectedId === null) {
      const firstId = habits[0].template_id;
      setSelectedId(firstId);
      setDisplayedId(firstId);
    }
  }, [habits, selectedId]);

  const handleSelect = (id: string) => {
    if (id === selectedId || transitioning) return;
    setSelectedId(id);
    setTransitioning(true);
    setTimeout(() => {
      setDisplayedId(id);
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
      <div className="flex flex-col w-[95%] rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-6 transition-colors duration-200">
        {habits.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-3 mb-4 border-b border-zinc-200 dark:border-zinc-700">
            {habits.map((habit) => (
              <button
                key={habit.template_id}
                onClick={() => handleSelect(habit.template_id)}
                disabled={transitioning}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedId === habit.template_id
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                    : "bg-zinc-100 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-600"
                }`}
              >
                {habit.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Activity
            {!transitioning && activeHabit && (
              <span className="ml-1 font-normal text-zinc-400 dark:text-zinc-500">
                — {activeHabit.name}
              </span>
            )}
          </h3>
          {transitioning && (
            <span className="text-xs text-zinc-400 dark:text-zinc-500 animate-pulse">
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

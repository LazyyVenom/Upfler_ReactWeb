import { create } from "zustand";
import { fetchHabitStats } from "@/features/analytics/services/analyticsApi";
import type { HabitStatsResponse } from "@/features/analytics/types/analytics";
import type { UserHabitProgress } from "@/features/habits/types/habits";

export interface HabitColorTheme {
  id: string;
  name: string;
  color: string;
  fillClass: string;
  bgLightClass: string;
  textClass: string;
  borderClass: string;
}

export const HABIT_PALETTE: HabitColorTheme[] = [
  {
    id: "indigo",
    name: "Indigo",
    color: "#5f6cd6",
    fillClass: "bg-[#5f6cd6]",
    bgLightClass: "bg-[#5f6cd6]/12",
    textClass: "text-[#505dc2] dark:text-[#808ce6]",
    borderClass: "border-[#5f6cd6]/25",
  },
  {
    id: "emerald",
    name: "Emerald",
    color: "#2db077",
    fillClass: "bg-[#2db077]",
    bgLightClass: "bg-[#2db077]/12",
    textClass: "text-[#238c5e] dark:text-[#3fc78c]",
    borderClass: "border-[#2db077]/25",
  },
  {
    id: "amber",
    name: "Amber",
    color: "#d68d29",
    fillClass: "bg-[#d68d29]",
    bgLightClass: "bg-[#d68d29]/12",
    textClass: "text-[#ad6e1a] dark:text-[#e8a548]",
    borderClass: "border-[#d68d29]/25",
  },
  {
    id: "cyan",
    name: "Cyan",
    color: "#27a0bb",
    fillClass: "bg-[#27a0bb]",
    bgLightClass: "bg-[#27a0bb]/12",
    textClass: "text-[#1b7e94] dark:text-[#45b7cf]",
    borderClass: "border-[#27a0bb]/25",
  },
  {
    id: "rose",
    name: "Rose",
    color: "#cf4c6d",
    fillClass: "bg-[#cf4c6d]",
    bgLightClass: "bg-[#cf4c6d]/12",
    textClass: "text-[#a83350] dark:text-[#e06b87]",
    borderClass: "border-[#cf4c6d]/25",
  },
  {
    id: "violet",
    name: "Violet",
    color: "#8a5ec9",
    fillClass: "bg-[#8a5ec9]",
    bgLightClass: "bg-[#8a5ec9]/12",
    textClass: "text-[#6c43a8] dark:text-[#a882e3]",
    borderClass: "border-[#8a5ec9]/25",
  },
  {
    id: "teal",
    name: "Teal",
    color: "#22998a",
    fillClass: "bg-[#22998a]",
    bgLightClass: "bg-[#22998a]/12",
    textClass: "text-[#18786c] dark:text-[#41b7a7]",
    borderClass: "border-[#22998a]/25",
  },
  {
    id: "coral",
    name: "Coral",
    color: "#cf6834",
    fillClass: "bg-[#cf6834]",
    bgLightClass: "bg-[#cf6834]/12",
    textClass: "text-[#a64e22] dark:text-[#e38554]",
    borderClass: "border-[#cf6834]/25",
  },
];

export interface HabitDayLog {
  date: string; // YYYY-MM-DD
  dayLabel: string; // "Mon 14"
  value: number;
  target: number;
  percentage: number;
  isCompleted: boolean;
  hasLog: boolean;
}

export interface MultiHabitRow {
  habit: UserHabitProgress;
  theme: HabitColorTheme;
  streak: number;
  consistencyRate: number; // 0-100%
  totalLogs: number;
  days: HabitDayLog[];
}

export interface DailySynergySummary {
  date: string;
  dayLabel: string;
  dayOfWeek: string;
  completedCount: number;
  totalHabits: number;
  percentage: number; // 0-100%
  isPerfectDay: boolean; // all habits completed
}

export interface MultiHabitAnalyticsData {
  rows: MultiHabitRow[];
  dailySynergy: DailySynergySummary[];
  overallTodayRate: number; // e.g. 80%
  todayCompletedCount: number;
  totalHabitsCount: number;
  totalStreakDays: number;
  topPerformerHabit: UserHabitProgress | null;
  atRiskHabits: UserHabitProgress[];
  dateRangeLabels: string[];
}

export type MatrixWindow = "10";

interface MultiHabitAnalyticsState {
  habitStatsMap: Record<string, HabitStatsResponse>;
  loading: boolean;
  error: string | null;
  activeWindow: MatrixWindow;
  hiddenHabitIds: Set<string>;
  setActiveWindow: (window: MatrixWindow) => void;
  toggleHabitVisibility: (habitId: string) => void;
  fetchAllHabitStats: (habits: UserHabitProgress[], year?: number) => Promise<void>;
  computeAnalyticsData: (
    habits: UserHabitProgress[],
    statsMap?: Record<string, HabitStatsResponse>
  ) => MultiHabitAnalyticsData;
}

function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const useMultiHabitAnalyticsStore = create<MultiHabitAnalyticsState>((set, get) => ({
  habitStatsMap: {},
  loading: false,
  error: null,
  activeWindow: "10",
  hiddenHabitIds: new Set<string>(),

  setActiveWindow: (activeWindow) => set({ activeWindow }),

  toggleHabitVisibility: (habitId) => {
    set((state) => {
      const next = new Set(state.hiddenHabitIds);
      if (next.has(habitId)) {
        next.delete(habitId);
      } else {
        next.add(habitId);
      }
      return { hiddenHabitIds: next };
    });
  },

  fetchAllHabitStats: async (habits, year) => {
    if (!habits || habits.length === 0) return;
    set({ loading: true, error: null });

    const targetYear = year ?? new Date().getFullYear();
    const statsMap: Record<string, HabitStatsResponse> = {};

    try {
      const promises = habits.map(async (habit) => {
        try {
          const stats = await fetchHabitStats(habit.template_id, targetYear);
          statsMap[habit.template_id] = stats;
        } catch {
          // If a habit has no stats recorded yet, construct a fallback
          statsMap[habit.template_id] = {
            habit_id: habit.template_id,
            start_date: `${targetYear}-01-01`,
            end_date: `${targetYear}-12-31`,
            data: {},
            total_count: 0,
            streak: habit.streak ?? 0,
          };
        }
      });

      await Promise.all(promises);
      set({ habitStatsMap: statsMap, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to load multi-habit stats",
        loading: false,
      });
    }
  },

  computeAnalyticsData: (habits, statsMap) => {
    const habitStatsMap = statsMap || get().habitStatsMap;
    if (!habits || habits.length === 0) {
      return {
        rows: [],
        dailySynergy: [],
        overallTodayRate: 0,
        todayCompletedCount: 0,
        totalHabitsCount: 0,
        totalStreakDays: 0,
        topPerformerHabit: null,
        atRiskHabits: [],
        dateRangeLabels: [],
      };
    }

    const today = new Date();
    const numDays = 10;

    // Generate chronological dates ending on today
    const dates: Date[] = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      dates.push(d);
    }

    const todayISO = formatDateISO(today);

    // Build rows for each habit
    const rows: MultiHabitRow[] = habits.map((habit, index) => {
      const theme = HABIT_PALETTE[index % HABIT_PALETTE.length];
      const stats = habitStatsMap[habit.template_id];
      const statsData = stats?.data || {};

      let completedDaysCount = 0;
      let loggedDaysCount = 0;

      const days: HabitDayLog[] = dates.map((d) => {
        const iso = formatDateISO(d);
        // If the date is today and no stat is logged yet, check habit.value from store
        let val = statsData[iso] ?? 0;
        if (iso === todayISO && val === 0 && habit.value) {
          val = habit.value;
        }

        const target = habit.target_value || 1;
        const percentage = Math.min(100, Math.round((val / target) * 100));
        const isCompleted = target > 0 && val >= target;
        const hasLog = val > 0;

        if (isCompleted) completedDaysCount++;
        if (hasLog) loggedDaysCount++;

        const dayLabel = d.toLocaleDateString("en-US", {
          weekday: "short",
          day: "numeric",
        });

        return {
          date: iso,
          dayLabel,
          value: val,
          target,
          percentage,
          isCompleted,
          hasLog,
        };
      });

      const consistencyRate =
        numDays > 0 ? Math.round((completedDaysCount / numDays) * 100) : 0;

      return {
        habit,
        theme,
        streak: habit.streak ?? stats?.streak ?? 0,
        consistencyRate,
        totalLogs: stats?.total_count ?? loggedDaysCount,
        days,
      };
    });

    // Build daily synergy summary across all habits
    const dailySynergy: DailySynergySummary[] = dates.map((d, dateIdx) => {
      const iso = formatDateISO(d);
      let completedInDay = 0;

      rows.forEach((row) => {
        if (row.days[dateIdx]?.isCompleted) {
          completedInDay++;
        }
      });

      const totalHabits = rows.length;
      const percentage =
        totalHabits > 0 ? Math.round((completedInDay / totalHabits) * 100) : 0;
      const isPerfectDay = totalHabits > 0 && completedInDay === totalHabits;

      return {
        date: iso,
        dayLabel: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        dayOfWeek: d.toLocaleDateString("en-US", { weekday: "narrow" }),
        completedCount: completedInDay,
        totalHabits,
        percentage,
        isPerfectDay,
      };
    });

    // Compute top KPIs
    const todaySynergy = dailySynergy[dailySynergy.length - 1];
    const todayCompletedCount = todaySynergy ? todaySynergy.completedCount : 0;
    const totalHabitsCount = habits.length;
    const overallTodayRate =
      totalHabitsCount > 0
        ? Math.round((todayCompletedCount / totalHabitsCount) * 100)
        : 0;

    const totalStreakDays = rows.reduce((sum, r) => sum + r.streak, 0);

    // Top performer by consistency
    const sortedByConsistency = [...rows].sort(
      (a, b) => b.consistencyRate - a.consistencyRate
    );
    const topPerformerHabit = sortedByConsistency[0]?.habit ?? null;

    // Habits at risk today (active streak > 0, but not completed yet today)
    const atRiskHabits = rows
      .filter((r) => {
        const todayLog = r.days[r.days.length - 1];
        return r.streak > 0 && (!todayLog || !todayLog.isCompleted);
      })
      .map((r) => r.habit);

    const dateRangeLabels = dates.map((d) =>
      d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    );

    return {
      rows,
      dailySynergy,
      overallTodayRate,
      todayCompletedCount,
      totalHabitsCount,
      totalStreakDays,
      topPerformerHabit,
      atRiskHabits,
      dateRangeLabels,
    };
  },
}));

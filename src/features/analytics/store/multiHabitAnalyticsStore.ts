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
    id: "emerald",
    name: "Emerald",
    color: "#10b981",
    fillClass: "bg-emerald-500",
    bgLightClass: "bg-emerald-500/15 dark:bg-emerald-500/20",
    textClass: "text-emerald-500",
    borderClass: "border-emerald-500/30",
  },
  {
    id: "indigo",
    name: "Indigo",
    color: "#6366f1",
    fillClass: "bg-indigo-500",
    bgLightClass: "bg-indigo-500/15 dark:bg-indigo-500/20",
    textClass: "text-indigo-500",
    borderClass: "border-indigo-500/30",
  },
  {
    id: "amber",
    name: "Amber",
    color: "#f59e0b",
    fillClass: "bg-amber-500",
    bgLightClass: "bg-amber-500/15 dark:bg-amber-500/20",
    textClass: "text-amber-500",
    borderClass: "border-amber-500/30",
  },
  {
    id: "rose",
    name: "Rose",
    color: "#f43f5e",
    fillClass: "bg-rose-500",
    bgLightClass: "bg-rose-500/15 dark:bg-rose-500/20",
    textClass: "text-rose-500",
    borderClass: "border-rose-500/30",
  },
  {
    id: "cyan",
    name: "Cyan",
    color: "#06b6d4",
    fillClass: "bg-cyan-500",
    bgLightClass: "bg-cyan-500/15 dark:bg-cyan-500/20",
    textClass: "text-cyan-500",
    borderClass: "border-cyan-500/30",
  },
  {
    id: "violet",
    name: "Violet",
    color: "#8b5cf6",
    fillClass: "bg-violet-500",
    bgLightClass: "bg-violet-500/15 dark:bg-violet-500/20",
    textClass: "text-violet-500",
    borderClass: "border-violet-500/30",
  },
  {
    id: "teal",
    name: "Teal",
    color: "#14b8a6",
    fillClass: "bg-teal-500",
    bgLightClass: "bg-teal-500/15 dark:bg-teal-500/20",
    textClass: "text-teal-500",
    borderClass: "border-teal-500/30",
  },
  {
    id: "orange",
    name: "Orange",
    color: "#f97316",
    fillClass: "bg-orange-500",
    bgLightClass: "bg-orange-500/15 dark:bg-orange-500/20",
    textClass: "text-orange-500",
    borderClass: "border-orange-500/30",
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

export type MatrixWindow = "14" | "30" | "month";

interface MultiHabitAnalyticsState {
  habitStatsMap: Record<string, HabitStatsResponse>;
  loading: boolean;
  error: string | null;
  activeWindow: MatrixWindow;
  hiddenHabitIds: Set<string>;
  setActiveWindow: (window: MatrixWindow) => void;
  toggleHabitVisibility: (habitId: string) => void;
  fetchAllHabitStats: (habits: UserHabitProgress[], year?: number) => Promise<void>;
  computeAnalyticsData: (habits: UserHabitProgress[]) => MultiHabitAnalyticsData;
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
  activeWindow: "14",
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

  computeAnalyticsData: (habits) => {
    const { habitStatsMap, activeWindow } = get();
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
    const numDays = activeWindow === "14" ? 14 : activeWindow === "30" ? 30 : 30;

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

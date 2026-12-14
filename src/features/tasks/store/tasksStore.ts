import { track } from "@/lib/analytics";
import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getWithPrefetch } from "@/core/api/prefetch";
import { createFreshness } from "@/core/api/freshness";
import { getApiError } from "@/core/api/errors";
import { fetchAllPages } from "@/core/api/pagination";
import type { PublishingType } from "@/shared/types/publishing_types";
import { announceRewardsAndSyncXp } from "@/features/gamification/store/rewardStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { usePetStore } from "@/features/pets/store/petStore";
import type { RewardSummary } from "@/core/api/types";
import { registerUserScopedReset } from "@/core/session/userScope";
import { expectArray, persistStore } from "@/core/cache/dataCache";
import { failureKindFromError, type FailureKind } from "@/shared/components/Failure/failureKind";
import { apiPath } from "@/core/api/path";

interface TaskBase {
  title: string;
  completed?: boolean;
  publishing_type?: PublishingType;
  end_time?: string | null;
}

export interface TaskResponse extends TaskBase {
  id: string;
  created_at: string;
  completed_at?: string | null;
  rewards?: RewardSummary | null;
}

interface TaskUpdateRequest {
  title?: string | null;
  end_time?: string | null;
  publishing_type?: PublishingType | null;
  completed?: boolean | null;
}

interface TaskStatsResponse {
  completed_total: number;
  open_total: number;
}

type TaskCreationRequest = TaskBase;

interface TasksState {
  tasks: TaskResponse[];
  completedTotal: number | null;
  openTotal: number | null;
  loading: boolean;
  error: string | null;
  loadFailure: FailureKind | null;
  fetchTasks: (params?: {
    uncompleted_only?: boolean;
    start_time?: string;
    end_time?: string;
  }) => Promise<void>;
  fetchTaskStats: () => Promise<void>;
  ensureTasks: () => Promise<void>;
  ensureTaskStats: () => Promise<void>;
  createTask: (task: TaskCreationRequest) => Promise<void>;
  completeTask: (task_id: string) => Promise<void>;
  uncompleteTask: (task_id: string) => Promise<void>;
  deleteTask: (task_id: string) => Promise<void>;
  updateTask: (task_id: string, updates: TaskUpdateRequest) => Promise<void>;
  clearTasks: () => void;
}

let epoch = 0;
let fetchSeq = 0;
let totalSeq = 0;
const tasksFreshness = createFreshness(60_000);
const statsFreshness = createFreshness(60_000);

function adjustTotal(total: number | null, delta: number): number | null {
  return total === null ? null : Math.max(0, total + delta);
}
const toggleSeq = new Map<string, number>();

export const useTasksStore = create<TasksState>((set, get) => {
  const setCompleted = async (task_id: string, completed: boolean) => {
    const startEpoch = epoch;
    const seq = (toggleSeq.get(task_id) ?? 0) + 1;
    toggleSeq.set(task_id, seq);
    const isLatest = () =>
      startEpoch === epoch && toggleSeq.get(task_id) === seq;
    const current = get().tasks.find((t) => t.id === task_id);
    const delta = current && !!current.completed !== completed ? (completed ? 1 : -1) : 0;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === task_id ? { ...t, completed } : t,
      ),
      completedTotal: adjustTotal(state.completedTotal, delta),
      openTotal: adjustTotal(state.openTotal, -delta),
      error: null,
    }));

    try {
      const res = await api.patch<TaskResponse>(apiPath(endpoints.tasks, task_id), {
        completed,
      });
      if (!isLatest()) return;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === res.data.id ? res.data : t)),
      }));
      announceRewardsAndSyncXp(res.data.rewards);
      if (completed) track("task_completed", { task_id });
      if (!completed) void usePetStore.getState().fetchPets();
      void get().fetchTaskStats();
    } catch (err) {
      if (!isLatest()) return;
      set((state) => ({
        error: getApiError(
          err,
          completed ? "Failed to complete task" : "Failed to mark task uncompleted",
        ),
        tasks: state.tasks.map((t) =>
          t.id === task_id ? { ...t, completed: !completed } : t,
        ),
        completedTotal: adjustTotal(state.completedTotal, -delta),
        openTotal: adjustTotal(state.openTotal, delta),
      }));
    }
  };

  return {
    tasks: [],
    completedTotal: null,
    openTotal: null,
    loading: false,
    error: null,
    loadFailure: null,

    ensureTasks: () => tasksFreshness.ensure(() => get().fetchTasks()),

    ensureTaskStats: () => statsFreshness.ensure(() => get().fetchTaskStats()),

    fetchTasks: async (params = {}) => {
      const startEpoch = epoch;
      const seq = ++fetchSeq;
      set({ loading: true, error: null, loadFailure: null });
      try {
        const tasks = await fetchAllPages<TaskResponse>(endpoints.tasks_me, params);
        if (startEpoch !== epoch || seq !== fetchSeq) return;
        set({ tasks, loading: false });
        if (Object.keys(params).length === 0) tasksFreshness.markFresh();
      } catch (err) {
        if (startEpoch !== epoch || seq !== fetchSeq) return;
        set({ loadFailure: failureKindFromError(err), loading: false });
      }
    },

    fetchTaskStats: async () => {
      const startEpoch = epoch;
      const seq = ++totalSeq;
      try {
        const res = await getWithPrefetch<TaskStatsResponse>(endpoints.tasks_me_stats);
        if (startEpoch !== epoch || seq !== totalSeq) return;
        set({
          completedTotal: res.data.completed_total,
          openTotal: res.data.open_total,
        });
        statsFreshness.markFresh();
      } catch (err) {
        if (startEpoch !== epoch || seq !== totalSeq) return;
        set({ error: getApiError(err, "Failed to load tasks") });
      }
    },

    createTask: async (task) => {
      const startEpoch = epoch;
      set({ error: null });
      try {
        const res = await api.post<TaskResponse>(endpoints.tasks, task);
        track("task_created", { has_due_date: !!task.end_time });
        if (startEpoch !== epoch) return;
        set((state) => ({
          tasks: [...state.tasks, res.data],
          completedTotal: adjustTotal(state.completedTotal, res.data.completed ? 1 : 0),
          openTotal: adjustTotal(state.openTotal, res.data.completed ? 0 : 1),
        }));
      } catch (err) {
        const message = getApiError(err, "Failed to create task");
        if (startEpoch === epoch) set({ error: message });
        throw new Error(message);
      }
    },

    completeTask: (task_id) => setCompleted(task_id, true),

    uncompleteTask: (task_id) => setCompleted(task_id, false),

    deleteTask: async (task_id) => {
      const startEpoch = epoch;
      const index = get().tasks.findIndex((t) => t.id === task_id);
      const removed = index >= 0 ? get().tasks[index] : null;
      const delta = removed?.completed ? -1 : 0;
      const openDelta = removed && !removed.completed ? -1 : 0;
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== task_id),
        completedTotal: adjustTotal(state.completedTotal, delta),
        openTotal: adjustTotal(state.openTotal, openDelta),
        error: null,
      }));
      const restore = (message: string) => {
        if (startEpoch !== epoch) return;
        set((state) => {
          if (!removed || state.tasks.some((t) => t.id === task_id)) {
            return { error: message };
          }
          const tasks = [...state.tasks];
          tasks.splice(Math.min(index, tasks.length), 0, removed);
          return {
            tasks,
            completedTotal: adjustTotal(state.completedTotal, -delta),
            openTotal: adjustTotal(state.openTotal, -openDelta),
            error: message,
          };
        });
      };
      try {
        const res = await api.delete(apiPath(endpoints.tasks, task_id));
        if (res.status !== 204) {
          restore("Failed to delete task");
          return;
        }
        if (removed?.completed && startEpoch === epoch) {
          void useXpDataStore.getState().fetchXpData();
          void usePetStore.getState().fetchPets();
        }
      } catch (err) {
        restore(getApiError(err, "Failed to delete task"));
      }
    },

    updateTask: async (task_id, updates) => {
      const startEpoch = epoch;
      set({ error: null });
      try {
        const res = await api.patch<TaskResponse>(
          apiPath(endpoints.tasks, task_id),
          updates,
        );
        if (startEpoch !== epoch) return;
        set((state) => {
          const prev = state.tasks.find((t) => t.id === res.data.id);
          const delta = prev ? Number(!!res.data.completed) - Number(!!prev.completed) : 0;
          return {
            tasks: state.tasks.map((t) => (t.id === res.data.id ? res.data : t)),
            completedTotal: adjustTotal(state.completedTotal, delta),
            openTotal: adjustTotal(state.openTotal, -delta),
          };
        });
      } catch (err) {
        const message = getApiError(err, "Failed to update task");
        if (startEpoch === epoch) set({ error: message });
        throw new Error(message);
      }
    },

    clearTasks: () => {
      epoch++;
      tasksFreshness.invalidate();
      statsFreshness.invalidate();
      toggleSeq.clear();
      set({
        tasks: [],
        completedTotal: null,
        openTotal: null,
        loading: false,
        error: null,
        loadFailure: null,
      });
    },
  };
});

registerUserScopedReset(() => useTasksStore.getState().clearTasks());

persistStore(useTasksStore, {
  name: "tasks-me",
  deps: (s) => [s.tasks, s.completedTotal, s.openTotal],
  pick: (s) => ({ tasks: s.tasks, completedTotal: s.completedTotal, openTotal: s.openTotal }),
  apply: (data: Pick<TasksState, "tasks" | "completedTotal" | "openTotal">) => ({
    tasks: expectArray(data.tasks),
    completedTotal: data.completedTotal,
    openTotal: data.openTotal,
  }),
});

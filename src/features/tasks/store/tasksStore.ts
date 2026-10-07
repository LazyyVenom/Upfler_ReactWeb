import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import { fetchAllPages } from "@/core/api/pagination";
import type { PublishingType } from "@/shared/types/publishing_types";
import { announceRewardsAndSyncXp } from "@/features/gamification/store/rewardStore";
import type { RewardSummary } from "@/core/api/types";

export interface TaskBase {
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

export interface TaskUpdateRequest {
  title?: string | null;
  end_time?: string | null;
  publishing_type?: PublishingType | null;
  completed?: boolean | null;
}

export type TaskCreationRequest = TaskBase;

interface TasksState {
  tasks: TaskResponse[];
  loading: boolean;
  error: string | null;
  fetchTasks: (params?: {
    uncompleted_only?: boolean;
    start_time?: string;
    end_time?: string;
  }) => Promise<void>;
  createTask: (task: TaskCreationRequest) => Promise<void>;
  completeTask: (task_id: string) => Promise<void>;
  uncompleteTask: (task_id: string) => Promise<void>;
  deleteTask: (task_id: string) => Promise<void>;
  updateTask: (task_id: string, updates: TaskUpdateRequest) => Promise<void>;
  clearTasks: () => void;
}

let epoch = 0;
let fetchSeq = 0;
const toggleSeq = new Map<string, number>();

export const useTasksStore = create<TasksState>((set, get) => {
  const setCompleted = async (task_id: string, completed: boolean) => {
    const startEpoch = epoch;
    const seq = (toggleSeq.get(task_id) ?? 0) + 1;
    toggleSeq.set(task_id, seq);
    const isLatest = () =>
      startEpoch === epoch && toggleSeq.get(task_id) === seq;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === task_id ? { ...t, completed } : t,
      ),
      error: null,
    }));

    try {
      const res = await api.patch<TaskResponse>(`${endpoints.tasks}/${task_id}`, {
        completed,
      });
      if (!isLatest()) return;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === res.data.id ? res.data : t)),
      }));
      announceRewardsAndSyncXp(res.data.rewards);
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
      }));
    }
  };

  return {
    tasks: [],
    loading: false,
    error: null,

    fetchTasks: async (params = {}) => {
      const startEpoch = epoch;
      const seq = ++fetchSeq;
      set({ loading: true, error: null });
      try {
        const tasks = await fetchAllPages<TaskResponse>(endpoints.tasks_me, params);
        if (startEpoch !== epoch || seq !== fetchSeq) return;
        set({ tasks, loading: false });
      } catch (err) {
        if (startEpoch !== epoch || seq !== fetchSeq) return;
        set({
          error: getApiError(err, "Failed to load tasks"),
          loading: false,
        });
      }
    },

    createTask: async (task) => {
      const startEpoch = epoch;
      set({ loading: true, error: null });
      try {
        const res = await api.post<TaskResponse>(endpoints.tasks, task);
        if (startEpoch !== epoch) return;
        set((state) => ({
          tasks: [res.data, ...state.tasks],
          loading: false,
        }));
      } catch (err) {
        const message = getApiError(err, "Failed to create task");
        if (startEpoch === epoch) set({ error: message, loading: false });
        throw new Error(message);
      }
    },

    completeTask: (task_id) => setCompleted(task_id, true),

    uncompleteTask: (task_id) => setCompleted(task_id, false),

    deleteTask: async (task_id) => {
      const startEpoch = epoch;
      const index = get().tasks.findIndex((t) => t.id === task_id);
      const removed = index >= 0 ? get().tasks[index] : null;
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== task_id),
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
          return { tasks, error: message };
        });
      };
      try {
        const res = await api.delete(`${endpoints.tasks}/${task_id}`);
        if (res.status !== 204) restore("Failed to delete task");
      } catch (err) {
        restore(getApiError(err, "Failed to delete task"));
      }
    },

    updateTask: async (task_id, updates) => {
      const startEpoch = epoch;
      set({ loading: true, error: null });
      try {
        const res = await api.patch<TaskResponse>(
          `${endpoints.tasks}/${task_id}`,
          updates,
        );
        if (startEpoch !== epoch) return;
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === res.data.id ? res.data : t)),
          loading: false,
        }));
      } catch (err) {
        const message = getApiError(err, "Failed to update task");
        if (startEpoch === epoch) set({ error: message, loading: false });
        throw new Error(message);
      }
    },

    clearTasks: () => {
      epoch++;
      toggleSeq.clear();
      set({ tasks: [], loading: false, error: null });
    },
  };
});

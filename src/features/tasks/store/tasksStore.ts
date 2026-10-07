import { create } from "zustand";
import api, { endpoints } from "@/core/api/client";
import { getApiError } from "@/core/api/errors";
import type { PublishingType } from "@/shared/types/publishing_types";
import { announceRewardsAndSyncXp } from "@/features/gamification/store/rewardStore";
import type { RewardSummary } from "@/core/api/types";

export interface TaskBase {
  title: string;
  completed?: boolean;
  publishing_type?: PublishingType;
  end_time?: string;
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

const initialState: Omit<
  TasksState,
  | "fetchTasks"
  | "createTask"
  | "completeTask"
  | "clearTasks"
  | "uncompleteTask"
  | "deleteTask"
  | "updateTask"
> = {
  tasks: [],
  loading: false,
  error: null,
};

export const useTasksStore = create<TasksState>((set) => ({
  ...initialState,

  fetchTasks: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(endpoints.tasks_me, { params });
      set({ tasks: res.data.items, loading: false });
    } catch (err) {
      set({
        error: getApiError(err, "Failed to load tasks"),
        loading: false,
      });
    }
  },

  createTask: async (task) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.tasks, task);
      set((state) => ({
        tasks: [res.data, ...state.tasks],
        loading: false,
      }));
    } catch (err) {
      set({
        error: getApiError(err, "Failed to create task"),
        loading: false,
      });
    }
  },

  completeTask: async (task_id) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === task_id ? { ...t, completed: true } : t,
      ),
      error: null,
    }));

    try {
      const res = await api.patch(`${endpoints.tasks}/${task_id}`, {
        completed: true,
      });
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === res.data.id ? res.data : t)),
      }));
      announceRewardsAndSyncXp(res.data.rewards);
    } catch (err) {
      set((state) => ({
        error: getApiError(err, "Failed to complete task"),
        tasks: state.tasks.map((t) =>
          t.id === task_id ? { ...t, completed: false } : t,
        ),
      }));
    }
  },

  uncompleteTask: async (task_id) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === task_id ? { ...t, completed: false } : t,
      ),
      error: null,
    }));
    try {
      const res = await api.patch(`${endpoints.tasks}/${task_id}`, {
        completed: false,
      });
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === res.data.id ? res.data : t)),
      }));
      announceRewardsAndSyncXp(res.data.rewards);
    } catch (err) {
      set((state) => ({
        error: getApiError(err, "Failed to mark task uncompleted"),
        tasks: state.tasks.map((t) =>
          t.id === task_id ? { ...t, completed: true } : t,
        ),
      }));
    }
  },

  deleteTask: async (task_id) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== task_id),
      error: null,
    }));
    try {
      const res = await api.delete(`${endpoints.tasks}/${task_id}`, {});
      if (res.status !== 204) {
        set({
          error: "Failed to delete task",
        });
      }
    } catch (err) {
      set({
        error: getApiError(err, "Failed to delete task"),
      });
    }
  },

  updateTask: async (task_id, updates) => {
    set({ loading: true, error: null });
    try {
      const res = await api.patch(`${endpoints.tasks}/${task_id}`, updates);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === res.data.id ? res.data : t)),
        loading: false,
      }));
    } catch (err) {
      set({
        error: getApiError(err, "Failed to update task"),
        loading: false,
      });
    }
  },

  clearTasks: () => set({ ...initialState }),
}));

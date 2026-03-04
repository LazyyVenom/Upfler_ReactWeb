import { create } from "zustand";
import api, { endpoints } from "../services/api";

export type PublishingType = "PRIVATE" | "PUBLIC" | "FRIENDS";

export interface TaskBase {
  title: string;
  completed?: boolean;
  publishing_type?: PublishingType;
  end_time?: string; // ISO string
}

export interface TaskResponse extends TaskBase {
  id: string;
  created_at: string;
}

export interface TaskCreationRequest extends TaskBase {}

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
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to load tasks",
        loading: false,
      });
    }
  },

  createTask: async (task) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(endpoints.tasks, task);
      set({
        tasks: [res.data, ...useTasksStore.getState().tasks],
        loading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to create task",
        loading: false,
      });
    }
  },

  completeTask: async (task_id) => {
    set({
      tasks: useTasksStore
        .getState()
        .tasks.map((t) => (t.id === task_id ? { ...t, completed: true } : t)),
      error: null,
    });
    try {
      const res = await api.patch(`${endpoints.tasks}/${task_id}`, {
        completed: true,
      });
      set({
        tasks: useTasksStore
          .getState()
          .tasks.map((t) => (t.id === res.data.id ? res.data : t)),
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to complete task",
        tasks: useTasksStore
          .getState()
          .tasks.map((t) =>
            t.id === task_id ? { ...t, completed: false } : t,
          ),
      });
    }
  },

  uncompleteTask: async (task_id) => {
    set({
      tasks: useTasksStore
        .getState()
        .tasks.map((t) => (t.id === task_id ? { ...t, completed: false } : t)),
      error: null,
    });
    try {
      const res = await api.patch(`${endpoints.tasks}/${task_id}`, {
        completed: false,
      });
      set({
        tasks: useTasksStore
          .getState()
          .tasks.map((t) => (t.id === res.data.id ? res.data : t)),
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to mark task uncompleted",
        tasks: useTasksStore
          .getState()
          .tasks.map((t) => (t.id === task_id ? { ...t, completed: true } : t)),
      });
    }
  },

  deleteTask: async (task_id) => {
    set({
      tasks: useTasksStore.getState().tasks.filter((t) => t.id !== task_id),
      error: null,
    });
    try {
      const res = await api.delete(`${endpoints.tasks}/${task_id}`, {});
      if (res.status !== 204) {
        set({
          error: "Something went wrong yaar",
        });
      }
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to delete task",
      });
    }
  },

  clearTasks: () => set({ ...initialState }),
}));

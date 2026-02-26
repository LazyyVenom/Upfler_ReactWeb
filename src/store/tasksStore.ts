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
  clearTasks: () => void;
}

const initialState: Omit<
  TasksState,
  "fetchTasks" | "createTask" | "completeTask" | "clearTasks" | "uncompleteTask"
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
      set((state) => ({
        tasks: [res.data, ...state.tasks],
        loading: false,
      }));
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || "Failed to create task",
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
    } catch (err: any) {
      set((state) => ({
        error: err.response?.data?.detail || "Failed to complete task",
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
    } catch (err: any) {
      set((state) => ({
        error: err.response?.data?.detail || "Failed to mark task uncompleted",
        tasks: state.tasks.map((t) =>
          t.id === task_id ? { ...t, completed: true } : t,
        ),
      }));
    }
  },

  clearTasks: () => set({ ...initialState }),
}));

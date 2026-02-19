import { create } from "zustand";

interface UserDataState {
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  loading: boolean;
  error: string | null;
}

export const useUserDataStore = create<UserDataState>(() => ({
  first_name: "Anubhav",
  last_name: "Choubey",
  email: "anubhav@gmail.com",
  username: "anubhav_choubey",
  loading: true,
  error: null,
}));

import { create } from "zustand";
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import { blockUserApi, unblockUserApi } from "../services/moderationApi";

interface BlockState {
  version: number;
  block: (username: string) => Promise<void>;
  purge: (username: string) => void;
  unblock: (username: string) => Promise<void>;
}

export const useBlockStore = create<BlockState>((set) => ({
  version: 0,

  block: async (username) => {
    await blockUserApi(username);
  },

  purge: (username) => {
    useSocialFeedStore.getState().removeAuthor(username);
    useNotificationsStore.getState().removeActor(username);
    set((s) => ({ version: s.version + 1 }));
  },

  unblock: async (username) => {
    await unblockUserApi(username);
    const feed = useSocialFeedStore.getState();
    if (feed.posts.length > 0 || feed.loading) void feed.fetchFeed();
    set((s) => ({ version: s.version + 1 }));
  },
}));

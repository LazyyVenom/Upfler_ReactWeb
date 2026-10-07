import { create } from "zustand";
import type {
  FeedPost,
  CreatePostData,
  ReactionType,
} from "../types/feed";
import {
  fetchFeedApi,
  createPostApi,
  toggleReactionApi,
  deletePostApi,
} from "../services/socialApi";
import { addBookmark, removeBookmark } from "../services/bookmarksApi";
import { getApiError } from "@/core/api/errors";

export type FeedFilterType = "all" | "interests" | "following" | "my_logs";

interface SocialFeedState {
  posts: FeedPost[];
  filter: FeedFilterType;
  loading: boolean;
  error: string | null;
  setFilter: (filter: FeedFilterType) => void;
  fetchFeed: (filterOverride?: FeedFilterType) => Promise<void>;
  addPost: (data: CreatePostData) => Promise<void>;
  toggleReaction: (postId: string, reaction: ReactionType) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  toggleBookmark: (postId: string) => Promise<void>;
  clearFeed: () => void;
}

export const useSocialFeedStore = create<SocialFeedState>((set, get) => ({
  posts: [],
  filter: "all",
  loading: false,
  error: null,

  clearFeed: () =>
    set({ posts: [], filter: "all", loading: false, error: null }),

  setFilter: (filter) => {
    set({ filter });
    get().fetchFeed(filter);
  },

  fetchFeed: async (filterOverride) => {
    const currentFilter = filterOverride || get().filter;
    set({ loading: true, error: null });
    try {
      const { items } = await fetchFeedApi(currentFilter);
      set({ posts: items, loading: false });
    } catch (err: unknown) {
      set({
        loading: false,
        error: getApiError(err, "Failed to load feed"),
      });
    }
  },

  addPost: async (data) => {
    try {
      const newPost = await createPostApi(data);
      set((state) => ({ posts: [newPost, ...state.posts] }));
    } catch (err: unknown) {
      console.error("Failed to create post:", err);
      throw err;
    }
  },

  toggleReaction: async (postId, reaction) => {
    // 1. Optimistic UI update (single reaction per user)
    set((state) => {
      const updated = state.posts.map((post) => {
        if (post.id !== postId) return post;

        const isCurrentlyActive = !!post.userReactions[reaction];
        const newReactions = { ...post.reactions };
        const newUserReactions = { ...post.userReactions };

        if (isCurrentlyActive) {
          // Deselect current active reaction
          newReactions[reaction] = Math.max(0, (newReactions[reaction] || 1) - 1);
          newUserReactions[reaction] = false;
        } else {
          // If another reaction was previously active, deactivate and decrement it
          (Object.keys(newUserReactions) as ReactionType[]).forEach((r) => {
            if (newUserReactions[r]) {
              newReactions[r] = Math.max(0, (newReactions[r] || 1) - 1);
              newUserReactions[r] = false;
            }
          });

          // Activate new reaction
          newReactions[reaction] = (newReactions[reaction] || 0) + 1;
          newUserReactions[reaction] = true;
        }

        return {
          ...post,
          reactions: newReactions,
          userReactions: newUserReactions,
        };
      });
      return { posts: updated };
    });

    try {
      const result = await toggleReactionApi(postId, reaction);
      set((state) => ({
        posts: state.posts.map((p) => {
          if (p.id !== postId) return p;
          return {
            ...p,
            reactions: result.reactions,
            userReactions: result.user_reactions,
          };
        }),
      }));
    } catch (err) {
      console.error("Failed to toggle reaction:", err);
      // Re-fetch to sync
      get().fetchFeed();
    }
  },

  deletePost: async (postId) => {
    set((state) => ({
      posts: state.posts.filter((p) => p.id !== postId),
    }));
    try {
      await deletePostApi(postId);
    } catch (err) {
      console.error("Failed to delete post:", err);
      get().fetchFeed();
    }
  },

  toggleBookmark: async (postId) => {
    const target = get().posts.find((p) => p.id === postId);
    if (!target) return;
    const next = !target.isBookmarked;
    const apply = (value: boolean) =>
      set((state) => ({
        posts: state.posts.map((p) =>
          p.id === postId ? { ...p, isBookmarked: value } : p,
        ),
      }));
    apply(next);
    try {
      if (next) await addBookmark("POST", postId);
      else await removeBookmark("POST", postId);
    } catch (err) {
      console.error("Failed to toggle bookmark:", err);
      apply(!next);
    }
  },
}));

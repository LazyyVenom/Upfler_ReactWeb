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
}

export const useSocialFeedStore = create<SocialFeedState>((set, get) => ({
  posts: [],
  filter: "all",
  loading: false,
  error: null,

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
    } catch (err: any) {
      set({
        loading: false,
        error: err?.response?.data?.detail || "Failed to load feed",
      });
    }
  },

  addPost: async (data) => {
    try {
      const newPost = await createPostApi(data);
      set((state) => ({ posts: [newPost, ...state.posts] }));
    } catch (err: any) {
      console.error("Failed to create post:", err);
      throw err;
    }
  },

  toggleReaction: async (postId, reaction) => {
    // 1. Optimistic UI update
    set((state) => {
      const updated = state.posts.map((post) => {
        if (post.id !== postId) return post;
        const isCurrentlyActive = !!post.userReactions[reaction];
        const currentCount = post.reactions[reaction] || 0;
        const newCount = isCurrentlyActive
          ? Math.max(0, currentCount - 1)
          : currentCount + 1;

        return {
          ...post,
          reactions: {
            ...post.reactions,
            [reaction]: newCount,
          },
          userReactions: {
            ...post.userReactions,
            [reaction]: !isCurrentlyActive,
          },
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
}));

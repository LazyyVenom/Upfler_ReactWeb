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

const PAGE_SIZE = 20;

interface SocialFeedState {
  posts: FeedPost[];
  filter: FeedFilterType;
  total: number;
  loading: boolean;
  error: string | null;
  setFilter: (filter: FeedFilterType) => void;
  fetchFeed: (filterOverride?: FeedFilterType) => Promise<void>;
  loadMore: () => Promise<void>;
  addPost: (data: CreatePostData) => Promise<void>;
  toggleReaction: (postId: string, reaction: ReactionType) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  toggleBookmark: (postId: string) => Promise<void>;
  clearFeed: () => void;
}

let requestId = 0;
const reactingPosts = new Set<string>();

function applyReaction(post: FeedPost, reaction: ReactionType): FeedPost {
  const reactions = { ...post.reactions };
  const userReactions = { ...post.userReactions };

  if (userReactions[reaction]) {
    reactions[reaction] = Math.max(0, (reactions[reaction] || 1) - 1);
    userReactions[reaction] = false;
  } else {
    (Object.keys(userReactions) as ReactionType[]).forEach((r) => {
      if (userReactions[r]) {
        reactions[r] = Math.max(0, (reactions[r] || 1) - 1);
        userReactions[r] = false;
      }
    });
    reactions[reaction] = (reactions[reaction] || 0) + 1;
    userReactions[reaction] = true;
  }

  return { ...post, reactions, userReactions };
}

export const useSocialFeedStore = create<SocialFeedState>((set, get) => ({
  posts: [],
  filter: "all",
  total: 0,
  loading: false,
  error: null,

  setFilter: (filter) => {
    set({ filter, posts: [], total: 0 });
    void get().fetchFeed(filter);
  },

  fetchFeed: async (filterOverride) => {
    const id = ++requestId;
    const currentFilter = filterOverride || get().filter;
    set({ loading: true, error: null });
    try {
      const { items, total } = await fetchFeedApi(currentFilter, 1, PAGE_SIZE);
      if (id !== requestId || get().filter !== currentFilter) return;
      set({ posts: items, total, loading: false });
    } catch (err: unknown) {
      if (id !== requestId) return;
      set({
        loading: false,
        error: getApiError(err, "Failed to load feed"),
      });
    }
  },

  loadMore: async () => {
    const { filter, posts, total, loading } = get();
    if (loading || posts.length >= total) return;
    const id = ++requestId;
    set({ loading: true, error: null });
    try {
      const page = Math.floor(posts.length / PAGE_SIZE) + 1;
      const res = await fetchFeedApi(filter, page, PAGE_SIZE);
      if (id !== requestId || get().filter !== filter) return;
      set((state) => {
        const seen = new Set(state.posts.map((p) => p.id));
        return {
          posts: [...state.posts, ...res.items.filter((p) => !seen.has(p.id))],
          total: res.total,
          loading: false,
        };
      });
    } catch (err: unknown) {
      if (id !== requestId) return;
      set({
        loading: false,
        error: getApiError(err, "Failed to load feed"),
      });
    }
  },

  addPost: async (data) => {
    const newPost = await createPostApi(data);
    set((state) => ({
      posts: [newPost, ...state.posts],
      total: state.total + 1,
    }));
    if (get().loading) void get().fetchFeed();
  },

  toggleReaction: async (postId, reaction) => {
    if (reactingPosts.has(postId)) return;
    const original = get().posts.find((p) => p.id === postId);
    if (!original) return;
    reactingPosts.add(postId);

    set((state) => ({
      posts: state.posts.map((p) =>
        p.id === postId ? applyReaction(p, reaction) : p,
      ),
    }));

    try {
      const result = await toggleReactionApi(postId, reaction);
      set((state) => ({
        posts: state.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                reactions: result.reactions,
                userReactions: result.user_reactions,
              }
            : p,
        ),
      }));
    } catch {
      set((state) => ({
        posts: state.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                reactions: original.reactions,
                userReactions: original.userReactions,
              }
            : p,
        ),
      }));
    } finally {
      reactingPosts.delete(postId);
    }
  },

  deletePost: async (postId) => {
    const index = get().posts.findIndex((p) => p.id === postId);
    if (index === -1) return;
    const target = get().posts[index];
    set((state) => ({
      posts: state.posts.filter((p) => p.id !== postId),
      total: Math.max(0, state.total - 1),
    }));
    try {
      await deletePostApi(postId);
      if (get().loading) void get().fetchFeed();
    } catch {
      set((state) => {
        if (state.posts.some((p) => p.id === postId)) return state;
        const posts = [...state.posts];
        posts.splice(Math.min(index, posts.length), 0, target);
        return { posts, total: state.total + 1 };
      });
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
    } catch {
      apply(!next);
    }
  },

  clearFeed: () => {
    requestId++;
    reactingPosts.clear();
    set({ posts: [], filter: "all", total: 0, loading: false, error: null });
  },
}));

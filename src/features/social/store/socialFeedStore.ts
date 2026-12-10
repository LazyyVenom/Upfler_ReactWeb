import { track } from "@/lib/analytics";
import { publishingTypeProp } from "@/lib/analyticsEvents";
import { create } from "zustand";
import type {
  FeedPost,
  CreatePostData,
  ReactionType,
} from "../types/feed";
import {
  fetchFeedApi,
  fetchUserPostsApi,
  fetchPostApi,
  createPostApi,
  toggleReactionApi,
  deletePostApi,
} from "../services/socialApi";
import { addBookmark, removeBookmark } from "../services/bookmarksApi";
import { getApiError } from "@/core/api/errors";
import {
  failureKindFromError,
  isMissingError,
  type FailureKind,
} from "@/shared/components/Failure/failureKind";
import { useToastStore } from "@/shared/store/toastStore";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { registerUserScopedReset } from "@/core/session/userScope";
import { expectArray, persistStore } from "@/core/cache/dataCache";
import { createFreshness } from "@/core/api/freshness";
import { FEED_PAGE_SIZE } from "@/core/api/pageSizes";

export type FeedFilterType = "all" | "interests" | "following" | "my_logs";

const PAGE_SIZE = FEED_PAGE_SIZE;
const feedFreshness = createFreshness(30_000);

interface SocialFeedState {
  posts: FeedPost[];
  currentPost: FeedPost | null;
  currentPostFailure: FailureKind | null;
  userPosts: FeedPost[];
  userPostsKey: string;
  userPostsTotal: number;
  userPostsLoading: boolean;
  userPostsError: string | null;
  filter: FeedFilterType;
  total: number;
  loading: boolean;
  error: string | null;
  setFilter: (filter: FeedFilterType) => void;
  fetchFeed: (filterOverride?: FeedFilterType) => Promise<void>;
  ensureFeed: () => Promise<void>;
  loadMore: () => Promise<void>;
  fetchPost: (postId: string) => Promise<void>;
  fetchUserPosts: (
    username: string,
    size: number,
    excludePostId?: string,
  ) => Promise<void>;
  loadMoreUserPosts: () => Promise<void>;
  addPost: (data: CreatePostData) => Promise<void>;
  toggleReaction: (postId: string, reaction: ReactionType) => Promise<void>;
  deletePost: (postId: string) => Promise<boolean>;
  toggleBookmark: (postId: string) => Promise<void>;
  adjustCommentsCount: (postId: string, delta: number) => void;
  removeAuthor: (username: string) => void;
  clearFeed: () => void;
}

let requestId = 0;
let postRequestId = 0;
let userPostsRequestId = 0;
let userPostsSize = 0;
let userPostsExclude: string | undefined;
const reactingPosts = new Set<string>();
const bookmarkingPosts = new Set<string>();

function notifyError(text: string) {
  useToastStore.getState().push({ text });
}

function mapPost(
  state: Pick<SocialFeedState, "posts" | "currentPost" | "userPosts">,
  postId: string,
  update: (post: FeedPost) => FeedPost,
): Pick<SocialFeedState, "posts" | "currentPost" | "userPosts"> {
  return {
    posts: state.posts.map((p) => (p.id === postId ? update(p) : p)),
    userPosts: state.userPosts.map((p) => (p.id === postId ? update(p) : p)),
    currentPost:
      state.currentPost?.id === postId
        ? update(state.currentPost)
        : state.currentPost,
  };
}

function findPost(
  state: Pick<SocialFeedState, "posts" | "currentPost" | "userPosts">,
  postId: string,
): FeedPost | undefined {
  if (state.currentPost?.id === postId) return state.currentPost;
  return (
    state.posts.find((p) => p.id === postId) ??
    state.userPosts.find((p) => p.id === postId)
  );
}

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
  currentPost: null,
  currentPostFailure: null,
  userPosts: [],
  userPostsKey: "",
  userPostsTotal: 0,
  userPostsLoading: false,
  userPostsError: null,
  filter: "all",
  total: 0,
  loading: false,
  error: null,

  setFilter: (filter) => {
    set({ filter, posts: [], total: 0 });
    void get().fetchFeed(filter);
  },

  ensureFeed: () => {
    const { filter } = get();
    return feedFreshness.ensure(() => get().fetchFeed(filter), filter);
  },

  fetchFeed: async (filterOverride) => {
    const id = ++requestId;
    const currentFilter = filterOverride || get().filter;
    set({ loading: true, error: null });
    try {
      const { items, total } = await fetchFeedApi(currentFilter, 1, PAGE_SIZE);
      if (id !== requestId || get().filter !== currentFilter) return;
      set({ posts: items, total, loading: false });
      feedFreshness.markFresh(currentFilter);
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

  fetchPost: async (postId) => {
    const id = ++postRequestId;
    set((state) => ({
      currentPost:
        state.currentPost?.id === postId
          ? state.currentPost
          : (state.posts.find((p) => p.id === postId) ?? null),
      currentPostFailure: null,
    }));
    try {
      const post = await fetchPostApi(postId);
      if (id !== postRequestId) return;
      set({ currentPost: post });
    } catch (err: unknown) {
      if (id !== postRequestId) return;
      set({
        currentPost: null,
        currentPostFailure: isMissingError(err) ? "notFound" : failureKindFromError(err),
      });
    }
  },

  fetchUserPosts: async (username, size, excludePostId) => {
    const id = ++userPostsRequestId;
    userPostsSize = size;
    userPostsExclude = excludePostId;
    set({
      userPosts: [],
      userPostsKey: username,
      userPostsTotal: 0,
      userPostsLoading: true,
      userPostsError: null,
    });
    try {
      const { items, total } = await fetchUserPostsApi(
        username,
        1,
        size,
        excludePostId,
      );
      if (id !== userPostsRequestId) return;
      set({ userPosts: items, userPostsTotal: total, userPostsLoading: false });
    } catch (err: unknown) {
      if (id !== userPostsRequestId) return;
      set({
        userPostsLoading: false,
        userPostsError: getApiError(err, "Failed to load posts"),
      });
    }
  },

  loadMoreUserPosts: async () => {
    const { userPostsKey, userPosts, userPostsTotal, userPostsLoading } = get();
    if (userPostsLoading || userPosts.length >= userPostsTotal) return;
    const id = ++userPostsRequestId;
    set({ userPostsLoading: true, userPostsError: null });
    try {
      const page = Math.floor(userPosts.length / userPostsSize) + 1;
      const res = await fetchUserPostsApi(
        userPostsKey,
        page,
        userPostsSize,
        userPostsExclude,
      );
      if (id !== userPostsRequestId) return;
      set((state) => {
        const seen = new Set(state.userPosts.map((p) => p.id));
        return {
          userPosts: [
            ...state.userPosts,
            ...res.items.filter((p) => !seen.has(p.id)),
          ],
          userPostsTotal: res.total,
          userPostsLoading: false,
        };
      });
    } catch (err: unknown) {
      if (id !== userPostsRequestId) return;
      set({
        userPostsLoading: false,
        userPostsError: getApiError(err, "Failed to load posts"),
      });
    }
  },

  addPost: async (data) => {
    const newPost = await createPostApi(data);
    const attachmentCount = data.attachments?.length ?? 0;
    track("post_created", {
      has_attachment: attachmentCount > 0,
      attachment_count: attachmentCount,
      publishing_type: publishingTypeProp(data.publishingType),
    });
    data.attachments?.forEach((att) => {
      if (att.new_learning) track("learning_created", { source: "post" });
    });
    set((state) => ({
      posts: [newPost, ...state.posts],
      total: state.total + 1,
    }));
    if (get().loading) void get().fetchFeed();
    if (data.attachments?.some((att) => att.new_learning)) {
      void useLearningsStore.getState().fetchLearnings();
      void useXpDataStore.getState().fetchXpData();
    }
  },

  toggleReaction: async (postId, reaction) => {
    if (reactingPosts.has(postId)) return;
    const original = findPost(get(), postId);
    if (!original) return;
    reactingPosts.add(postId);

    set((state) => mapPost(state, postId, (p) => applyReaction(p, reaction)));

    try {
      const result = await toggleReactionApi(postId, reaction);
      if (result.is_active) track("reaction_added", { type: reaction });
      set((state) =>
        mapPost(state, postId, (p) => ({
          ...p,
          reactions: result.reactions,
          userReactions: result.user_reactions,
        })),
      );
    } catch (err: unknown) {
      set((state) =>
        mapPost(state, postId, (p) => ({
          ...p,
          reactions: original.reactions,
          userReactions: original.userReactions,
        })),
      );
      notifyError(getApiError(err, "Could not update reaction"));
    } finally {
      reactingPosts.delete(postId);
    }
  },

  deletePost: async (postId) => {
    const index = get().posts.findIndex((p) => p.id === postId);
    const target = index === -1 ? undefined : get().posts[index];
    if (target) {
      set((state) => ({
        posts: state.posts.filter((p) => p.id !== postId),
        total: Math.max(0, state.total - 1),
      }));
    }
    try {
      await deletePostApi(postId);
      set((state) => ({
        currentPost: state.currentPost?.id === postId ? null : state.currentPost,
        userPosts: state.userPosts.filter((p) => p.id !== postId),
      }));
      if (get().loading) void get().fetchFeed();
      return true;
    } catch (err: unknown) {
      if (target) {
        set((state) => {
          if (state.posts.some((p) => p.id === postId)) return state;
          const posts = [...state.posts];
          posts.splice(Math.min(index, posts.length), 0, target);
          return { posts, total: state.total + 1 };
        });
      }
      notifyError(getApiError(err, "Could not delete post"));
      return false;
    }
  },

  toggleBookmark: async (postId) => {
    if (bookmarkingPosts.has(postId)) return;
    const target = findPost(get(), postId);
    if (!target) return;
    bookmarkingPosts.add(postId);
    const next = !target.isBookmarked;
    const apply = (value: boolean) =>
      set((state) =>
        mapPost(state, postId, (p) => ({ ...p, isBookmarked: value })),
      );
    apply(next);
    try {
      if (next) await addBookmark("POST", postId);
      else await removeBookmark("POST", postId);
    } catch (err: unknown) {
      apply(!next);
      notifyError(getApiError(err, "Could not update bookmark"));
    } finally {
      bookmarkingPosts.delete(postId);
    }
  },

  adjustCommentsCount: (postId, delta) => {
    set((state) =>
      mapPost(state, postId, (p) => ({
        ...p,
        commentsCount: Math.max(0, p.commentsCount + delta),
      })),
    );
  },

  removeAuthor: (username) => {
    const target = username.toLowerCase();
    const byOther = (p: FeedPost) => p.user.username.toLowerCase() !== target;
    const hadPosts = get().posts.length > 0 || get().loading;
    set((state) => {
      const posts = state.posts.filter(byOther);
      return {
        posts,
        total: Math.max(0, state.total - (state.posts.length - posts.length)),
        userPosts: state.userPosts.filter(byOther),
        userPostsTotal:
          state.userPostsKey.toLowerCase() === target ? 0 : state.userPostsTotal,
        currentPost:
          state.currentPost && !byOther(state.currentPost) ? null : state.currentPost,
      };
    });
    if (hadPosts) void get().fetchFeed();
  },

  clearFeed: () => {
    feedFreshness.invalidate();
    requestId++;
    postRequestId++;
    userPostsRequestId++;
    reactingPosts.clear();
    bookmarkingPosts.clear();
    set({
      posts: [],
      currentPost: null,
      currentPostFailure: null,
      userPosts: [],
      userPostsKey: "",
      userPostsTotal: 0,
      userPostsLoading: false,
      userPostsError: null,
      filter: "all",
      total: 0,
      loading: false,
      error: null,
    });
  },
}));

registerUserScopedReset(() => useSocialFeedStore.getState().clearFeed());

persistStore(useSocialFeedStore, {
  name: "feed-all",
  deps: (s) => [s.posts, s.total, s.filter],
  pick: (s) => (s.filter === "all" ? { posts: s.posts.slice(0, PAGE_SIZE), total: s.total } : undefined),
  apply: (data: { posts: FeedPost[]; total: number }, s) =>
    s.filter === "all" ? { posts: expectArray(data.posts), total: data.total } : {},
});

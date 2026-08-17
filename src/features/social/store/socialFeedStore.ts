import { create } from "zustand";
import type {
  FeedPost,
  CreatePostData,
  PostUser,
  ReactionType,
} from "../types/feed";
import { PublishingType } from "@/shared/types/publishing_types";

const SEED_POSTS: FeedPost[] = [
  {
    id: "seed-1",
    user: {
      username: "sarah_codes",
      displayName: "Sarah Chen",
      avatarUrl: null,
      level: 7,
      tierName: "Vanguard",
    },
    type: "habit_log",
    title: "Completed Deep Work Session",
    content:
      "Wrapped up 2 hours of focused system architecture design and query optimization for our analytics pipeline. Zero distractions today!",
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), // 25 mins ago
    publishingType: PublishingType.PUBLIC,
    metadata: {
      habitName: "Deep Focus Work",
      habitCategory: "Productivity",
      progressValue: 120,
      targetValue: 120,
      unit: "mins",
      streakDays: 14,
      xpEarned: 50,
    },
    reactions: { fire: 12, clap: 8, rocket: 5, inspired: 3 },
    userReactions: {},
  },
  {
    id: "seed-2",
    user: {
      username: "alex_dev",
      displayName: "Alex Rivera",
      avatarUrl: null,
      level: 12,
      tierName: "Grandmaster",
    },
    type: "learning",
    title: "Understanding Database B-Tree Indexing",
    content:
      "Learned how composite index ordering drastically changes query planning in PostgreSQL. Rule of thumb: equality columns first, then range filters.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    publishingType: PublishingType.FRIENDS,
    metadata: {
      categoryTag: "Backend Engineering",
      keyTakeaway: "Index column order matters for multi-column range queries.",
      xpEarned: 35,
    },
    reactions: { fire: 9, clap: 15, rocket: 4, inspired: 11 },
    userReactions: { inspired: true },
  },
  {
    id: "seed-3",
    user: {
      username: "elena_fit",
      displayName: "Elena Rostova",
      avatarUrl: null,
      level: 4,
      tierName: "Apprentice",
    },
    type: "goal_milestone",
    title: "Milestone: 30-Day Fitness Consistency",
    content:
      "Hit 30 consecutive days of morning mobility & strength training! Energy levels and focus throughout the workday have noticeably skyrocketed.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
    publishingType: PublishingType.PUBLIC,
    metadata: {
      streakDays: 30,
      categoryTag: "Health & Fitness",
      xpEarned: 100,
    },
    reactions: { fire: 24, clap: 19, rocket: 14, inspired: 6 },
    userReactions: { fire: true, rocket: true },
  },
  {
    id: "seed-5",
    user: {
      username: "maya_lin",
      displayName: "Maya Lin",
      avatarUrl: null,
      level: 8,
      tierName: "Vanguard",
    },
    type: "learning",
    title: "Accountability Retro: Habit Stacking Wins",
    content:
      "Quick reflection shared with close friends: morning walk immediately followed by a 45-min journaling session has eliminated all morning friction.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    publishingType: PublishingType.FRIENDS,
    metadata: {
      categoryTag: "Mindfulness",
      keyTakeaway: "Stack new habits immediately behind established morning routines.",
      xpEarned: 45,
    },
    reactions: { fire: 14, clap: 11, rocket: 6, inspired: 9 },
    userReactions: { clap: true },
  },
  {
    id: "seed-4",
    user: {
      username: "marcus_w",
      displayName: "Marcus Wright",
      avatarUrl: null,
      level: 9,
      tierName: "Champion",
    },
    type: "progress",
    title: "Daily Habit Routine Cleared",
    content:
      "Crushed reading 20 pages of 'Designing Data-Intensive Applications', drank 3L of water, and logged 10k steps before 6 PM.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(), // 8 hours ago
    publishingType: PublishingType.PUBLIC,
    metadata: {
      habitName: "Reading & Well-being",
      progressValue: 100,
      targetValue: 100,
      unit: "%",
      streakDays: 8,
      xpEarned: 40,
    },
    reactions: { fire: 7, clap: 10, rocket: 2, inspired: 4 },
    userReactions: {},
  },
];

const STORAGE_KEY = "upfler_social_feed_v3";

function loadSavedPosts(): FeedPost[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_POSTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore parse error
  }
  return SEED_POSTS;
}

function savePosts(posts: FeedPost[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // ignore storage error
  }
}

export type FeedFilterType = "all" | "interests" | "following" | "my_logs";

interface SocialFeedState {
  posts: FeedPost[];
  filter: FeedFilterType;
  setFilter: (filter: FeedFilterType) => void;
  addPost: (data: CreatePostData, user: PostUser) => void;
  toggleReaction: (postId: string, reaction: ReactionType) => void;
  deletePost: (postId: string) => void;
}

export const useSocialFeedStore = create<SocialFeedState>((set) => ({
  posts: loadSavedPosts(),
  filter: "all",

  setFilter: (filter) => set({ filter }),

  addPost: (data, user) => {
    set((state) => {
      const newPost: FeedPost = {
        id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        user,
        type: data.type,
        title: data.title,
        content: data.content,
        createdAt: new Date().toISOString(),
        publishingType: data.publishingType,
        metadata: data.metadata,
        reactions: { fire: 0, clap: 0, rocket: 0, inspired: 0 },
        userReactions: {},
      };
      const updated = [newPost, ...state.posts];
      savePosts(updated);
      return { posts: updated };
    });
  },

  toggleReaction: (postId, reaction) => {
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

      savePosts(updated);
      return { posts: updated };
    });
  },

  deletePost: (postId) => {
    set((state) => {
      const updated = state.posts.filter((p) => p.id !== postId);
      savePosts(updated);
      return { posts: updated };
    });
  },
}));

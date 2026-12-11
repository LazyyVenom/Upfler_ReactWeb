import type {
  UserHabitProgress,
  TemplateData,
} from "@/features/habits/types/habits";
import type { XpData } from "@/features/gamification/types/xpStatus";
import type { PublishingType } from "@/shared/types/publishing_types";
import type { SocialProfile } from "@/features/social/types/socialProfile";

export type Interest = {
  id: string;
  name: string;
  icon_url: string;
};

export type UserGoal = {
  id: string;
  title: string;
  publishing_type?: PublishingType;
};

export type UserTask = {
  title: string;
  completed: boolean;
  end_time: string | null;
  publishing_type?: PublishingType;
};

export type UserLearning = {
  id: string;
  user_id: string;
  title: string;
  takeaway?: string | null;
  category?: string | null;
  publishing_type?: PublishingType;
  created_at: string;
  updated_at: string;
};

export type UserProgressTracker = {
  id: string;
  title: string;
  current_value: number;
  target_value: number;
  unit_label: string | null;
  unit_position: string;
  step: number;
  color_theme: string | null;
  publishing_type?: PublishingType;
  created_at: string;
};

export type UserInfo = {
  name: string;
  username: string;
  bio: string | null;
  avatar_url: string | null;
  country_code: string | null;
  mine?: boolean;
  follows_you?: boolean;
  you_follow?: boolean;
  followers: number;
  following: number;
  xp_status: XpData;
  habit_templates: TemplateData[];
  interests: Interest[];
  social_profiles: SocialProfile[];
  user_progress: Record<string, UserHabitProgress[]>;
  goals: Record<string, UserGoal[]>;
  tasks: Record<string, UserTask[]>;
  progress_trackers: Record<string, UserProgressTracker[]>;
  learnings: Record<string, UserLearning[]>;
};

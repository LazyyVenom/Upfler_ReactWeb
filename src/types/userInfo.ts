import type { UserHabitProgress, TemplateData } from "./habits";
import type { XpData } from "./xpStatus";
import type { PublishingType } from "./publishing_types";

export type SocialProfile = {
  id: string;
  platform: string;
  url: string;
};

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
  end_time: string;
  publishing_type?: PublishingType;
};

export type UserInfo = {
  name: string;
  username: string;
  bio: string;
  avatar_url: string;
  country_code: string;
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
};

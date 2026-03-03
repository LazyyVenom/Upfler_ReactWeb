import type { UserHabitProgress, TemplateData } from "./habits";
import type { XpData } from "./xpStatus";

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
};

export type UserTask = {
  title: string;
  completed: boolean;
  end_time: string;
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
  user_progress: Record<string, UserHabitProgress[]>;
  habit_templates: TemplateData[];
  interests: Interest[];
  social_profiles: SocialProfile[];
  goals: Record<string, UserGoal[]>;
  tasks: Record<string, UserTask[]>;
};

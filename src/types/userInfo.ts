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

export type UserInfo = {
  name: string;
  username: string;
  bio: string;
  avatar_url: string;
  country_code: string;
  mine?: boolean;
  followers: number;
  following: number;
  xp_status: XpData;
  user_progress: UserHabitProgress[];
  habit_templates: TemplateData[];
  interests: Interest[];
  social_profiles: SocialProfile[];
};

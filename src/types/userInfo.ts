export type UserInfo = {
  username: string;
  mine?: boolean;
  bio?: string;
  socialProfiles?: { platform: string; url: string }[];
  interests?: string[];
  habits?: string[];
};

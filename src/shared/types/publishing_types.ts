export const PublishingType = {
  PRIVATE: "PRIVATE",
  PUBLIC: "PUBLIC",
  FRIENDS: "FRIENDS",
} as const;

export type PublishingType =
  (typeof PublishingType)[keyof typeof PublishingType];

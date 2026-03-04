import api, { endpoints } from "./api";

export async function followUser(username: string): Promise<void> {
  await api.put(`${endpoints.follow_unfollow}/${username}`);
}

export async function unfollowUser(username: string): Promise<void> {
  await api.delete(`${endpoints.follow_unfollow}/${username}`);
}

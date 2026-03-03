import api, { endpoints } from "./api";

export async function followUser(username: string): Promise<void> {
  await api.post(`${endpoints.follows}/${username}`);
}

export async function unfollowUser(username: string): Promise<void> {
  await api.delete(`${endpoints.follows}/${username}`);
}

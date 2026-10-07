import api, { endpoints } from "@/core/api/client";

export async function checkUsernameAvailable(
  username: string,
  signal?: AbortSignal,
): Promise<boolean> {
  const res = await api.get<{ available: boolean }>(
    endpoints.username_available,
    { params: { username }, signal },
  );
  return res.data.available;
}

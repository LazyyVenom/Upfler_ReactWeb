import axios from "axios";
import { env } from "@/core/config/env";
import { endpoints } from "@/core/api/endpoints";

export async function isAccessTokenValid(accessToken: string): Promise<boolean> {
  try {
    await axios.get(env.apiBaseUrl + endpoints.me, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return true;
  } catch {
    return false;
  }
}

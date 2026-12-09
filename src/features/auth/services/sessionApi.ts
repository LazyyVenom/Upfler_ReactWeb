import axios from "axios";
import { env } from "@/core/config/env";
import { endpoints } from "@/core/api/endpoints";

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export async function exchangeGoogleCode(
  code: string,
  codeVerifier: string,
  username?: string | null,
): Promise<TokenPair> {
  const { data } = await axios.post<TokenPair>(
    env.apiBaseUrl + endpoints.google_exchange,
    {
      code,
      code_verifier: codeVerifier,
      ...(username ? { username } : {}),
    },
  );
  return data;
}

export function revokeSession(refreshToken: string) {
  void axios
    .post(env.apiBaseUrl + endpoints.logout, { refresh_token: refreshToken })
    .catch(() => undefined);
}

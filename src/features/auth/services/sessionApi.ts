import { env } from "@/core/config/env";
import { endpoints } from "@/core/api/endpoints";
import { send } from "@/core/api/http";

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
  const { data } = await send<TokenPair>({
    url: env.apiBaseUrl + endpoints.google_exchange,
    method: "post",
    data: {
      code,
      code_verifier: codeVerifier,
      ...(username ? { username } : {}),
    },
  });
  return data;
}

export function revokeSession(refreshToken: string) {
  void send({
    url: env.apiBaseUrl + endpoints.logout,
    method: "post",
    data: { refresh_token: refreshToken },
  }).catch(() => undefined);
}

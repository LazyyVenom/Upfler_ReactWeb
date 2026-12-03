const VERIFIER_KEY = "upfler-google-pkce-verifier";
const VERIFIER_CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
const VERIFIER_LENGTH = 64;
const CALLBACK_PATH = "/google-callback";

let callbackParams: URLSearchParams | null = null;

function generateVerifier(): string {
  const bytes = new Uint8Array(VERIFIER_LENGTH);
  const limit = 256 - (256 % VERIFIER_CHARSET.length);
  let result = "";
  while (result.length < VERIFIER_LENGTH) {
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < limit && result.length < VERIFIER_LENGTH) {
        result += VERIFIER_CHARSET[byte % VERIFIER_CHARSET.length];
      }
    }
  }
  return result;
}

function base64Url(buffer: ArrayBuffer): string {
  let binary = "";
  for (const byte of new Uint8Array(buffer)) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function createGoogleChallenge(): Promise<string> {
  const verifier = generateVerifier();
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  return base64Url(digest);
}

export function takeGoogleVerifier(): string | null {
  const value = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  return value && value.length === VERIFIER_LENGTH ? value : null;
}

export function captureGoogleCallbackParams() {
  if (window.location.pathname !== CALLBACK_PATH) return;
  callbackParams = new URLSearchParams(window.location.search);
  window.history.replaceState(window.history.state, "", CALLBACK_PATH);
}

export function takeGoogleCallbackParams(): URLSearchParams {
  const params = callbackParams ?? new URLSearchParams(window.location.search);
  callbackParams = null;
  if (window.location.pathname === CALLBACK_PATH && window.location.search) {
    window.history.replaceState(window.history.state, "", CALLBACK_PATH);
  }
  return params;
}

import { validateUsername } from "@/features/auth/validation/authSchemas";

export const GOOGLE_RETURN_KEY = "upfler-google-return";
const GOOGLE_USERNAME_KEY = "upfler-google-username";

export function takeGoogleReturnPath(): string | null {
  const value = sessionStorage.getItem(GOOGLE_RETURN_KEY);
  sessionStorage.removeItem(GOOGLE_RETURN_KEY);
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export function setGoogleClaimUsername(username: string | null) {
  const clean = username?.trim().toLowerCase() ?? "";
  if (clean && validateUsername(clean) === null) {
    sessionStorage.setItem(GOOGLE_USERNAME_KEY, clean);
  } else {
    sessionStorage.removeItem(GOOGLE_USERNAME_KEY);
  }
}

export function takeGoogleClaimUsername(): string | null {
  const value = sessionStorage.getItem(GOOGLE_USERNAME_KEY);
  sessionStorage.removeItem(GOOGLE_USERNAME_KEY);
  const clean = value?.trim().toLowerCase() ?? "";
  return clean && validateUsername(clean) === null ? clean : null;
}

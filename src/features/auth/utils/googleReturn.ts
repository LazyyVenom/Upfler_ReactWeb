export const GOOGLE_RETURN_KEY = "upfler-google-return";

export function takeGoogleReturnPath(): string | null {
  const value = sessionStorage.getItem(GOOGLE_RETURN_KEY);
  sessionStorage.removeItem(GOOGLE_RETURN_KEY);
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

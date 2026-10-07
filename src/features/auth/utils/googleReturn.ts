export const GOOGLE_RETURN_KEY = "upfler_google_return_to";

export function consumeGoogleReturnPath(): string | null {
  const path = sessionStorage.getItem(GOOGLE_RETURN_KEY);
  sessionStorage.removeItem(GOOGLE_RETURN_KEY);
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}

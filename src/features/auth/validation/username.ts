const RESERVED_USERNAMES = new Set(["me", "suggested", "profile", "interests"]);

export function sanitizeUsernameInput(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^u\//i, "")
    .replace(/^@/, "")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 25);
}

export function validateUsername(value: string): string | null {
  const name = value.trim().toLowerCase();
  if (name.length < 1) return "Username is required";
  if (name.length < 3) return "Username must be at least 3 characters";
  if (name.length > 25) return "Username must be 25 characters or fewer";
  if (!/^[a-z0-9_]+$/.test(name)) return "Username can only contain letters, numbers, and underscores";
  if (RESERVED_USERNAMES.has(name) || name.startsWith("deleted_")) return "Username is reserved";
  return null;
}

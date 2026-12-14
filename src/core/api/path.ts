const USERNAME = /^[A-Za-z0-9_]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUsername(value: unknown): value is string {
  return typeof value === "string" && USERNAME.test(value);
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

export function seg(value: string | number): string {
  const text = String(value);
  if (text === "" || text === "." || text === "..") throw new Error("Invalid path segment");
  return encodeURIComponent(text);
}

export function apiPath(base: string, ...segments: (string | number)[]): string {
  return [base.replace(/\/+$/, ""), ...segments.map(seg)].join("/");
}

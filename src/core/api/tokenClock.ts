const OFFSET_KEY = "upfler-clock-offset";
const EXPIRY_SKEW_SECONDS = 30;
const RECENT_ISSUE_SECONDS = 60;

interface Claims {
  exp?: unknown;
  iat?: unknown;
}

let offsetMs: number | null = null;
let lastIssuedAt: number | null = null;

function claimsOf(token: string): Claims | null {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const claims = JSON.parse(json) as unknown;
    return claims && typeof claims === "object" ? (claims as Claims) : null;
  } catch {
    return null;
  }
}

function clockOffsetMs(): number {
  if (offsetMs === null) {
    const stored = Number(localStorage.getItem(OFFSET_KEY));
    offsetMs = Number.isFinite(stored) ? stored : 0;
  }
  return offsetMs;
}

function serverNowSeconds(): number {
  return (Date.now() + clockOffsetMs()) / 1000;
}

export function noteTokenIssued(token: string): void {
  lastIssuedAt = performance.now();
  const iat = claimsOf(token)?.iat;
  if (typeof iat !== "number") return;
  offsetMs = Math.round(iat * 1000 - Date.now());
  try {
    localStorage.setItem(OFFSET_KEY, String(offsetMs));
  } catch {
    return;
  }
}

export function needsProactiveRefresh(token: string): boolean {
  if (lastIssuedAt !== null && performance.now() - lastIssuedAt < RECENT_ISSUE_SECONDS * 1000) {
    return false;
  }
  const claims = claimsOf(token);
  if (!claims || typeof claims.exp !== "number") return false;
  const now = serverNowSeconds();
  if (typeof claims.iat === "number" && now - claims.iat < RECENT_ISSUE_SECONDS) return false;
  return claims.exp - EXPIRY_SKEW_SECONDS <= now;
}

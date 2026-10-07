import { useEffect, useState } from "react";
import { checkUsernameAvailable } from "../services/usernameApi";

export type UsernameAvailability =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "error";

const DEBOUNCE_MS = 400;

export function useUsernameAvailability(
  username: string,
  enabled: boolean,
): UsernameAvailability {
  const normalized = username.trim().toLowerCase();
  const [result, setResult] = useState<{
    username: string;
    status: UsernameAvailability;
  } | null>(null);

  useEffect(() => {
    if (!enabled || !normalized) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      checkUsernameAvailable(normalized, controller.signal)
        .then((available) =>
          setResult({
            username: normalized,
            status: available ? "available" : "taken",
          }),
        )
        .catch(() => {
          if (!controller.signal.aborted) {
            setResult({ username: normalized, status: "error" });
          }
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [normalized, enabled]);

  if (!enabled || !normalized) return "idle";
  if (result?.username !== normalized) return "checking";
  return result.status;
}

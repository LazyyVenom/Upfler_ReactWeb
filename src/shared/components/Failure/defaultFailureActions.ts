import type { FailureAction } from "./FailureActions";
import type { FailureKind } from "./failureKind";
import { reloadAfterFailure } from "@/core/cache/boot";

const reload = reloadAfterFailure;

export function defaultFailureActions(
  kind: FailureKind,
  isLoggedIn: boolean,
  onRetry?: () => void,
): FailureAction[] {
  const home = isLoggedIn ? "/home" : "/";
  switch (kind) {
    case "notFound":
      return [
        isLoggedIn
          ? { label: "Back to your dashboard", to: "/home", primary: true }
          : { label: "Go home", to: "/", primary: true },
        { label: "Browse habits", to: "/habits" },
      ];
    case "crash":
      return [
        { label: "Reload", onClick: reload, primary: true },
        { label: "Go home", href: home },
      ];
    case "update":
      return [{ label: "Reload", onClick: reload, primary: true }];
    default:
      return [
        onRetry
          ? { label: "Try again", onClick: onRetry, primary: true }
          : { label: "Reload", onClick: reload, primary: true },
        { label: "Go home", to: home },
      ];
  }
}

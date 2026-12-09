import { Link, useLocation } from "react-router-dom";

export function AuthLinks() {
  const location = useLocation();
  return (
    <div className="flex items-center gap-1 sm:gap-2 shrink-0">
      <Link
        to="/login"
        state={{ from: location }}
        className="text-xs font-medium px-2.5 sm:px-3 py-1.5 whitespace-nowrap text-ui-text-secondary hover:text-ui-text transition-colors"
      >
        Sign in
      </Link>
      <Link
        to="/signup"
        state={{ from: location }}
        className="text-xs font-medium px-3 sm:px-3.5 py-1.5 whitespace-nowrap rounded-xl bg-ui-bold text-ui-text-inverse hover:opacity-90 transition-all active:scale-95"
      >
        Join UpFler
      </Link>
    </div>
  );
}

export function JoinCta({ title }: { title: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
      <span className="text-sm font-semibold text-ui-text">{title}</span>
      <AuthLinks />
    </div>
  );
}

import { Link } from "react-router-dom";

const linkClass =
  "underline underline-offset-2 text-ui-text-secondary hover:text-ui-text transition-colors";

export function AuthConsent() {
  return (
    <p className="text-center text-xs leading-relaxed text-ui-text-muted">
      By continuing, you agree to our{" "}
      <Link to="/terms" className={linkClass}>
        Terms of Use
      </Link>{" "}
      and{" "}
      <Link to="/privacy" className={linkClass}>
        Privacy Policy
      </Link>{" "}
      and confirm you are 13 or older.
    </p>
  );
}

import { Link, useLocation } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

export const NAV_LINK_CLASS =
  "lp-link inline-flex items-center h-11 whitespace-nowrap text-sm font-semibold px-3 sm:font-medium text-ui-text sm:text-ui-text-secondary";

export const NAV_BUTTON_CLASS =
  "lp-btn inline-flex items-center gap-1.5 h-11 whitespace-nowrap text-sm font-semibold px-4 rounded-xl bg-ui-bold text-ui-text-inverse shadow-sm";

interface AuthLinkProps {
  returnHere?: boolean;
  className?: string;
}

function useReturnState(returnHere: boolean) {
  const location = useLocation();
  return returnHere ? { from: location } : undefined;
}

export function LoginLink({ returnHere = false, className = "" }: AuthLinkProps) {
  const state = useReturnState(returnHere);
  return (
    <Link to="/login" state={state} className={`${NAV_LINK_CLASS} ${className}`}>
      Log In
    </Link>
  );
}

export function JoinLink({ returnHere = false, className = "" }: AuthLinkProps) {
  const state = useReturnState(returnHere);
  return (
    <Link to="/signup" state={state} className={`${NAV_BUTTON_CLASS} ${className}`}>
      <span>Join</span>
      <FiArrowRight className="lp-arrow w-3.5 h-3.5" />
    </Link>
  );
}

interface AuthLinksProps {
  returnHere?: boolean;
  joinOnPhone?: boolean;
}

export function AuthLinks({ returnHere = true, joinOnPhone = true }: AuthLinksProps) {
  return (
    <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
      <LoginLink returnHere={returnHere} />
      <JoinLink
        returnHere={returnHere}
        className={joinOnPhone ? "" : "max-sm:hidden"}
      />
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

import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { useAuthStore } from "@/features/auth/store/authStore";
import {
  AuthLinks,
  NAV_BUTTON_CLASS,
  NAV_LINK_CLASS,
} from "@/features/auth/components/AuthLinks";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";

export function NavActions({ returnHere = false }: { returnHere?: boolean }) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return (
    <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
      <ThemeToggle className="w-11 h-11 inline-flex items-center justify-center" />

      <Link to="/blogs" className={`${NAV_LINK_CLASS} max-sm:hidden`}>
        Blogs
      </Link>

      {isAuthenticated ? (
        <Link to="/home" className={NAV_BUTTON_CLASS}>
          <span>Open app</span>
          <FiArrowRight className="lp-arrow w-3.5 h-3.5" />
        </Link>
      ) : (
        <AuthLinks returnHere={returnHere} joinOnPhone={false} />
      )}
    </div>
  );
}

export default NavActions;

import { Link } from "react-router-dom";
import { useThemeStore } from "@/shared/store/themeStore";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";

export function NavBrand({ to = "/" }: { to?: string }) {
  const theme = useThemeStore((s) => s.theme);
  return (
    <Link
      to={to}
      className="flex items-center gap-2 sm:gap-2.5 h-11 shrink-0 text-ui-text font-bold tracking-tight text-lg"
    >
      <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center shadow-xs">
        <img
          src={theme === "dark" ? upflerIconLight : upflerIconDark}
          alt="UpFler Logo"
          className="w-8 h-8 object-contain"
        />
      </div>
      <span>UpFler</span>
    </Link>
  );
}

export default NavBrand;

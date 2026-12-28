import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { useThemeStore } from "@/shared/store/themeStore";

export function BrandIcon({ alt = "" }: { alt?: string }) {
  const theme = useThemeStore((s) => s.theme);
  return (
    <img
      src={theme === "dark" ? upflerIconLight : upflerIconDark}
      alt={alt}
      width={32}
      height={32}
      className="w-8 h-8 rounded-lg shadow-xs shrink-0"
    />
  );
}

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 text-lg font-bold tracking-tight text-ui-text-heading">
      <BrandIcon />
      <span>UpFler</span>
    </span>
  );
}

import { FiMoon, FiSun } from "react-icons/fi";
import { useThemeStore } from "@/shared/store/themeStore";

interface ThemeToggleProps {
  className?: string;
}

function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  return (
    <button
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      className={`p-2 rounded-xl text-ui-text-secondary hover:text-ui-text hover:bg-ui-hover border border-transparent hover:border-ui-border transition-colors cursor-pointer ${className}`}
    >
      {theme === "dark" ? (
        <FiSun className="w-4 h-4" />
      ) : (
        <FiMoon className="w-4 h-4" />
      )}
    </button>
  );
}

export default ThemeToggle;

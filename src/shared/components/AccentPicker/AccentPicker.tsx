import { useAccentStore } from "@/shared/store/accentStore";
import { useThemeStore } from "@/shared/store/themeStore";
import { ACCENTS, ACCENT_IDS } from "@/shared/theme/accents";

interface AccentPickerProps {
  className?: string;
}

function AccentPicker({ className = "" }: AccentPickerProps) {
  const accent = useAccentStore((s) => s.accent);
  const setAccent = useAccentStore((s) => s.setAccent);
  const theme = useThemeStore((s) => s.theme);

  return (
    <div
      role="radiogroup"
      aria-label="Account accent colour"
      className={`grid grid-cols-8 w-full sm:flex sm:w-auto sm:items-center sm:flex-nowrap ${className}`}
    >
      {ACCENT_IDS.map((id) => {
        const selected = id === accent;
        const color = ACCENTS[id][theme].value;
        return (
          <button
            key={id}
            role="radio"
            aria-checked={selected}
            aria-label={ACCENTS[id].label}
            title={`${ACCENTS[id].label} (${theme === "dark" ? "Dark" : "Light"} shade)`}
            onClick={() => setAccent(id)}
            className="group flex h-11 items-center justify-center cursor-pointer sm:size-7 shrink-0"
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: color }}
              className={`size-5 sm:size-3.5 rounded-full transition-all group-hover:scale-125 ${
                selected
                  ? "ring-2 ring-offset-1.5 ring-ui-text ring-offset-ui-surface scale-110"
                  : "opacity-85 group-hover:opacity-100"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export default AccentPicker;

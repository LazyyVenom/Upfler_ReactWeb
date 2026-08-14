import { useAccentStore } from "@/shared/store/accentStore";
import { ACCENTS, ACCENT_IDS } from "@/shared/theme/accents";

interface AccentPickerProps {
  className?: string;
}

function AccentPicker({ className = "" }: AccentPickerProps) {
  const accent = useAccentStore((s) => s.accent);
  const setAccent = useAccentStore((s) => s.setAccent);

  return (
    <div
      role="radiogroup"
      aria-label="Account accent colour"
      className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`}
    >
      {ACCENT_IDS.map((id) => {
        const selected = id === accent;
        return (
          <button
            key={id}
            role="radio"
            aria-checked={selected}
            aria-label={ACCENTS[id].label}
            title={ACCENTS[id].label}
            onClick={() => setAccent(id)}
            style={{ backgroundColor: ACCENTS[id].value }}
            className={`h-5 w-5 rounded-full transition-transform cursor-pointer hover:scale-110 ${
              selected
                ? "ring-2 ring-offset-2 ring-ui-text ring-offset-ui-surface"
                : ""
            }`}
          />
        );
      })}
    </div>
  );
}

export default AccentPicker;

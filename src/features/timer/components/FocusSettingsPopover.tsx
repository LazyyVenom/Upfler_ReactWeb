import React, { useEffect, useRef, useState } from "react";
import { FaCog } from "react-icons/fa";
import { Button } from "@/shared/components/Button";
import { MicroCheckbox } from "@/shared/components/Checkbox";
import { DEFAULT_FOCUS_SETTINGS, useFocusSessionsStore } from "../store/focusSessionsStore";

interface NumberField {
  key: "short_break_minutes" | "long_break_minutes" | "long_break_interval";
  label: string;
  min: number;
  max: number;
}

const FIELDS: NumberField[] = [
  { key: "short_break_minutes", label: "Short break (min)", min: 1, max: 60 },
  { key: "long_break_minutes", label: "Long break (min)", min: 1, max: 60 },
  { key: "long_break_interval", label: "Sessions per long break", min: 2, max: 12 },
];

type Draft = Record<NumberField["key"], string>;

export const FocusSettingsPopover: React.FC = () => {
  const settings = useFocusSessionsStore((s) => s.settings);
  const saveSettings = useFocusSessionsStore((s) => s.saveSettings);

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [autoLog, setAutoLog] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const toggle = () => {
    if (!open) {
      const current = settings ?? DEFAULT_FOCUS_SETTINGS;
      setDraft({
        short_break_minutes: String(current.short_break_minutes),
        long_break_minutes: String(current.long_break_minutes),
        long_break_interval: String(current.long_break_interval),
      });
      setAutoLog(current.auto_log);
    }
    setOpen(!open);
  };

  const values = draft
    ? FIELDS.map((f) => {
        const n = Number(draft[f.key]);
        return Number.isInteger(n) && n >= f.min && n <= f.max ? n : null;
      })
    : [];
  const valid = values.length === FIELDS.length && values.every((v) => v !== null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const [short, long, interval] = values as number[];
    void saveSettings({
      short_break_minutes: short,
      long_break_minutes: long,
      long_break_interval: interval,
      auto_log: autoLog,
    });
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        title="Timer settings"
        aria-label="Timer settings"
        aria-expanded={open}
        className={`inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-ui-surface border text-ui-text-muted hover:text-ui-text transition-all cursor-pointer shadow-2xs ${
          open ? "border-ui-border-bold text-ui-text" : "border-ui-border hover:border-ui-border-bold"
        }`}
      >
        <FaCog size={12} />
      </button>

      {open && draft && (
        <form
          onSubmit={handleSave}
          className="absolute left-1/2 -translate-x-1/2 sm:left-auto sm:right-0 sm:translate-x-0 top-full mt-2 z-50 w-64 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-ui-border bg-ui-surface-raised shadow-xl p-3 flex flex-col gap-2.5"
        >
          {FIELDS.map((f) => (
            <label key={f.key} className="flex items-center justify-between gap-3 text-xs text-ui-text">
              <span className="font-semibold">{f.label}</span>
              <input
                type="number"
                min={f.min}
                max={f.max}
                step={1}
                value={draft[f.key]}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                className="w-16 px-2 py-1 text-xs text-center tabular-nums bg-ui-surface border border-ui-border rounded-lg text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
              />
            </label>
          ))}

          <div className="flex items-center justify-between gap-3 text-xs text-ui-text">
            <span className="font-semibold">Log to attached habit</span>
            <MicroCheckbox
              checked={autoLog}
              onChange={setAutoLog}
              size="sm"
              ariaLabel="Log to attached habit"
            />
          </div>

          <Button type="submit" size="sm" fullWidth disabled={!valid}>
            Save
          </Button>
        </form>
      )}
    </div>
  );
};

export default FocusSettingsPopover;

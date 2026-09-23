import React, { useState, useRef, useEffect, useMemo } from "react";
import type { UserHabitProgress } from "@/features/habits/types/habits";
import { sortHabitsByTimeDetection } from "../utils/habitTimeDetector";
import { FaChevronDown, FaCheck, FaBullseye, FaBolt } from "react-icons/fa";

interface HabitLinkDropdownProps {
  habits: UserHabitProgress[];
  selectedHabitId: string | null;
  onSelectHabit: (habitId: string | null) => void;
  className?: string;
}

export const HabitLinkDropdown: React.FC<HabitLinkDropdownProps> = ({
  habits,
  selectedHabitId,
  onSelectHabit,
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { detected, others } = useMemo(() => {
    return sortHabitsByTimeDetection(habits);
  }, [habits]);

  // Auto-select first detected habit if none selected and detected habits exist
  useEffect(() => {
    if (!selectedHabitId && detected.length > 0) {
      onSelectHabit(detected[0].habit.template_id);
    }
  }, [selectedHabitId, detected, onSelectHabit]);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const selectedHabit = habits.find((h) => h.template_id === selectedHabitId);
  const selectedDetected = detected.find((d) => d.habit.template_id === selectedHabitId);

  return (
    <div ref={dropdownRef} className={`relative w-full ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-ui-border bg-ui-surface hover:bg-ui-hover text-xs transition-colors cursor-pointer text-left shadow-2xs group"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {selectedHabit ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-ui-accent shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-ui-text truncate leading-tight">
                  {selectedHabit.name}
                </span>
                <span className="text-[10px] text-ui-text-muted truncate leading-tight">
                  {selectedDetected?.detectedBadge || "Routine Linked"} &middot; {selectedHabit.value}/
                  {selectedHabit.target_value} {selectedHabit.unit_abbreviation || ""}
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5 text-ui-text-muted truncate">
              <FaBullseye size={11} className="shrink-0 text-ui-accent" />
              <span className="font-medium truncate">Link to Routine (Optional)</span>
            </div>
          )}
        </div>

        <FaChevronDown
          size={10}
          className={`text-ui-text-muted group-hover:text-ui-text transition-transform shrink-0 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 max-h-60 overflow-y-auto rounded-xl border border-ui-border bg-ui-surface-raised shadow-xl p-1.5 flex flex-col gap-1 backdrop-blur-md">
          {/* Unlinked Option */}
          <button
            type="button"
            onClick={() => {
              onSelectHabit(null);
              setIsOpen(false);
            }}
            className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer text-left ${
              !selectedHabitId
                ? "bg-ui-surface text-ui-accent font-semibold border border-ui-border"
                : "text-ui-text-muted hover:bg-ui-surface/60 hover:text-ui-text"
            }`}
          >
            <div className="flex items-center gap-2">
              <FaBullseye size={11} className="text-ui-text-muted" />
              <span>Free Focus (No habit linked)</span>
            </div>
            {!selectedHabitId && <FaCheck size={9} />}
          </button>

          {/* Detected Focus Routines */}
          {detected.length > 0 && (
            <div className="flex flex-col gap-0.5 pt-1 mt-1 border-t border-ui-border/60">
              <div className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-ui-accent flex items-center gap-1">
                <FaBolt size={8} />
                <span>Detected Time & Focus Routines</span>
              </div>

              {detected.map(({ habit, detectedBadge }) => {
                const isSelected = habit.template_id === selectedHabitId;
                return (
                  <button
                    key={habit.template_id}
                    type="button"
                    onClick={() => {
                      onSelectHabit(habit.template_id);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-ui-surface text-ui-accent font-semibold border border-ui-border"
                        : "text-ui-text hover:bg-ui-surface/60"
                    }`}
                  >
                    <div className="flex flex-col min-w-0 pr-1">
                      <span className="truncate">{habit.name}</span>
                      <div className="flex items-center gap-1 text-[10px] text-ui-text-muted">
                        <span className="font-semibold text-ui-accent">{detectedBadge}</span>
                        <span>&middot;</span>
                        <span>
                          {habit.value}/{habit.target_value} {habit.unit_abbreviation || ""}
                        </span>
                      </div>
                    </div>
                    {isSelected && <FaCheck size={9} className="shrink-0 text-ui-accent" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Other Routines */}
          {others.length > 0 && (
            <div className="flex flex-col gap-0.5 pt-1 mt-1 border-t border-ui-border/60">
              <div className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-ui-text-muted">
                Other Active Routines
              </div>

              {others.map(({ habit }) => {
                const isSelected = habit.template_id === selectedHabitId;
                return (
                  <button
                    key={habit.template_id}
                    type="button"
                    onClick={() => {
                      onSelectHabit(habit.template_id);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-ui-surface text-ui-accent font-semibold border border-ui-border"
                        : "text-ui-text hover:bg-ui-surface/60"
                    }`}
                  >
                    <div className="flex flex-col min-w-0 pr-1">
                      <span className="truncate">{habit.name}</span>
                      <span className="text-[10px] text-ui-text-muted">
                        {habit.value}/{habit.target_value} {habit.unit_abbreviation || ""}
                      </span>
                    </div>
                    {isSelected && <FaCheck size={9} className="shrink-0 text-ui-accent" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HabitLinkDropdown;

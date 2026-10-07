import type { UserHabitProgress } from "@/features/habits/types/habits";

export type DetectedUnitCategory = "minutes" | "hours" | "seconds" | "sessions" | "custom";

export interface HabitDetectionResult {
  habit: UserHabitProgress;
  isDetected: boolean;
  reason: "time_unit" | "focus_keyword" | "both" | "none";
  detectedBadge: string | null;
  detectedType: string | null;
  unitCategory: DetectedUnitCategory;
}

const TIME_UNIT_MINUTES = /^(min|mins|minute|minutes|m)$/i;
const TIME_UNIT_HOURS = /^(hr|hrs|hour|hours|h)$/i;
const TIME_UNIT_SECONDS = /^(sec|secs|second|seconds|s)$/i;
const TIME_UNIT_SESSIONS = /^(pomo|pomodoro|pomodoros|session|sessions|block|blocks)$/i;

const FOCUS_KEYWORDS: { pattern: RegExp; label: string }[] = [
  { pattern: /(code|coding|dev|programming|architecture|software|leetcode|dsa|algo|typescript|python|react)/i, label: "Coding & Tech" },
  { pattern: /(study|studying|exam|revision|homework|course|research|lecture|learn)/i, label: "Study & Learning" },
  { pattern: /(deep work|focus|work|writing|write|project)/i, label: "Deep Work" },
  { pattern: /(reading|read|book|books)/i, label: "Reading Sprint" },
  { pattern: /(meditation|meditate|mindfulness|breathwork|reflection)/i, label: "Mindfulness" },
  { pattern: /(workout|gym|exercise|fitness|training|run|running|mobility)/i, label: "Fitness Focus" },
];

export function detectHabitTimeType(habit: UserHabitProgress): HabitDetectionResult {
  const unit = (habit.unit_abbreviation || habit.unit_name || "").trim().toLowerCase();
  const name = habit.name.trim();

  let unitCategory: DetectedUnitCategory = "custom";
  let hasTimeUnit = false;
  let unitReason = "";

  if (TIME_UNIT_MINUTES.test(unit)) {
    unitCategory = "minutes";
    hasTimeUnit = true;
    unitReason = "Measured in Mins";
  } else if (TIME_UNIT_HOURS.test(unit)) {
    unitCategory = "hours";
    hasTimeUnit = true;
    unitReason = "Measured in Hours";
  } else if (TIME_UNIT_SECONDS.test(unit)) {
    unitCategory = "seconds";
    hasTimeUnit = true;
    unitReason = "Measured in Secs";
  } else if (TIME_UNIT_SESSIONS.test(unit)) {
    unitCategory = "sessions";
    hasTimeUnit = true;
    unitReason = "Measured in Sessions";
  }

  let matchedKeywordLabel: string | null = null;
  for (const { pattern, label } of FOCUS_KEYWORDS) {
    if (pattern.test(name)) {
      matchedKeywordLabel = label;
      break;
    }
  }

  const hasKeyword = matchedKeywordLabel !== null;

  if (hasTimeUnit) {
    return {
      habit,
      isDetected: true,
      reason: hasKeyword ? "both" : "time_unit",
      detectedBadge: hasKeyword ? matchedKeywordLabel : unitReason,
      detectedType: hasKeyword ? matchedKeywordLabel : unitReason,
      unitCategory,
    };
  }

  return {
    habit,
    isDetected: false,
    reason: "none",
    detectedBadge: null,
    detectedType: null,
    unitCategory: "custom",
  };
}

export function sortHabitsByTimeDetection(habits: UserHabitProgress[]): {
  detected: HabitDetectionResult[];
  others: HabitDetectionResult[];
  allRanked: HabitDetectionResult[];
} {
  const evaluated = habits.map(detectHabitTimeType);
  const detected = evaluated.filter((e) => e.isDetected);
  const others = evaluated.filter((e) => !e.isDetected);

  return {
    detected,
    others,
    allRanked: [...detected, ...others],
  };
}

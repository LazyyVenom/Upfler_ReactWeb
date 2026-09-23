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

/**
 * Evaluates whether a habit represents a time-based or focus activity
 * (e.g. coding, study, deep work, or habits measured in minutes/hours).
 */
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

  // Keyword detection from name
  let matchedKeywordLabel: string | null = null;
  for (const { pattern, label } of FOCUS_KEYWORDS) {
    if (pattern.test(name)) {
      matchedKeywordLabel = label;
      break;
    }
  }

  const hasKeyword = matchedKeywordLabel !== null;

  if (hasTimeUnit && hasKeyword) {
    return {
      habit,
      isDetected: true,
      reason: "both",
      detectedBadge: `⚡ ${matchedKeywordLabel}`,
      detectedType: matchedKeywordLabel,
      unitCategory,
    };
  }

  if (hasTimeUnit) {
    return {
      habit,
      isDetected: true,
      reason: "time_unit",
      detectedBadge: `⏱️ ${unitReason}`,
      detectedType: unitReason,
      unitCategory,
    };
  }

  if (hasKeyword) {
    return {
      habit,
      isDetected: true,
      reason: "focus_keyword",
      detectedBadge: `⚡ ${matchedKeywordLabel}`,
      detectedType: matchedKeywordLabel,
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

/**
 * Sorts habits so that detected focus/time habits appear first,
 * followed by other habits alphabetically.
 */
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

/**
 * Calculates how much progress value to log to a habit given completed focus minutes.
 */
export function calculateLogValueForMinutes(
  habit: UserHabitProgress,
  minutes: number
): { value: number; formattedText: string } {
  const detection = detectHabitTimeType(habit);

  if (detection.unitCategory === "minutes") {
    return {
      value: minutes,
      formattedText: `+${minutes} ${habit.unit_abbreviation || "mins"}`,
    };
  }

  if (detection.unitCategory === "hours") {
    // E.g. 25 mins => 0.4 hrs, 50 mins => 0.8 hrs
    const hrs = Math.round((minutes / 60) * 10) / 10;
    const finalVal = Math.max(0.1, hrs);
    return {
      value: finalVal,
      formattedText: `+${finalVal} ${habit.unit_abbreviation || "hrs"}`,
    };
  }

  if (detection.unitCategory === "sessions") {
    return {
      value: 1,
      formattedText: `+1 ${habit.unit_abbreviation || "session"}`,
    };
  }

  // Default fallback: 1 unit or proportional
  return {
    value: 1,
    formattedText: `+1 ${habit.unit_abbreviation || habit.unit_name || "log"}`,
  };
}

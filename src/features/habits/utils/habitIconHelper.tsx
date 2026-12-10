import React from "react";
import {
  FaTint,
  FaBrain,
  FaLaptopCode,
  FaDumbbell,
  FaMoon,
  FaBookOpen,
  FaLeaf,
} from "react-icons/fa";

type HabitIconComponent = React.ComponentType<{ size?: number; className?: string }>;

const RULES: [string[], HabitIconComponent][] = [
  [["water", "hydration", "drink"], FaTint],
  [["gym", "workout", "fitness", "exercise", "run"], FaDumbbell],
  [["meditation", "focus", "mind", "zen"], FaBrain],
  [["code", "coding", "architecture", "tech", "deep work"], FaLaptopCode],
  [["book", "read", "study", "learn", "growth"], FaBookOpen],
  [["reflection", "evening", "win", "night", "journal"], FaMoon],
];

function match(text: string): HabitIconComponent | null {
  const lower = text.toLowerCase();
  if (!lower) return null;
  return RULES.find(([words]) => words.some((w) => lower.includes(w)))?.[1] ?? null;
}

export function getHabitIconComponent(name = "", category = ""): HabitIconComponent {
  return match(name) ?? match(category) ?? FaLeaf;
}

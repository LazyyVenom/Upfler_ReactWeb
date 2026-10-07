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

export function getHabitIconComponent(name = "", category = ""): React.ComponentType<{ size?: number; className?: string }> {
  const text = `${name} ${category}`.toLowerCase();

  if (text.includes("water") || text.includes("hydration") || text.includes("drink")) {
    return FaTint;
  }
  if (
    text.includes("gym") ||
    text.includes("workout") ||
    text.includes("fitness") ||
    text.includes("exercise") ||
    text.includes("run")
  ) {
    return FaDumbbell;
  }
  if (
    text.includes("meditation") ||
    text.includes("focus") ||
    text.includes("mind") ||
    text.includes("zen")
  ) {
    return FaBrain;
  }
  if (
    text.includes("code") ||
    text.includes("coding") ||
    text.includes("architecture") ||
    text.includes("tech") ||
    text.includes("deep work")
  ) {
    return FaLaptopCode;
  }
  if (
    text.includes("book") ||
    text.includes("read") ||
    text.includes("study") ||
    text.includes("learn") ||
    text.includes("growth")
  ) {
    return FaBookOpen;
  }
  if (
    text.includes("reflection") ||
    text.includes("evening") ||
    text.includes("win") ||
    text.includes("night") ||
    text.includes("journal")
  ) {
    return FaMoon;
  }

  return FaLeaf;
}

const PLACEHOLDER_ICON_HOST = "placehold.co";

export function templateIconSrc(url: string | null | undefined): string | null {
  if (!url || url.includes(PLACEHOLDER_ICON_HOST)) return null;
  return url;
}

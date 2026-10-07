import { createElement } from "react";
import { getHabitIconComponent } from "../utils/habitIconHelper";

interface HabitIconProps {
  name: string;
  category?: string;
  size?: number;
  className?: string;
}

export function HabitIcon({ name, category, size, className }: HabitIconProps) {
  return createElement(getHabitIconComponent(name, category), { size, className });
}

export default HabitIcon;

import { describe, expect, it } from "vitest";
import { FaBookOpen, FaBrain, FaLeaf, FaMoon, FaTint } from "react-icons/fa";
import { getHabitIconComponent } from "./habitIconHelper";

describe("getHabitIconComponent", () => {
  it("resolves from the habit name before the category", () => {
    expect(getHabitIconComponent("Gratitude Journaling")).toBe(FaMoon);
    expect(getHabitIconComponent("Gratitude Journaling", "Mindfulness")).toBe(FaMoon);
  });

  it("falls back to the category when the name has no match", () => {
    expect(getHabitIconComponent("Breathwork", "Mindfulness")).toBe(FaBrain);
    expect(getHabitIconComponent("Daily Pages", "Learning")).toBe(FaBookOpen);
  });

  it("matches name keywords case-insensitively", () => {
    expect(getHabitIconComponent("Drink WATER")).toBe(FaTint);
  });

  it("uses the default icon when nothing matches", () => {
    expect(getHabitIconComponent("Gardening", "Hobbies")).toBe(FaLeaf);
    expect(getHabitIconComponent()).toBe(FaLeaf);
  });
});

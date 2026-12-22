import { describe, expect, it } from "vitest";
import {
  FaBriefcase,
  FaGraduationCap,
  FaHeartbeat,
  FaHome,
  FaPalette,
  FaPuzzlePiece,
  FaSpa,
  FaTasks,
  FaUserFriends,
  FaWallet,
} from "react-icons/fa";
import { FallbackInterestIcon, interestIcon } from "./interestIcons";

describe("interestIcon", () => {
  it.each([
    ["Health & Fitness", FaHeartbeat],
    ["Productivity", FaTasks],
    ["Learning & Education", FaGraduationCap],
    ["Social & Relationships", FaUserFriends],
    ["Finance & Budgeting", FaWallet],
    ["Creativity & Arts", FaPalette],
    ["Mindfulness & Wellbeing", FaSpa],
    ["Career & Professional", FaBriefcase],
    ["Home & Organization", FaHome],
    ["Hobbies & Recreation", FaPuzzlePiece],
  ])("maps %s to its own icon", (name, icon) => {
    expect(interestIcon(name)).toBe(icon);
  });

  it("matches slugs", () => {
    expect(interestIcon("career-professional")).toBe(FaBriefcase);
    expect(interestIcon("hobbies_recreation")).toBe(FaPuzzlePiece);
  });

  it("falls back to a neutral icon", () => {
    expect(interestIcon("Astronomy")).toBe(FallbackInterestIcon);
    expect(interestIcon("")).toBe(FallbackInterestIcon);
    expect(interestIcon(undefined)).toBe(FallbackInterestIcon);
  });
});

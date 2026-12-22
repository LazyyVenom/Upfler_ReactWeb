import type { IconType } from "react-icons";
import {
  FaBriefcase,
  FaGraduationCap,
  FaHeartbeat,
  FaHome,
  FaPalette,
  FaPuzzlePiece,
  FaSpa,
  FaTag,
  FaTasks,
  FaUserFriends,
  FaWallet,
} from "react-icons/fa";

const RULES: [string[], IconType][] = [
  [["health", "fitness"], FaHeartbeat],
  [["productiv"], FaTasks],
  [["learning", "education"], FaGraduationCap],
  [["social", "relationship"], FaUserFriends],
  [["finance", "budget", "money"], FaWallet],
  [["creativ", "art"], FaPalette],
  [["mindful", "wellbeing", "well-being"], FaSpa],
  [["career", "professional"], FaBriefcase],
  [["home", "organization", "organisation"], FaHome],
  [["hobb", "recreation"], FaPuzzlePiece],
];

export const FallbackInterestIcon = FaTag;

export function interestIcon(nameOrSlug: string | null | undefined): IconType {
  const text = (nameOrSlug ?? "").toLowerCase().replace(/[-_]+/g, " ");
  if (!text) return FallbackInterestIcon;
  return RULES.find(([words]) => words.some((w) => text.includes(w)))?.[1] ?? FallbackInterestIcon;
}

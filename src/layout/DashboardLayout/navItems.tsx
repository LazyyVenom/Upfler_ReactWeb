import type { ReactNode } from "react";
import {
  FaHome,
  FaBell,
  FaLeaf,
  FaBookmark,
  FaChartLine,
  FaTasks,
  FaUser,
  FaClock,
  FaLightbulb,
  FaPaw,
  FaMapMarkerAlt,
} from "react-icons/fa";

export interface NavItem {
  title: string;
  link: string;
  icon: ReactNode;
  showUnread?: boolean;
  primary?: boolean;
  inTopBar?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Home", link: "/home", icon: <FaHome />, primary: true },
  { title: "Habits", link: "/habits", icon: <FaLeaf />, primary: true },
  { title: "Tasks", link: "/tasks", icon: <FaTasks />, primary: true },
  { title: "Notifications", link: "/notifications", icon: <FaBell />, showUnread: true, inTopBar: true },
  { title: "Near you", link: "/near", icon: <FaMapMarkerAlt /> },
  { title: "Saved", link: "/saved", icon: <FaBookmark /> },
  { title: "Progress", link: "/progress", icon: <FaChartLine /> },
  { title: "Timer", link: "/timer", icon: <FaClock />, primary: true },
  { title: "Learnings", link: "/learnings", icon: <FaLightbulb /> },
  { title: "Pets", link: "/pets", icon: <FaPaw /> },
  { title: "You", link: "/you", icon: <FaUser />, inTopBar: true },
];

export const PRIMARY_NAV_ITEMS = NAV_ITEMS.filter((item) => item.primary);
export const SECONDARY_NAV_ITEMS = NAV_ITEMS.filter((item) => !item.primary && !item.inTopBar);

import React, { useState } from "react";
import { Link } from "react-router-dom";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { DarkButton } from "@/shared/components/Button/Buttons";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { IoFlame } from "react-icons/io5";
import {
  FaBell,
  FaCommentAlt,
  FaTrophy,
  FaUserPlus,
  FaTrash,
  FaMoon,
  FaClock,
  FaCheckDouble,
  FaCircle,
} from "react-icons/fa";

type NotificationCategory = "all" | "unread" | "streaks" | "social" | "system";

interface AppNotification {
  id: string;
  category: "streaks" | "social" | "system";
  title: string;
  message: string;
  timeAgo: string;
  isRead: boolean;
  user?: {
    username: string;
    name: string;
    avatarUrl?: string;
  };
  link?: string;
  actionText?: string;
  iconType: "streak" | "comment" | "trophy" | "follow" | "system";
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    category: "streaks",
    title: "🔥 Streak Milestone Reached!",
    message: "You've maintained your 14-day Deep Work streak! Keep the flame burning to unlock the Gold Flame badge.",
    timeAgo: "10m ago",
    isRead: false,
    link: "/habits",
    actionText: "View Habit",
    iconType: "streak",
  },
  {
    id: "notif-2",
    category: "social",
    title: "Alex Chen cheered on your progress",
    message: '"Incredible consistency with daily system design practice! What topic are you tackling next?"',
    timeAgo: "45m ago",
    isRead: false,
    user: {
      username: "alex_chen",
      name: "Alex Chen",
    },
    link: "/social",
    actionText: "Reply",
    iconType: "comment",
  },
  {
    id: "notif-3",
    category: "system",
    title: "⚡ Level Up: You Reached Level 12!",
    message: "Congratulations! You earned +150 XP from completing your daily focus quests and reached Master Builder rank.",
    timeAgo: "3h ago",
    isRead: false,
    link: "/leaderboards",
    actionText: "View Leaderboard",
    iconType: "trophy",
  },
  {
    id: "notif-4",
    category: "social",
    title: "Sarah Jenkins started following you",
    message: "Sarah noticed your shared focus areas in Software Engineering & Mindfulness.",
    timeAgo: "5h ago",
    isRead: true,
    user: {
      username: "sarah_j",
      name: "Sarah Jenkins",
    },
    link: "/u/sarah_j",
    actionText: "View Profile",
    iconType: "follow",
  },
  {
    id: "notif-5",
    category: "streaks",
    title: "⏰ Daily Habit Reminder",
    message: "Your evening habit 'Read 20 pages of System Architecture' is scheduled for 8:00 PM today.",
    timeAgo: "8h ago",
    isRead: true,
    link: "/habits",
    actionText: "Check Off",
    iconType: "streak",
  },
  {
    id: "notif-6",
    category: "system",
    title: "🏆 Leaderboard Division Update",
    message: "You climbed into the Top 10 in the Diamond Division! Only 120 XP needed to enter the Top 5.",
    timeAgo: "1d ago",
    isRead: true,
    link: "/leaderboards",
    actionText: "See Rankings",
    iconType: "trophy",
  },
  {
    id: "notif-7",
    category: "social",
    title: "Marcus Vance logged a new learning takeaway",
    message: 'Check out Marcus\'s note on "Zero-Cost Abstractions in Rust" attached to their morning session.',
    timeAgo: "2d ago",
    isRead: true,
    user: {
      username: "marcus_v",
      name: "Marcus Vance",
    },
    link: "/learnings",
    actionText: "Explore Learnings",
    iconType: "comment",
  },
];

function NotificationsMainSection() {
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeCategory, setActiveCategory] = useState<NotificationCategory>("all");

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const toggleReadStatus = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n))
    );
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const filteredNotifications = notifications.filter((item) => {
    if (activeCategory === "unread") return !item.isRead;
    if (activeCategory === "streaks") return item.category === "streaks";
    if (activeCategory === "social") return item.category === "social";
    if (activeCategory === "system") return item.category === "system";
    return true;
  });

  const categoryTabs: TabItem<NotificationCategory>[] = [
    { key: "all", label: "All", count: notifications.length },
    { key: "unread", label: "Unread", count: unreadCount },
    {
      key: "streaks",
      label: "Habits",
      count: notifications.filter((n) => n.category === "streaks").length,
    },
    {
      key: "social",
      label: "Social",
      count: notifications.filter((n) => n.category === "social").length,
    },
    {
      key: "system",
      label: "System",
      count: notifications.filter((n) => n.category === "system").length,
    },
  ];

  const getNotificationIcon = (type: AppNotification["iconType"]) => {
    switch (type) {
      case "streak":
        return <IoFlame className="text-amber-500/80 dark:text-amber-300/80" size={11} />;
      case "comment":
        return <FaCommentAlt className="text-blue-500" size={10} />;
      case "trophy":
        return <FaTrophy className="text-yellow-500" size={10} />;
      case "follow":
        return <FaUserPlus className="text-emerald-500" size={10} />;
      case "system":
      default:
        return <FaBell className="text-purple-500" size={10} />;
    }
  };

  return (
    <div className="w-full flex flex-col gap-3.5">
      {/* Page Header */}
      <PageHeader
        title="Notifications"
        badge={
          unreadCount > 0 ? (
            <span className="px-2 py-0.2 rounded-full text-[11px] font-bold bg-ui-accent text-ui-accent-contrast shadow-2xs">
              {unreadCount} new
            </span>
          ) : undefined
        }
        actions={
          unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-ui-accent hover:bg-ui-hover rounded-xl border border-ui-border transition-colors cursor-pointer"
            >
              <FaCheckDouble size={11} />
              <span>Mark all read</span>
            </button>
          ) : undefined
        }
      />

      {/* Shared UnderlineTabs */}
      <UnderlineTabs<NotificationCategory>
        tabs={categoryTabs}
        activeKey={activeCategory}
        onChange={setActiveCategory}
        size="sm"
      />

      {/* Compact Notification Items List */}
      {filteredNotifications.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {filteredNotifications.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleReadStatus(item.id)}
              className={`py-2 px-3 sm:py-2.5 sm:px-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 group shadow-2xs relative overflow-hidden ${
                item.isRead
                  ? "border-ui-border bg-ui-surface-raised hover:border-ui-border-bold"
                  : "border-ui-accent/40 bg-ui-accent/5 hover:border-ui-accent"
              }`}
            >
              {/* Unread indicator bar */}
              {!item.isRead && (
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-ui-accent" />
              )}

              {/* Left: Avatar or Icon Badge */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="relative shrink-0">
                  {item.user ? (
                    <UserAvatar
                      username={item.user.username}
                      name={item.user.name}
                      src={item.user.avatarUrl}
                      size="sm"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-ui-surface border border-ui-border flex items-center justify-center text-sm shadow-2xs">
                      {getNotificationIcon(item.iconType)}
                    </div>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-ui-surface border border-ui-border flex items-center justify-center shadow-2xs">
                    {getNotificationIcon(item.iconType)}
                  </span>
                </div>

                {/* Center Content */}
                <div className="flex flex-col min-w-0 flex-1 gap-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs sm:text-sm line-clamp-1 ${
                        item.isRead
                          ? "font-medium text-ui-text-heading"
                          : "font-bold text-ui-text"
                      }`}
                    >
                      {item.title}
                    </span>
                    {!item.isRead && (
                      <span className="text-ui-accent inline-flex items-center">
                        <FaCircle size={5} />
                      </span>
                    )}
                    <span className="text-[11px] text-ui-text-faded">
                      &bull; {item.timeAgo}
                    </span>
                  </div>

                  <p className="text-xs text-ui-text-muted line-clamp-1 leading-snug">
                    {item.message}
                  </p>
                </div>
              </div>

              {/* Right Action Links & Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                {item.link && (
                  <Link
                    to={item.link}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs font-semibold text-ui-accent hover:underline hidden sm:inline-block mr-1"
                  >
                    {item.actionText || "View"} &rarr;
                  </Link>
                )}

                <button
                  type="button"
                  title="Delete notification"
                  onClick={(e) => deleteNotification(item.id, e)}
                  className="p-1.5 text-xs text-ui-text-muted hover:text-ui-danger hover:bg-ui-surface rounded-lg transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
                >
                  <FaTrash size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-xl text-ui-text-muted">
            <FaBell />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold text-sm text-ui-text-heading">
              No notifications in this tab
            </h3>
            <p className="text-xs text-ui-text-muted max-w-sm">
              You're completely caught up! We'll notify you when new activity occurs.
            </p>
          </div>
          {activeCategory !== "all" && (
            <DarkButton onClick={() => setActiveCategory("all")}>
              View All Notifications
            </DarkButton>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationsRightSection() {
  const [streakWarnings, setStreakWarnings] = useState(true);
  const [socialMentions, setSocialMentions] = useState(true);
  const [dailyDigest, setDailyDigest] = useState(true);
  const [quietHours, setQuietHours] = useState(true);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Preferences Widget */}
      <RightSideWrapper heading="Notification Preferences" maxHeight="none">
        <div className="flex flex-col gap-3.5 text-xs w-full">
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setStreakWarnings(!streakWarnings)}
          >
            <div className="flex items-center gap-2">
              <IoFlame className="text-amber-500/80 dark:text-amber-300/80 text-sm" />
              <div className="flex flex-col">
                <span className="font-semibold text-ui-text">Streak Protection</span>
                <span className="text-[11px] text-ui-text-muted">
                  Alert 2h before streak reset
                </span>
              </div>
            </div>
            <button
              type="button"
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                streakWarnings ? "bg-ui-accent" : "bg-ui-surface border border-ui-border"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  streakWarnings ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div
            className="flex items-center justify-between cursor-pointer border-t border-ui-border pt-3"
            onClick={() => setSocialMentions(!socialMentions)}
          >
            <div className="flex items-center gap-2">
              <FaCommentAlt className="text-blue-500 text-sm" />
              <div className="flex flex-col">
                <span className="font-semibold text-ui-text">Social Cheers & Replies</span>
                <span className="text-[11px] text-ui-text-muted">
                  Comments on your daily logs
                </span>
              </div>
            </div>
            <button
              type="button"
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                socialMentions ? "bg-ui-accent" : "bg-ui-surface border border-ui-border"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  socialMentions ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div
            className="flex items-center justify-between cursor-pointer border-t border-ui-border pt-3"
            onClick={() => setDailyDigest(!dailyDigest)}
          >
            <div className="flex items-center gap-2">
              <FaClock className="text-purple-500 text-sm" />
              <div className="flex flex-col">
                <span className="font-semibold text-ui-text">Morning Briefing</span>
                <span className="text-[11px] text-ui-text-muted">
                  8:00 AM daily habits overview
                </span>
              </div>
            </div>
            <button
              type="button"
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                dailyDigest ? "bg-ui-accent" : "bg-ui-surface border border-ui-border"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  dailyDigest ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div
            className="flex items-center justify-between cursor-pointer border-t border-ui-border pt-3"
            onClick={() => setQuietHours(!quietHours)}
          >
            <div className="flex items-center gap-2">
              <FaMoon className="text-indigo-400 text-sm" />
              <div className="flex flex-col">
                <span className="font-semibold text-ui-text">Quiet Hours</span>
                <span className="text-[11px] text-ui-text-muted">
                  10:00 PM – 7:00 AM (Mute all)
                </span>
              </div>
            </div>
            <button
              type="button"
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                quietHours ? "bg-ui-accent" : "bg-ui-surface border border-ui-border"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  quietHours ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </RightSideWrapper>
    </div>
  );
}

function NotificationsPage() {
  return (
    <>
      <title>Notifications &middot; UpFler</title>
      <DashboardBase
        main={<NotificationsMainSection />}
        right={<NotificationsRightSection />}
      />
    </>
  );
}

export default NotificationsPage;

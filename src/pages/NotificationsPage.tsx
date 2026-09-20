import React, { useState } from "react";
import { Link } from "react-router-dom";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { CardItem, RightSideWrapper } from "@/shared/components";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { Button } from "@/shared/components/Button";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Badge } from "@/shared/components/Badge";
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
    title: "Streak Milestone Reached",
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
    link: "/home",
    actionText: "Reply",
    iconType: "comment",
  },
  {
    id: "notif-3",
    category: "system",
    title: "Level Up: You Reached Level 12",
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
    title: "Daily Habit Reminder",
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
    title: "Leaderboard Division Update",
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
        return <IoFlame className="text-amber-500" size={12} />;
      case "comment":
        return <FaCommentAlt className="text-ui-accent" size={10} />;
      case "trophy":
        return <FaTrophy className="text-ui-accent" size={11} />;
      case "follow":
        return <FaUserPlus className="text-ui-success" size={11} />;
      case "system":
      default:
        return <FaBell className="text-ui-text-muted" size={11} />;
    }
  };

  return (
    <div className="w-full flex flex-col gap-3.5">
      {/* Page Header */}
      <PageHeader
        title="Notifications"
        badge={
          unreadCount > 0 ? (
            <Badge variant="accent-subtle" pill size="sm">
              {unreadCount} new
            </Badge>
          ) : undefined
        }
        actions={
          unreadCount > 0 ? (
            <Button
              size="xs"
              variant="outline"
              icon={<FaCheckDouble size={10} className="text-ui-accent" />}
              onClick={markAllAsRead}
            >
              Mark all read
            </Button>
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
            <CardItem
              key={item.id}
              variant={item.isRead ? "completed" : "default"}
              onClick={() => toggleReadStatus(item.id)}
              className="flex items-center justify-between gap-3 cursor-pointer"
            >
              {/* Left: Avatar or Icon Badge */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {item.user ? (
                  <div className="relative shrink-0">
                    <UserAvatar
                      username={item.user.username}
                      name={item.user.name}
                      src={item.user.avatarUrl}
                      size={32}
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-ui-surface border border-ui-border flex items-center justify-center shadow-2xs">
                      {getNotificationIcon(item.iconType)}
                    </span>
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center shrink-0 shadow-2xs">
                    {getNotificationIcon(item.iconType)}
                  </div>
                )}

                {/* Center Content */}
                <div className="flex flex-col min-w-0 flex-1 gap-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`text-xs truncate ${
                        item.isRead
                          ? "font-medium text-ui-text-secondary"
                          : "font-semibold text-ui-text group-hover:text-ui-accent transition-colors"
                      }`}
                    >
                      {item.title}
                    </span>
                    {!item.isRead && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-ui-accent shrink-0"
                        title="Unread"
                      />
                    )}
                    <span className="text-[11px] text-ui-text-muted shrink-0 ml-auto sm:ml-0 font-normal">
                      &bull; {item.timeAgo}
                    </span>
                  </div>

                  <p className="text-xs text-ui-text-muted truncate leading-relaxed">
                    {item.message}
                  </p>
                </div>
              </div>

              {/* Right Action Links & Buttons */}
              <div className="flex items-center gap-2 shrink-0 ml-1">
                {item.link && (
                  <Link
                    to={item.link}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs font-semibold text-ui-accent hover:underline hidden sm:inline-flex items-center gap-1"
                  >
                    <span>{item.actionText || "View"}</span>
                    <span className="text-[10px]">&rarr;</span>
                  </Link>
                )}

                <button
                  type="button"
                  title="Delete notification"
                  onClick={(e) => deleteNotification(item.id, e)}
                  className="p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-surface-overlay/80 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                >
                  <FaTrash size={10} />
                </button>
              </div>
            </CardItem>
          ))}
        </div>
      ) : (
        <div className="w-full rounded-xl border border-dashed border-ui-border/70 bg-ui-surface/40 p-8 flex flex-col items-center justify-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-sm text-ui-accent shadow-2xs">
            <FaBell />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold text-xs text-ui-text-heading">
              No notifications in this tab
            </h3>
            <p className="text-[11px] text-ui-text-muted max-w-sm">
              You're completely caught up! We'll notify you when new activity occurs.
            </p>
          </div>
          {activeCategory !== "all" && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => setActiveCategory("all")}
              className="mt-1"
            >
              View All Notifications
            </Button>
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

  const preferences = [
    {
      id: "streaks",
      title: "Streak Protection",
      desc: "Alert 2h before streak reset",
      enabled: streakWarnings,
      toggle: () => setStreakWarnings(!streakWarnings),
      icon: <IoFlame className="text-amber-500" size={12} />,
    },
    {
      id: "social",
      title: "Social Cheers & Replies",
      desc: "Comments on your daily logs",
      enabled: socialMentions,
      toggle: () => setSocialMentions(!socialMentions),
      icon: <FaCommentAlt className="text-ui-accent" size={10} />,
    },
    {
      id: "digest",
      title: "Morning Briefing",
      desc: "8:00 AM daily habits overview",
      enabled: dailyDigest,
      toggle: () => setDailyDigest(!dailyDigest),
      icon: <FaClock className="text-ui-text-muted" size={11} />,
    },
    {
      id: "quiet",
      title: "Quiet Hours",
      desc: "10:00 PM – 7:00 AM (Mute all)",
      enabled: quietHours,
      toggle: () => setQuietHours(!quietHours),
      icon: <FaMoon className="text-ui-accent" size={11} />,
    },
  ];

  const activeCount = preferences.filter((p) => p.enabled).length;

  return (
    <RightSideWrapper
      heading="Notification Preferences"
      count={`${activeCount}/${preferences.length}`}
      maxHeight="none"
    >
      <div className="flex flex-col gap-1.5 w-full">
        {preferences.map((pref) => (
          <CardItem
            key={pref.id}
            onClick={pref.toggle}
            className="flex items-center justify-between gap-2.5 cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center shrink-0 shadow-2xs">
                {pref.icon}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-ui-text truncate">
                  {pref.title}
                </span>
                <span className="text-[11px] text-ui-text-muted truncate">
                  {pref.desc}
                </span>
              </div>
            </div>

            <button
              type="button"
              aria-label={`Toggle ${pref.title}`}
              onClick={(e) => {
                e.stopPropagation();
                pref.toggle();
              }}
              className={`w-8 h-[18px] flex items-center rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                pref.enabled
                  ? "bg-ui-accent"
                  : "bg-ui-surface-overlay/90 border border-ui-border"
              }`}
            >
              <div
                className={`bg-white w-3.5 h-3.5 rounded-full shadow-2xs transform transition-transform ${
                  pref.enabled ? "translate-x-3.5" : "translate-x-0"
                }`}
              />
            </button>
          </CardItem>
        ))}
      </div>
    </RightSideWrapper>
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

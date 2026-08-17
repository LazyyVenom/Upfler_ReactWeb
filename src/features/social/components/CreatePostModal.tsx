import React, { useState } from "react";
import Modal from "@/shared/components/Modal/Modal";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";
import { PublishingType } from "@/shared/types/publishing_types";
import type { PostType, PostUser } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import {
  FaBookOpen,
  FaGraduationCap,
  FaBullseye,
  FaChartLine,
  FaFire,
  FaLightbulb,
  FaGlobeAmericas,
  FaUserFriends,
  FaLock,
} from "react-icons/fa";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: PostType;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  initialType = "progress",
}) => {
  const [postType, setPostType] = useState<PostType>(initialType);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [publishingType, setPublishingType] = useState<PublishingType>(
    PublishingType.PUBLIC,
  );

  // Metadata states
  const [selectedHabitId, setSelectedHabitId] = useState<string>("");
  const [progressValue, setProgressValue] = useState<string>("");
  const [streakDays, setStreakDays] = useState<string>("1");
  const [keyTakeaway, setKeyTakeaway] = useState<string>("");
  const [categoryTag, setCategoryTag] = useState<string>("");

  const addPost = useSocialFeedStore((s) => s.addPost);

  // User details
  const firstName = useUserDataStore((s) => s.first_name);
  const lastName = useUserDataStore((s) => s.last_name);
  const username = useUserDataStore((s) => s.username) || "user";
  const avatarUrl = useUserDataStore((s) => s.avatar_url);
  const level = useXpDataStore((s) => s.level) || 1;
  const tierName = useXpDataStore((s) => s.level_name) || "Stray";

  const userHabits = useUserHabitDataStore((s) => s.user_habits);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setSelectedHabitId("");
    setProgressValue("");
    setStreakDays("1");
    setKeyTakeaway("");
    setCategoryTag("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleTypeChange = (type: PostType) => {
    setPostType(type);
    if (type === "habit_log" && !title) {
      setTitle("Completed Habit Routine");
    } else if (type === "learning" && !title) {
      setTitle("Key Learning of the Day");
    } else if (type === "goal_milestone" && !title) {
      setTitle("Goal Milestone Achieved!");
    } else if (type === "progress" && !title) {
      setTitle("Daily Growth Progress");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const selectedHabit = userHabits.find(
      (h) => h.template_id === selectedHabitId,
    );

    const currentUser: PostUser = {
      username,
      displayName:
        [firstName, lastName].filter(Boolean).join(" ") || `@${username}`,
      avatarUrl,
      level,
      tierName,
    };

    addPost(
      {
        type: postType,
        title: title.trim(),
        content: content.trim(),
        publishingType,
        metadata: {
          habitId: selectedHabit?.template_id,
          habitName: selectedHabit?.name,
          progressValue: progressValue ? Number(progressValue) : undefined,
          targetValue: selectedHabit?.target_value,
          unit: selectedHabit?.unit_abbreviation,
          streakDays: streakDays ? Number(streakDays) : undefined,
          xpEarned:
            postType === "habit_log"
              ? 25
              : postType === "learning"
                ? 30
                : postType === "goal_milestone"
                  ? 50
                  : 20,
          keyTakeaway: keyTakeaway.trim() || undefined,
          categoryTag: categoryTag.trim() || undefined,
        },
      },
      currentUser,
    );

    handleClose();
  };

  if (!isOpen) return null;

  const postTypeTabs = [
    {
      type: "habit_log" as PostType,
      label: "Today's Log",
      icon: <FaBookOpen className="text-ui-success" />,
      desc: "Habit check-in & progress",
    },
    {
      type: "learning" as PostType,
      label: "Learning",
      icon: <FaGraduationCap className="text-ui-info" />,
      desc: "Insights & key takeaways",
    },
    {
      type: "goal_milestone" as PostType,
      label: "Goal",
      icon: <FaBullseye className="text-ui-warning" />,
      desc: "Milestones & targets",
    },
    {
      type: "progress" as PostType,
      label: "Progress",
      icon: <FaChartLine className="text-ui-accent" />,
      desc: "Daily updates & growth",
    },
  ];

  return (
    <Modal
      onClose={handleClose}
      label="Create Social Progress Post"
      className="max-w-2xl w-full text-left"
    >
      <div className="flex flex-col gap-5 text-left">
        {/* Header */}
        <div className="flex flex-col gap-1 pr-8">
          <h2 className="text-xl font-bold text-ui-text-heading">
            Share Your Progress
          </h2>
          <p className="text-xs text-ui-text-muted">
            Celebrate achievements, log key takeaways, and inspire your community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
          {/* Post Type Selector Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {postTypeTabs.map((tab) => {
              const isSelected = postType === tab.type;
              return (
                <button
                  key={tab.type}
                  type="button"
                  onClick={() => handleTypeChange(tab.type)}
                  className={`flex flex-col items-start gap-1.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-ui-bold text-ui-text-inverse border-ui-bold shadow-xs scale-[1.02]"
                      : "bg-ui-surface-raised border-ui-border text-ui-text hover:border-ui-border-bold hover:bg-ui-hover"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <span className="text-base">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </div>
                  <span
                    className={`text-2xs leading-tight ${
                      isSelected ? "text-ui-text-inverse/80" : "text-ui-text-muted"
                    }`}
                  >
                    {tab.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Context Fields for Habit Log */}
          {postType === "habit_log" && (
            <div className="flex flex-col gap-3 p-4 rounded-xl border border-ui-border bg-ui-surface-raised">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ui-text-heading">
                  Link an Active Habit
                </label>
                <select
                  value={selectedHabitId}
                  onChange={(e) => {
                    setSelectedHabitId(e.target.value);
                    const h = userHabits.find(
                      (item) => item.template_id === e.target.value,
                    );
                    if (h) {
                      setTitle(`Completed ${h.name}`);
                      if (!progressValue)
                        setProgressValue(String(h.target_value));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                >
                  <option value="">-- Choose from your active habits --</option>
                  {userHabits.map((h) => (
                    <option key={h.template_id} value={h.template_id}>
                      {h.name} ({h.target_value} {h.unit_abbreviation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-ui-text-heading">
                    Logged Value
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 60"
                    value={progressValue}
                    onChange={(e) => setProgressValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-ui-text-heading flex items-center gap-1">
                    <FaFire className="text-amber-500" /> Current Streak (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={streakDays}
                    onChange={(e) => setStreakDays(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Context Fields for Learning */}
          {postType === "learning" && (
            <div className="flex flex-col gap-3 p-4 rounded-xl border border-ui-border bg-ui-surface-raised">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ui-text-heading flex items-center gap-1.5">
                  <FaLightbulb className="text-amber-500" /> Key Takeaway / Core Principle
                </label>
                <input
                  type="text"
                  placeholder="e.g. B-Tree composite index column ordering determines query speed"
                  value={keyTakeaway}
                  onChange={(e) => setKeyTakeaway(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-ui-text-heading">
                  Topic / Category Tag
                </label>
                <input
                  type="text"
                  placeholder="e.g. Backend Engineering, Fitness, Psychology"
                  value={categoryTag}
                  onChange={(e) => setCategoryTag(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
                />
              </div>
            </div>
          )}

          {/* Title Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ui-text-heading">
              Headline / Title
            </label>
            <input
              type="text"
              required
              placeholder="Give your update a clear, descriptive headline..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>

          {/* Content Textarea */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ui-text-heading">
              Reflection & Details
            </label>
            <textarea
              required
              rows={5}
              placeholder="What did you work on? What were the challenges and key breakthroughs?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-3 text-sm bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent resize-none transition-colors leading-relaxed"
            />
          </div>

          {/* Footer Bar: Visibility & Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-ui-border">
            {/* Visibility Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-ui-text-muted">
                Audience:
              </span>
              <div className="flex rounded-xl border border-ui-border p-1 bg-ui-surface-raised">
                {[
                  {
                    type: PublishingType.PUBLIC,
                    label: "Public",
                    icon: <FaGlobeAmericas size={11} />,
                  },
                  {
                    type: PublishingType.FRIENDS,
                    label: "Friends",
                    icon: <FaUserFriends size={11} />,
                  },
                  {
                    type: PublishingType.PRIVATE,
                    label: "Private",
                    icon: <FaLock size={11} />,
                  },
                ].map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setPublishingType(item.type)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                      publishingType === item.type
                        ? "bg-ui-bold text-ui-text-inverse shadow-2xs font-semibold"
                        : "text-ui-text-muted hover:text-ui-text"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 justify-end">
              <OutlineButton type="button" onClick={handleClose}>
                Cancel
              </OutlineButton>
              <DarkButton type="submit">
                Publish Post
              </DarkButton>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};

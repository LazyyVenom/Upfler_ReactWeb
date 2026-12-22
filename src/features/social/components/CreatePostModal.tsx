import React, { Suspense, useState, useEffect } from "react";
import { lazyPage } from "@/shared/utils/lazyPage";
import Modal from "@/shared/components/Modal/Modal";
import { MentionTextarea } from "@/shared/components/MentionTextarea";
import { track } from "@/lib/analytics";
import { Button } from "@/shared/components/Button";
import { SegmentedToggle } from "@/shared/components/Tabs";
import { PublishingType } from "@/shared/types/publishing_types";
import type { CreateAttachmentInput } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useGoalsStore } from "@/features/goals/store/goalsStore";
import { useTasksStore } from "@/features/tasks/store/tasksStore";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
import LearningCategoryInput from "@/features/learnings/components/LearningCategoryInput";
import type { LearningItem } from "@/features/learnings/services/learningsApi";
import { listHabitLogs, type HabitLogListItem } from "@/features/habits/services/habitLogsApi";
import { getApiError } from "@/core/api/errors";
import { shiftDateKey } from "@/shared/utils/date";
import { profileDateKey } from "@/features/profile/utils/profileDate";
import { IoFlame } from "react-icons/io5";
import {
  FaBookOpen,
  FaBullseye,
  FaCheckSquare,
  FaLightbulb,
  FaGlobeAmericas,
  FaUserFriends,
  FaLock,
  FaTimes,
  FaBold,
  FaItalic,
  FaCode,
  FaListUl,
  FaQuoteRight,
  FaPlus,
} from "react-icons/fa";
import { formatAmount } from "@/shared/utils/number";
import { unitLabel } from "@/shared/utils/plural";

const PostPreviewMarkdown = lazyPage(() => import("./PostPreviewMarkdown"));

function learningOptionLabel(learning: LearningItem): string {
  const takeaway = learning.takeaway?.trim();
  if (!takeaway) return learning.title;
  const short = takeaway.length > 50 ? `${takeaway.slice(0, 50).trimEnd()}\u2026` : takeaway;
  return `${learning.title}: ${short}`;
}

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [publishingType, setPublishingType] = useState<PublishingType>(
    PublishingType.PUBLIC,
  );
  const [tabMode, setTabMode] = useState<"write" | "preview">("write");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [attachments, setAttachments] = useState<CreateAttachmentInput[]>([]);
  const [activePicker, setActivePicker] = useState<
    "habit" | "learning" | "goal" | "task" | null
  >(null);

  const addPost = useSocialFeedStore((s) => s.addPost);
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const goals = useGoalsStore((s) => s.goals);
  const ensureGoals = useGoalsStore((s) => s.ensureGoals);
  const tasks = useTasksStore((s) => s.tasks);
  const ensureTasks = useTasksStore((s) => s.ensureTasks);
  const learnings = useLearningsStore((s) => s.learnings);
  const fetchLearnings = useLearningsStore((s) => s.fetchLearnings);

  const [selectedHabitId, setSelectedHabitId] = useState("");
  const [habitLogs, setHabitLogs] = useState<HabitLogListItem[]>([]);

  const [learningMode, setLearningMode] = useState<"existing" | "new">("new");
  const [selectedLearningId, setSelectedLearningId] = useState("");
  const [newLearningTitle, setNewLearningTitle] = useState("");
  const [newLearningTakeaway, setNewLearningTakeaway] = useState("");
  const [newLearningCategory, setNewLearningCategory] = useState("");

  const [selectedGoalId, setSelectedGoalId] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const today = profileDateKey();
    listHabitLogs({
      from_date: shiftDateKey(today, -6),
      to_date: today,
    })
      .then((logs) => {
        if (!cancelled) setHabitLogs(logs);
      })
      .catch(() => {
        if (!cancelled) setHabitLogs([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      void ensureGoals();
      void ensureTasks();
      fetchLearnings();
    }
  }, [isOpen, ensureGoals, ensureTasks, fetchLearnings]);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setPublishingType(PublishingType.PUBLIC);
    setAttachments([]);
    setActivePicker(null);
    setTabMode("write");
    setSubmitError(null);
    setSelectedHabitId("");
    setSelectedLearningId("");
    setNewLearningTitle("");
    setNewLearningTakeaway("");
    setNewLearningCategory("");
    setSelectedGoalId("");
    setSelectedTaskId("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const insertMarkdown = (prefix: string, suffix: string = "") => {
    const textarea = document.getElementById("post-markdown-input") as HTMLTextAreaElement | null;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const replacement = `${prefix}${selectedText || "text"}${suffix}`;
    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + (selectedText.length || 4)
      );
    }, 0);
  };

  const habitLogOptions = habitLogs.flatMap((log) => {
    const habit = userHabits.find((h) => h.template_id === log.template_id);
    if (!habit) return [];
    return [
      {
        log,
        habit,
        label: `${habit.name} · ${formatAmount(log.value)} ${unitLabel(log.value, habit.unit_abbreviation)} · ${log.date}`,
      },
    ];
  });

  const handleAddHabitAttachment = () => {
    const option = habitLogOptions.find((o) => o.log.id === selectedHabitId);
    if (!option) return;
    const { log, habit } = option;
    setAttachments([
      ...attachments,
      {
        attachment_type: "HABIT_LOG",
        habit_log_id: log.id,
        snapshot_data: {
          habit_id: log.template_id,
          habit_name: habit.name,
          logged_value: log.value,
          target_value: habit.target_value,
          unit: habit.unit_abbreviation ?? undefined,
          streak_days: habit.streak,
        },
      },
    ]);
    setSelectedHabitId("");
    setActivePicker(null);
  };

  const handleAddLearningAttachment = () => {
    if (learningMode === "existing") {
      const learning = learnings.find((l) => l.id === selectedLearningId);
      if (!learning) return;
      setAttachments([
        ...attachments,
        {
          attachment_type: "LEARNING",
          learning_id: learning.id,
          snapshot_data: {
            title: learning.title,
            takeaway: learning.takeaway || undefined,
            category: learning.category || undefined,
          },
        },
      ]);
    } else {
      const title = newLearningTitle.trim();
      if (!title) return;
      const takeaway = newLearningTakeaway.trim() || undefined;
      const category = newLearningCategory.trim() || undefined;
      setAttachments([
        ...attachments,
        {
          attachment_type: "LEARNING",
          new_learning: { title, takeaway, category },
          snapshot_data: { title, takeaway, category },
        },
      ]);
    }
    setSelectedLearningId("");
    setNewLearningTitle("");
    setNewLearningTakeaway("");
    setNewLearningCategory("");
    setActivePicker(null);
  };

  const handleAddGoalAttachment = () => {
    const goal = goals.find((g) => g.id === selectedGoalId);
    if (!goal) return;
    setAttachments([
      ...attachments,
      {
        attachment_type: "GOAL",
        goal_id: goal.id,
        snapshot_data: {
          goal_id: goal.id,
          title: goal.title,
        },
      },
    ]);
    setSelectedGoalId("");
    setActivePicker(null);
  };

  const handleAddTaskAttachment = () => {
    const task = tasks.find((t) => t.id === selectedTaskId);
    if (!task) return;
    setAttachments([
      ...attachments,
      {
        attachment_type: "TASK",
        task_id: task.id,
        snapshot_data: {
          task_id: task.id,
          title: task.title,
          completed: task.completed,
        },
      },
    ]);
    setSelectedTaskId("");
    setActivePicker(null);
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPublish) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await addPost({
        title: title.trim() || undefined,
        content: content.trim(),
        publishingType,
        attachments,
      });
      handleClose();
    } catch (err) {
      setSubmitError(getApiError(err, "Failed to publish post"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const canPublish = Boolean(title.trim() || content.trim() || attachments.length > 0);

  if (!isOpen) return null;

  const modeToggle = (
    <SegmentedToggle<"write" | "preview">
      options={[
        { key: "write", label: "Write" },
        { key: "preview", label: "Preview" },
      ]}
      activeKey={tabMode}
      onChange={setTabMode}
      size="sm"
    />
  );

  return (
    <Modal
      onClose={handleClose}
      title="Create Community Post"
      description="Share your milestones, habits, or learnings with the UpFler community."
      headerAction={<div className="hidden sm:flex">{modeToggle}</div>}
      headerClassName="mb-4 pb-3 border-b border-ui-border"
      className="max-w-2xl w-full text-left"
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="sm:hidden">{modeToggle}</div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <input
              type="text"
              placeholder="Headline / Title (optional)"
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text font-semibold placeholder:font-normal focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>

          {tabMode === "write" ? (
            <div className="flex flex-col rounded-xl border border-ui-border bg-ui-surface-raised overflow-hidden focus-within:border-ui-accent transition-colors">
              <div className="flex items-center gap-1 px-2.5 py-1.5 border-b border-ui-border bg-ui-surface text-ui-text-muted text-xs flex-wrap">
                <button
                  type="button"
                  onClick={() => insertMarkdown("**", "**")}
                  title="Bold"
                  className="p-1.5 rounded-md hover:bg-ui-hover hover:text-ui-text transition-colors cursor-pointer"
                >
                  <FaBold size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("*", "*")}
                  title="Italic"
                  className="p-1.5 rounded-md hover:bg-ui-hover hover:text-ui-text transition-colors cursor-pointer"
                >
                  <FaItalic size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("`", "`")}
                  title="Inline Code"
                  className="p-1.5 rounded-md hover:bg-ui-hover hover:text-ui-text transition-colors cursor-pointer"
                >
                  <FaCode size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("> ")}
                  title="Quote"
                  className="p-1.5 rounded-md hover:bg-ui-hover hover:text-ui-text transition-colors cursor-pointer"
                >
                  <FaQuoteRight size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("- ")}
                  title="Bullet List"
                  className="p-1.5 rounded-md hover:bg-ui-hover hover:text-ui-text transition-colors cursor-pointer"
                >
                  <FaListUl size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("- [x] Done\n- [ ] Next")}
                  title="Checklist"
                  className="p-1.5 rounded-md hover:bg-ui-hover hover:text-ui-text transition-colors cursor-pointer"
                >
                  <FaCheckSquare size={11} />
                </button>
                <span className="text-xs text-ui-text-muted ml-auto pr-1">
                  Markdown Supported
                </span>
              </div>

              <MentionTextarea
                id="post-markdown-input"
                rows={5}
                placeholder="What did you learn or achieve today? Use Markdown lists, checklists (- [x]), code blocks, quotes..."
                value={content}
                onChange={setContent}
                onMentionInserted={() => track("mention_inserted", { surface: "post" })}
                className="w-full p-3.5 text-sm bg-transparent border-0 text-ui-text focus:outline-hidden resize-none leading-relaxed"
              />
            </div>
          ) : (
            <div className="w-full min-h-[160px] p-4 rounded-xl border border-ui-border bg-ui-surface overflow-y-auto max-h-64 post-markdown text-sm text-ui-text">
              {content.trim() ? (
                <Suspense
                  fallback={<p className="whitespace-pre-wrap break-words">{content}</p>}
                >
                  <PostPreviewMarkdown content={content} />
                </Suspense>
              ) : (
                <span className="text-xs text-ui-text-muted italic">
                  Nothing to preview yet. Write something in Markdown!
                </span>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-ui-text-heading whitespace-nowrap">
                Attach Activities & Milestones
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    setActivePicker(activePicker === "habit" ? null : "habit")
                  }
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                    activePicker === "habit"
                      ? "bg-ui-bold text-ui-text-inverse border-ui-bold font-semibold shadow-2xs"
                      : "bg-ui-surface border-ui-border text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold"
                  }`}
                >
                  <IoFlame size={12} className={activePicker === "habit" ? "text-ui-accent-contrast" : "text-ui-warning"} />
                  <span>+ Habit</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActivePicker(
                      activePicker === "learning" ? null : "learning",
                    )
                  }
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                    activePicker === "learning"
                      ? "bg-ui-bold text-ui-text-inverse border-ui-bold font-semibold shadow-2xs"
                      : "bg-ui-surface border-ui-border text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold"
                  }`}
                >
                  <FaLightbulb size={11} className={activePicker === "learning" ? "text-ui-accent-contrast" : "text-ui-accent"} />
                  <span>+ Learning</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActivePicker(activePicker === "goal" ? null : "goal")
                  }
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                    activePicker === "goal"
                      ? "bg-ui-bold text-ui-text-inverse border-ui-bold font-semibold shadow-2xs"
                      : "bg-ui-surface border-ui-border text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold"
                  }`}
                >
                  <FaBullseye size={11} className={activePicker === "goal" ? "text-ui-accent-contrast" : "text-ui-accent"} />
                  <span>+ Goal</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActivePicker(activePicker === "task" ? null : "task")
                  }
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                    activePicker === "task"
                      ? "bg-ui-bold text-ui-text-inverse border-ui-bold font-semibold shadow-2xs"
                      : "bg-ui-surface border-ui-border text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold"
                  }`}
                >
                  <FaCheckSquare size={11} className={activePicker === "task" ? "text-ui-accent-contrast" : "text-ui-accent"} />
                  <span>+ Task</span>
                </button>
              </div>
            </div>

            {activePicker === "habit" && (
              <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2.5">
                <span className="text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
                  <IoFlame size={13} className="text-ui-warning" />
                  <span>Attach Habit Check-in</span>
                </span>
                <select
                  value={selectedHabitId}
                  onChange={(e) => setSelectedHabitId(e.target.value)}
                  disabled={habitLogOptions.length === 0}
                  className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent disabled:opacity-60"
                >
                  <option value="">Select log...</option>
                  {habitLogOptions.map((o) => (
                    <option key={o.log.id} value={o.log.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setActivePicker(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    icon={<FaPlus size={10} />}
                    onClick={handleAddHabitAttachment}
                    disabled={!selectedHabitId}
                  >
                    Attach Habit
                  </Button>
                </div>
              </div>
            )}

            {activePicker === "learning" && (
              <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
                    <FaLightbulb size={12} className="text-ui-accent" />
                    <span>Attach Key Learning / Principle</span>
                  </span>
                  <div className="flex gap-2 text-xs font-medium">
                    <label className="flex items-center gap-1 text-ui-text-muted cursor-pointer">
                      <input
                        type="radio"
                        checked={learningMode === "new"}
                        onChange={() => setLearningMode("new")}
                      />
                      <span>Create New</span>
                    </label>
                    <label className="flex items-center gap-1 text-ui-text-muted cursor-pointer">
                      <input
                        type="radio"
                        checked={learningMode === "existing"}
                        onChange={() => setLearningMode("existing")}
                      />
                      <span>From Library</span>
                    </label>
                  </div>
                </div>

                {learningMode === "new" ? (
                  <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Learning Title / Topic"
                        aria-label="Learning title"
                        value={newLearningTitle}
                        maxLength={200}
                        onChange={(e) => setNewLearningTitle(e.target.value)}
                        className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                      />
                      <LearningCategoryInput
                        value={newLearningCategory}
                        onChange={setNewLearningCategory}
                        className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Key takeaway or principle (optional)"
                      aria-label="Key takeaway"
                      value={newLearningTakeaway}
                      maxLength={5000}
                      onChange={(e) => setNewLearningTakeaway(e.target.value)}
                      className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent resize-none leading-relaxed"
                    />
                  </div>
                ) : (
                  <select
                    value={selectedLearningId}
                    onChange={(e) => setSelectedLearningId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                  >
                    <option value="">Select saved learning...</option>
                    {learnings.map((l) => (
                      <option key={l.id} value={l.id}>
                        {learningOptionLabel(l)}
                      </option>
                    ))}
                  </select>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setActivePicker(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    icon={<FaPlus size={10} />}
                    onClick={handleAddLearningAttachment}
                    disabled={
                      learningMode === "new"
                        ? !newLearningTitle.trim()
                        : !selectedLearningId
                    }
                  >
                    Attach Learning
                  </Button>
                </div>
              </div>
            )}

            {activePicker === "goal" && (
              <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2.5">
                <span className="text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
                  <FaBullseye size={12} className="text-ui-accent" />
                  <span>Attach Goal Milestone</span>
                </span>
                <select
                  value={selectedGoalId}
                  onChange={(e) => setSelectedGoalId(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                >
                  <option value="">Select from your goals...</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setActivePicker(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    icon={<FaPlus size={10} />}
                    onClick={handleAddGoalAttachment}
                    disabled={!selectedGoalId}
                  >
                    Attach Goal
                  </Button>
                </div>
              </div>
            )}

            {activePicker === "task" && (
              <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2.5">
                <span className="text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
                  <FaCheckSquare size={12} className="text-ui-accent" />
                  <span>Attach Completed Task</span>
                </span>
                <select
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                >
                  <option value="">Select from your tasks...</option>
                  {tasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.completed ? "[Done] " : ""} {t.title}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setActivePicker(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    icon={<FaPlus size={10} />}
                    onClick={handleAddTaskAttachment}
                    disabled={!selectedTaskId}
                  >
                    Attach Task
                  </Button>
                </div>
              </div>
            )}

            {attachments.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-1">
                {attachments.map((att, idx) => {
                  let label = "";
                  let icon = <FaBookOpen size={10} />;

                  if (att.attachment_type === "HABIT_LOG") {
                    label = `${att.snapshot_data?.habit_name || "Habit"} (${att.snapshot_data?.logged_value ?? ""} ${unitLabel(Number(att.snapshot_data?.logged_value), att.snapshot_data?.unit)})`;
                    icon = <IoFlame size={12} className="text-ui-warning" />;
                  } else if (att.attachment_type === "LEARNING") {
                    label = `Learning: ${att.snapshot_data?.title || "Key Takeaway"}`;
                    icon = <FaLightbulb size={10} className="text-ui-accent" />;
                  } else if (att.attachment_type === "GOAL") {
                    label = `Goal: ${att.snapshot_data?.title || "Milestone"}`;
                    icon = <FaBullseye size={10} className="text-ui-accent" />;
                  } else if (att.attachment_type === "TASK") {
                    label = `Task: ${att.snapshot_data?.title || "Completed Task"}`;
                    icon = <FaCheckSquare size={10} className="text-ui-accent" />;
                  }

                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-ui-border bg-ui-surface-raised text-xs font-medium text-ui-text"
                    >
                      {icon}
                      <span className="truncate max-w-[200px]">{label}</span>
                      <button
                        type="button"
                        onClick={() => removeAttachment(idx)}
                        className="text-ui-text-muted hover:text-ui-text transition-colors cursor-pointer ml-1"
                        title="Remove attachment"
                      >
                        <FaTimes size={10} />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-ui-border">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-ui-text-muted">
                Audience:
              </span>
              <SegmentedToggle<PublishingType>
                options={[
                  {
                    key: PublishingType.PUBLIC,
                    label: "Public",
                    icon: <FaGlobeAmericas size={12} />,
                  },
                  {
                    key: PublishingType.FRIENDS,
                    label: "Friends",
                    icon: <FaUserFriends size={12} />,
                  },
                  {
                    key: PublishingType.PRIVATE,
                    label: "Private",
                    icon: <FaLock size={12} />,
                  },
                ]}
                activeKey={publishingType}
                onChange={setPublishingType}
                size="sm"
              />
            </div>

            <div className="flex items-center gap-2 justify-end">
              {submitError && (
                <span className="mr-auto text-xs text-ui-danger">
                  {submitError}
                </span>
              )}
              <Button type="button" variant="outline" size="sm" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={isSubmitting}
                disabled={!canPublish}
              >
                Publish Post
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};

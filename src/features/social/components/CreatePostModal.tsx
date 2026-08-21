import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Modal from "@/shared/components/Modal/Modal";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";
import { PublishingType } from "@/shared/types/publishing_types";
import type { CreateAttachmentInput } from "../types/feed";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import { useGoalsStore } from "@/features/goals/store/goalsStore";
import { useTasksStore } from "@/features/tasks/store/tasksStore";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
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

  // Attachments state
  const [attachments, setAttachments] = useState<CreateAttachmentInput[]>([]);
  const [activePicker, setActivePicker] = useState<
    "habit" | "learning" | "goal" | "task" | null
  >(null);

  // Stores
  const addPost = useSocialFeedStore((s) => s.addPost);
  const userHabits = useUserHabitDataStore((s) => s.user_habits);
  const goals = useGoalsStore((s) => s.goals);
  const fetchGoals = useGoalsStore((s) => s.fetchGoals);
  const tasks = useTasksStore((s) => s.tasks);
  const fetchTasks = useTasksStore((s) => s.fetchTasks);
  const learnings = useLearningsStore((s) => s.learnings);
  const fetchLearnings = useLearningsStore((s) => s.fetchLearnings);

  // Form states for pickers
  const [selectedHabitId, setSelectedHabitId] = useState("");
  const [habitValue, setHabitValue] = useState("");
  const [habitStreak, setHabitStreak] = useState("1");

  const [learningMode, setLearningMode] = useState<"existing" | "new">("new");
  const [selectedLearningId, setSelectedLearningId] = useState("");
  const [newLearningTitle, setNewLearningTitle] = useState("");
  const [newLearningTakeaway, setNewLearningTakeaway] = useState("");
  const [newLearningCategory, setNewLearningCategory] = useState("");

  const [selectedGoalId, setSelectedGoalId] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchGoals();
      fetchTasks();
      fetchLearnings();
    }
  }, [isOpen, fetchGoals, fetchTasks, fetchLearnings]);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setPublishingType(PublishingType.PUBLIC);
    setAttachments([]);
    setActivePicker(null);
    setTabMode("write");
    setSelectedHabitId("");
    setHabitValue("");
    setHabitStreak("1");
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

  // Helper to insert markdown syntax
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

  // Add Habit Attachment
  const handleAddHabitAttachment = () => {
    const habit = userHabits.find((h) => h.template_id === selectedHabitId);
    if (!habit) return;
    const newAttachment: CreateAttachmentInput = {
      attachment_type: "HABIT_LOG",
      habit_log_id: habit.template_id,
      snapshot_data: {
        habit_id: habit.template_id,
        habit_name: habit.name,
        logged_value: Number(habitValue) || habit.target_value,
        target_value: habit.target_value,
        unit: habit.unit_abbreviation,
        streak_days: Number(habitStreak) || 1,
      },
    };
    setAttachments([...attachments, newAttachment]);
    setSelectedHabitId("");
    setHabitValue("");
    setHabitStreak("1");
    setActivePicker(null);
  };

  // Add Learning Attachment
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
            takeaway: learning.takeaway,
            category: learning.category || undefined,
          },
        },
      ]);
    } else {
      if (!newLearningTitle.trim() || !newLearningTakeaway.trim()) return;
      setAttachments([
        ...attachments,
        {
          attachment_type: "LEARNING",
          new_learning: {
            title: newLearningTitle.trim(),
            takeaway: newLearningTakeaway.trim(),
            category: newLearningCategory.trim() || undefined,
          },
          snapshot_data: {
            title: newLearningTitle.trim(),
            takeaway: newLearningTakeaway.trim(),
            category: newLearningCategory.trim() || undefined,
          },
        },
      ]);
    }
    setSelectedLearningId("");
    setNewLearningTitle("");
    setNewLearningTakeaway("");
    setNewLearningCategory("");
    setActivePicker(null);
  };

  // Add Goal Attachment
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
          completed: true,
        },
      },
    ]);
    setSelectedGoalId("");
    setActivePicker(null);
  };

  // Add Task Attachment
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
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      await addPost({
        title: title.trim() || undefined,
        content: content.trim(),
        publishingType,
        attachments,
      });
      handleClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      onClose={handleClose}
      label="Create Post"
      className="max-w-2xl w-full text-left"
    >
      <div className="flex flex-col gap-4 text-left">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ui-border pb-3">
          <div>
            <h2 className="text-xl font-bold text-ui-text-heading">
              Create Community Post
            </h2>
            <p className="text-sm text-ui-text-muted">
              Share your milestones, habits, or learnings with the UpFler community.
            </p>
          </div>

          <div className="flex items-center gap-1 border border-ui-border rounded-xl p-1 bg-ui-surface-raised w-fit">
            <button
              type="button"
              onClick={() => setTabMode("write")}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                tabMode === "write"
                  ? "bg-ui-bold text-ui-text-inverse shadow-2xs font-semibold"
                  : "text-ui-text-muted hover:text-ui-text"
              }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setTabMode("preview")}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                tabMode === "preview"
                  ? "bg-ui-bold text-ui-text-inverse shadow-2xs font-semibold"
                  : "text-ui-text-muted hover:text-ui-text"
              }`}
            >
              Preview
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Optional Headline */}
          <div className="flex flex-col gap-1">
            <input
              type="text"
              placeholder="Headline / Title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-ui-surface-raised border border-ui-border rounded-xl text-ui-text font-semibold placeholder:font-normal focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>

          {/* Markdown Editor / Preview Mode */}
          {tabMode === "write" ? (
            <div className="flex flex-col rounded-xl border border-ui-border bg-ui-surface-raised overflow-hidden focus-within:border-ui-accent transition-colors">
              {/* Quick Markdown Toolbar */}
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
                <span className="text-xs text-ui-text-faded ml-auto pr-1">
                  Markdown Supported
                </span>
              </div>

              {/* Textarea */}
              <textarea
                id="post-markdown-input"
                required
                rows={5}
                placeholder="What did you learn or achieve today? Use Markdown lists, checklists (- [x]), code blocks, quotes..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-3.5 text-sm bg-transparent border-0 text-ui-text focus:outline-hidden resize-none leading-relaxed"
              />
            </div>
          ) : (
            /* Preview Container */
            <div className="w-full min-h-[160px] p-4 rounded-xl border border-ui-border bg-ui-surface overflow-y-auto max-h-64 prose prose-sm text-ui-text">
              {content.trim() ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {content}
                </ReactMarkdown>
              ) : (
                <span className="text-xs text-ui-text-muted italic">
                  Nothing to preview yet. Write something in Markdown!
                </span>
              )}
            </div>
          )}

          {/* Attachments Section */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ui-text-heading">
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
                  <IoFlame size={12} className={activePicker === "habit" ? "text-amber-300" : "text-amber-500/80 dark:text-amber-300/80"} />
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
                  <FaLightbulb size={11} className={activePicker === "learning" ? "text-amber-300" : "text-amber-500/80 dark:text-amber-300/80"} />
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

            {/* Active Attachment Drawers / Pickers */}
            {activePicker === "habit" && (
              <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2.5">
                <span className="text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
                  <IoFlame size={13} className="text-amber-500/80 dark:text-amber-300/80" />
                  <span>Attach Habit Check-in</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={selectedHabitId}
                    onChange={(e) => {
                      setSelectedHabitId(e.target.value);
                      const h = userHabits.find(
                        (item) => item.template_id === e.target.value,
                      );
                      if (h) setHabitValue(String(h.target_value));
                    }}
                    className="sm:col-span-1 px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                  >
                    <option value="">Select habit...</option>
                    {userHabits.map((h) => (
                      <option key={h.template_id} value={h.template_id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Logged Value"
                    value={habitValue}
                    onChange={(e) => setHabitValue(e.target.value)}
                    className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Streak Days"
                    value={habitStreak}
                    onChange={(e) => setHabitStreak(e.target.value)}
                    className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActivePicker(null)}
                    className="text-xs text-ui-text-muted hover:text-ui-text px-2.5 py-1 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <DarkButton
                    type="button"
                    onClick={handleAddHabitAttachment}
                    disabled={!selectedHabitId}
                  >
                    <FaPlus className="mr-1 text-xs" /> Attach Habit
                  </DarkButton>
                </div>
              </div>
            )}

            {activePicker === "learning" && (
              <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
                    <FaLightbulb size={12} className="text-amber-500" />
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
                        value={newLearningTitle}
                        onChange={(e) => setNewLearningTitle(e.target.value)}
                        className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                      />
                      <input
                        type="text"
                        placeholder="Category (e.g. System Design, Fitness)"
                        value={newLearningCategory}
                        onChange={(e) => setNewLearningCategory(e.target.value)}
                        className="px-3.5 py-2 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Key Takeaway or Principle..."
                      value={newLearningTakeaway}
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
                        {l.title}: {l.takeaway.slice(0, 50)}...
                      </option>
                    ))}
                  </select>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActivePicker(null)}
                    className="text-xs text-ui-text-muted hover:text-ui-text px-2.5 py-1 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <DarkButton
                    type="button"
                    onClick={handleAddLearningAttachment}
                    disabled={
                      learningMode === "new"
                        ? !newLearningTitle.trim() ||
                          !newLearningTakeaway.trim()
                        : !selectedLearningId
                    }
                  >
                    <FaPlus className="mr-1 text-xs" /> Attach Learning
                  </DarkButton>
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
                  <button
                    type="button"
                    onClick={() => setActivePicker(null)}
                    className="text-xs text-ui-text-muted hover:text-ui-text px-2.5 py-1 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <DarkButton
                    type="button"
                    onClick={handleAddGoalAttachment}
                    disabled={!selectedGoalId}
                  >
                    <FaPlus className="mr-1 text-xs" /> Attach Goal
                  </DarkButton>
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
                      {t.completed ? "✓ " : "○ "} {t.title}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActivePicker(null)}
                    className="text-xs text-ui-text-muted hover:text-ui-text px-2.5 py-1 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <DarkButton
                    type="button"
                    onClick={handleAddTaskAttachment}
                    disabled={!selectedTaskId}
                  >
                    <FaPlus className="mr-1 text-xs" /> Attach Task
                  </DarkButton>
                </div>
              </div>
            )}

            {/* Attached Items Badges */}
            {attachments.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-1">
                {attachments.map((att, idx) => {
                  let label = "";
                  let icon = <FaBookOpen size={10} />;

                  if (att.attachment_type === "HABIT_LOG") {
                    label = `${att.snapshot_data?.habit_name || "Habit"} (${att.snapshot_data?.logged_value || ""} ${att.snapshot_data?.unit || ""})`;
                    icon = <IoFlame size={12} className="text-amber-500/80 dark:text-amber-300/80" />;
                  } else if (att.attachment_type === "LEARNING") {
                    label = `Learning: ${att.snapshot_data?.title || "Key Takeaway"}`;
                    icon = <FaLightbulb size={10} className="text-amber-500" />;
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

          {/* Footer Bar: Audience Selector & Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-ui-border">
            {/* Visibility Selector */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-ui-text-muted">
                Audience:
              </span>
              <div className="flex rounded-xl border border-ui-border p-1 bg-ui-surface">
                {[
                  {
                    type: PublishingType.PUBLIC,
                    label: "Public",
                    icon: <FaGlobeAmericas size={12} />,
                  },
                  {
                    type: PublishingType.FRIENDS,
                    label: "Friends",
                    icon: <FaUserFriends size={12} />,
                  },
                  {
                    type: PublishingType.PRIVATE,
                    label: "Private",
                    icon: <FaLock size={12} />,
                  },
                ].map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setPublishingType(item.type)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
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
              <DarkButton type="submit" disabled={isSubmitting || !content.trim()}>
                {isSubmitting ? "Publishing..." : "Publish Post"}
              </DarkButton>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};

import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import HabitProgressItem from "@/features/habits/components/HabitProgressItem";
import { HabitTemplateSmall } from "@/features/habits/components/HabitsRightSection";
import type {
  UserHabitProgress,
  TemplateData,
} from "@/features/habits/types/habits";
import type { UserTask } from "@/features/profile/types/userInfo";
import TaskList from "@/features/tasks/components/TaskList";
import { useTasksStore } from "@/features/tasks/store/tasksStore";
import { isTodayTask } from "@/features/tasks/utils/taskDateHelper";
import { useProfileTimeZone } from "@/features/profile/utils/profileDate";

function UserTasks({
  tasks,
  is_owner,
}: {
  tasks: UserTask[];
  is_owner: boolean;
}) {
  const storeTasks = useTasksStore((s) => s.tasks);
  const timeZone = useProfileTimeZone();
  const loading = useTasksStore((s) => s.loading);
  const fetchTasks = useTasksStore((s) => s.fetchTasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const uncompleteTask = useTasksStore((s) => s.uncompleteTask);

  useEffect(() => {
    if (is_owner) fetchTasks({});
  }, [is_owner, fetchTasks]);

  if (is_owner) {
    const todaysTasks = storeTasks.filter((t) => isTodayTask(t, timeZone));

    return (
      <div className="w-full flex flex-col gap-2">
        {loading && (
          <SkeletonList count={2} lines={1} />
        )}
        <TaskList
          tasks={todaysTasks}
          onToggle={(id, completed) =>
            completed ? uncompleteTask(id) : completeTask(id)
          }
          showBadge
          emptyText={loading ? "" : "No tasks scheduled for today."}
        />
      </div>
    );
  }

  return <TaskList tasks={tasks} showBadge={false} emptyText="No public tasks." />;
}

function HabitProgress({
  username,
  user_habits,
  is_owner,
}: {
  username: string;
  user_habits: UserHabitProgress[];
  is_owner: boolean;
}) {
  if (user_habits.length === 0) {
    return (
      <div className="text-xs text-ui-text-muted text-center py-2">
        No active habit tracking yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {user_habits.map((habit: UserHabitProgress) => (
        <HabitProgressItem
          key={habit.template_id}
          href={`/u/${username}/h/${habit.template_id}`}
          name={habit.name}
          value={habit.value}
          target_value={habit.target_value}
          unit_abbreviation={habit.unit_abbreviation ?? ""}
          streak={habit.streak}
          target_type={habit.target_type}
          publishing_type={is_owner ? habit.publishing_type : null}
        />
      ))}
    </div>
  );
}

function UserTemplates({
  habit_templates,
}: {
  habit_templates: TemplateData[];
}) {
  if (habit_templates.length === 0) {
    return (
      <div className="text-xs text-ui-text-muted text-center py-2">
        No custom habit templates.
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-ui-border/60 lg:divide-y-0 lg:gap-2 w-full">
      {habit_templates.map((tpl) => (
        <HabitTemplateSmall
          key={tpl.id}
          name={tpl.name}
          template_id={tpl.id}
          category={tpl.category_name}
          icon_url={tpl.icon_url}
        />
      ))}
    </div>
  );
}

function UserPageRightSection({
  username,
  user_habits,
  habit_templates,
  tasks,
  is_owner,
}: {
  username: string;
  user_habits: UserHabitProgress[];
  habit_templates: TemplateData[];
  tasks: UserTask[];
  is_owner: boolean;
}) {
  const completedHabitsCount = user_habits.filter(
    (h) => h.target_value > 0 && h.value >= h.target_value,
  ).length;

  return (
    <div className="w-full lg:w-80 xl:w-88 shrink-0 lg:h-full border-t border-ui-border px-4 pt-5 pb-6 sm:px-6 lg:p-4 lg:rounded-2xl lg:border lg:bg-ui-surface lg:shadow-2xs flex flex-col gap-4 lg:overflow-y-auto">
      <RightSideWrapper
        heading={
          user_habits.length > 0 ? (
            <>
              <span>Habits Progress</span>
              <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-ui-surface-overlay/70 border border-ui-border/80 text-ui-text-muted tabular-nums">
                {completedHabitsCount}/{user_habits.length}
              </span>
            </>
          ) : (
            "Habits Progress"
          )
        }
        is_owner={is_owner}
        edit_redirect="/habits"
      >
        <HabitProgress username={username} user_habits={user_habits} is_owner={is_owner} />
      </RightSideWrapper>

      <RightSideWrapper
        heading="Habit Templates"
        is_owner={is_owner}
        edit_redirect="/habits"
      >
        <UserTemplates habit_templates={habit_templates} />
      </RightSideWrapper>

      <RightSideWrapper
        heading="Tasks"
        is_owner={is_owner}
        edit_redirect="/tasks"
      >
        <UserTasks tasks={tasks} is_owner={is_owner} />
      </RightSideWrapper>
    </div>
  );
}

export default UserPageRightSection;

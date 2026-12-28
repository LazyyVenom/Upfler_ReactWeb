import { useEffect } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import AddableHabitList from "@/features/habits/components/AddableHabitList";
import HabitProgressItem from "@/features/habits/components/HabitProgressItem";
import { HabitTemplateSmall } from "@/features/habits/components/HabitsRightSection";
import type {
  UserHabitProgress,
  TemplateData,
} from "@/features/habits/types/habits";
import type { UserTask } from "@/features/profile/types/userInfo";
import TaskList from "@/features/tasks/components/TaskList";
import { useTasksStore, type TaskResponse } from "@/features/tasks/store/tasksStore";
import { isTodayTask } from "@/features/tasks/utils/taskDateHelper";
import { useProfileTimeZone } from "@/features/profile/utils/profileDate";

function useOwnerTodayTasks(is_owner: boolean): TaskResponse[] {
  const storeTasks = useTasksStore((s) => s.tasks);
  const timeZone = useProfileTimeZone();
  const ensureTasks = useTasksStore((s) => s.ensureTasks);

  useEffect(() => {
    if (is_owner) void ensureTasks();
  }, [is_owner, ensureTasks]);

  return is_owner ? storeTasks.filter((t) => isTodayTask(t, timeZone)) : [];
}

function OwnerTasks({ tasks }: { tasks: TaskResponse[] }) {
  const completeTask = useTasksStore((s) => s.completeTask);
  const uncompleteTask = useTasksStore((s) => s.uncompleteTask);
  return (
    <TaskList
      tasks={tasks}
      onToggle={(id, completed) => (completed ? uncompleteTask(id) : completeTask(id))}
      showBadge
      emptyText=""
    />
  );
}

function HabitProgress({
  username,
  user_habits,
}: {
  username: string;
  user_habits: UserHabitProgress[];
}) {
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
          publishing_type={habit.publishing_type}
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
  return (
    <div className="flex flex-col divide-y divide-ui-border/60 lg:divide-y-0 lg:gap-2 w-full">
      {habit_templates.map((tpl) => (
        <HabitTemplateSmall
          key={tpl.id}
          name={tpl.name}
          template_id={tpl.id}
          category={tpl.category_name}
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
  const ownerTasks = useOwnerTodayTasks(is_owner);
  const taskCount = is_owner ? ownerTasks.length : tasks.length;
  const completedHabitsCount = user_habits.filter(
    (h) => h.target_value > 0 && h.value >= h.target_value,
  ).length;

  if (user_habits.length === 0 && habit_templates.length === 0 && taskCount === 0) {
    return null;
  }

  return (
    <div className="w-full lg:w-80 xl:w-88 shrink-0 lg:h-full border-t border-ui-border px-4 pt-5 pb-6 sm:px-6 lg:p-4 lg:rounded-2xl lg:border lg:bg-ui-surface lg:shadow-2xs flex flex-col gap-4 lg:overflow-y-auto">
      {user_habits.length > 0 && (
        <RightSideWrapper
          heading={
            <>
              <span>Habits</span>
              <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-ui-surface-overlay/70 border border-ui-border/80 text-ui-text-muted tabular-nums">
                {completedHabitsCount}/{user_habits.length}
              </span>
            </>
          }
          is_owner={is_owner}
          edit_redirect="/habits"
        >
          {is_owner ? (
            <HabitProgress username={username} user_habits={user_habits} />
          ) : (
            <AddableHabitList username={username} habits={user_habits} />
          )}
        </RightSideWrapper>
      )}

      {habit_templates.length > 0 && (
        <RightSideWrapper heading="Habit Templates" is_owner={is_owner} edit_redirect="/habits">
          <UserTemplates habit_templates={habit_templates} />
        </RightSideWrapper>
      )}

      {taskCount > 0 && (
        <RightSideWrapper heading="Tasks" is_owner={is_owner} edit_redirect="/tasks">
          {is_owner ? (
            <OwnerTasks tasks={ownerTasks} />
          ) : (
            <TaskList tasks={tasks} showBadge={false} emptyText="" />
          )}
        </RightSideWrapper>
      )}
    </div>
  );
}

export default UserPageRightSection;

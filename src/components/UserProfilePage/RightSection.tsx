import { useEffect } from "react";
import RightSideWrapper from "../../components/Dashboard/common/RightSideWrapper";
import { ProgressItem } from "../../components/Dashboard/DashboardHome/TodaysProgress";
import { HabitTemplateSmall } from "../../components/Dashboard/Habits/RightSection";
import type { UserHabitProgress, TemplateData } from "../../types/habits";
import type { UserTask } from "../../types/userInfo";
import TaskList from "../UI/TaskList";
import { useTasksStore } from "../../store/tasksStore";

function UserTasks({
  tasks,
  is_owner,
}: {
  tasks: UserTask[];
  is_owner: boolean;
}) {
  const {
    tasks: storeTasks,
    loading,
    fetchTasks,
    completeTask,
    uncompleteTask,
  } = useTasksStore();

  useEffect(() => {
    if (is_owner) fetchTasks({});
  }, [is_owner]);

  if (is_owner) {
    const today = new Date();
    const startOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    const endOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      23,
      59,
      59,
      999,
    );
    const todaysTasks = storeTasks.filter((t) => {
      const created = new Date(t.created_at);
      return created >= startOfDay && created <= endOfDay;
    });

    return (
      <>
        {loading && <div className="text-xs text-zinc-400">Loading...</div>}
        <TaskList
          tasks={todaysTasks}
          onToggle={(id, completed) =>
            completed ? uncompleteTask(id) : completeTask(id)
          }
          showBadge
          emptyText={loading ? "" : "No tasks for today!"}
        />
      </>
    );
  }

  return <TaskList tasks={tasks} showBadge={false} />;
}

function HabitProgress({
  user_habits,
  is_owner,
}: {
  user_habits: UserHabitProgress[];
  is_owner: boolean;
}) {
  return (
    <div className="w-19/20 flex flex-col items-center justify-center align-middle mx-auto">
      {user_habits.map((habit: UserHabitProgress) => (
        <div className="w-full" key={habit.template_id}>
          <ProgressItem
            name={habit.name}
            value={habit.value}
            target_value={habit.target_value}
            unit_abbreviation={habit.unit_abbreviation}
            publishing_type={is_owner ? habit.publishing_type : null}
          />
        </div>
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
    <div className="flex flex-col gap-2">
      {habit_templates.length === 0 ? (
        <div>No templates found.</div>
      ) : (
        habit_templates.map((tpl) => (
          <HabitTemplateSmall
            key={tpl.id}
            name={tpl.name}
            template_id={tpl.id}
            category={tpl.category_name}
            icon_url={tpl.icon_url}
          />
        ))
      )}
    </div>
  );
}

function UserPageRightSection({
  user_habits,
  habit_templates,
  tasks,
  is_owner,
}: {
  user_habits: UserHabitProgress[];
  habit_templates: TemplateData[];
  tasks: UserTask[];
  is_owner: boolean;
}) {
  return (
    <div className="flex flex-col w-[30%] border border-zinc-200 dark:border-zinc-700 p-4 ml-4 rounded-2xl">
      <RightSideWrapper
        heading="Habits Progress"
        is_owner={is_owner}
        edit_redirect="/habits"
      >
        <HabitProgress user_habits={user_habits} is_owner={is_owner} />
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

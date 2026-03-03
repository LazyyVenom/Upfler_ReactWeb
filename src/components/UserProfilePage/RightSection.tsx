import PublishingTypeBadge from "../../components/UI/PublishingTypeBadge";
import RightSideWrapper from "../../components/Dashboard/common/RightSideWrapper";
import { ProgressItem } from "../../components/Dashboard/DashboardHome/TodaysProgress";
import { HabitTemplateSmall } from "../../components/Dashboard/Habits/RightSection";
import type { UserHabitProgress, TemplateData } from "../../types/habits";
import type { UserTask } from "../../types/userInfo";

function UserTasks({
  tasks,
  is_owner,
}: {
  tasks: UserTask[];
  is_owner: boolean;
}) {
  if (tasks.length === 0)
    return <p className="text-sm text-zinc-500 italic">No tasks found.</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {tasks.map((task, i) => (
        <li key={i} className="flex items-center gap-2 text-sm">
          <span
            className={`h-1.5 w-1.5 rounded-full shrink-0 ${
              task.completed
                ? "bg-zinc-400 dark:bg-zinc-500"
                : "border border-zinc-400 dark:border-zinc-500"
            }`}
          />
          <span
            className={`flex-1 ${
              task.completed
                ? "line-through text-zinc-400 dark:text-zinc-600"
                : "text-zinc-700 dark:text-zinc-300"
            }`}
          >
            {task.title}
          </span>
          {is_owner && task.publishing_type && (
            <PublishingTypeBadge publishing_type={task.publishing_type} />
          )}
        </li>
      ))}
    </ul>
  );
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

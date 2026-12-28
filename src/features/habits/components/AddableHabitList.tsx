import type { UserHabitProgress } from "@/features/habits/types/habits";
import AddHabitButton from "./AddHabitButton";
import HabitProgressItem from "./HabitProgressItem";

interface AddableHabitListProps {
  username: string;
  habits: UserHabitProgress[];
}

function AddableHabitList({ username, habits }: AddableHabitListProps) {
  return (
    <ul className="flex flex-col divide-y divide-ui-border/60 w-full lg:divide-y-0 lg:gap-1.5">
      {habits.map((habit) => (
        <li key={habit.template_id} className="flex items-center gap-2.5">
          <div className="flex-1 min-w-0">
            <HabitProgressItem
              href={`/u/${username}/h/${habit.template_id}`}
              name={habit.name}
              value={habit.value}
              target_value={habit.target_value}
              unit_abbreviation={habit.unit_abbreviation ?? ""}
              streak={habit.streak}
              target_type={habit.target_type}
            />
          </div>
          <AddHabitButton habit={habit} />
        </li>
      ))}
    </ul>
  );
}

export default AddableHabitList;

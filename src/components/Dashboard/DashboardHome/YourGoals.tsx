import React, { useEffect } from "react";
import { useGoalsStore } from "../../../store/goalsStore";
import RightSideWrapper from "../common/RightSideWrapper";

const YourGoalsChild: React.FC = () => {
  const { goals, loading, error, fetchGoals } = useGoalsStore();

  useEffect(() => {
    fetchGoals();
  }, []);

  return (
    <>
      {loading && <div className="text-xs text-ui-text-faded">Loading...</div>}
      {error && <div className="text-xs text-red-500">{error}</div>}
      <ul className="list-disc pl-6 text-ui-text-secondary">
        {goals.length === 0 && !loading && (
          <li className="text-xs text-ui-text-faded">No goals found!</li>
        )}
        {goals.map((goal) => (
          <li key={goal.id} className="mb-1 text-sm">
            {goal.title}
          </li>
        ))}
      </ul>
    </>
  );
};

function YourGoals() {
  return (
    <RightSideWrapper
      children={<YourGoalsChild />}
      heading="Goals You Mentioned"
    />
  );
}

export default YourGoals;

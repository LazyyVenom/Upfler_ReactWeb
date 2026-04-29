import {
  FaBookOpen,
  FaGraduationCap,
  FaBullseye,
  FaChartLine,
} from "react-icons/fa";

interface PostButton {
  label: string;
  icon: React.ReactNode;
  value: string;
}

const postButtons: PostButton[] = [
  {
    label: "Today's Log",
    value: "log",
    icon: <FaBookOpen />,
  },
  {
    label: "Learning",
    value: "learning",
    icon: <FaGraduationCap />,
  },
  {
    label: "Goal",
    value: "goal",
    icon: <FaBullseye />,
  },
  {
    label: "Progress",
    value: "progress",
    icon: <FaChartLine />,
  },
];

function AddPost() {
  return (
    <div className="w-full flex justify-center py-6">
      <div className="flex flex-row w-[95%] rounded-2xl border border-ui-border bg-ui-surface-raised px-6 py-4 gap-6 items-center transition-colors duration-200">
        <img
          width={40}
          height={40}
          src="/sample.png"
          alt="Sample Avatar"
          className="rounded-full object-cover border-2 border-ui-border-bold"
        />
        <div className="flex flex-col flex-1">
          <div className="text-sm mb-1">
            Share your progress...
          </div>
          <div className="flex flex-row flex-wrap gap-3 mt-2">
            {postButtons.map((btn) => (
              <button
                key={btn.label}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-ui-border bg-ui-surface-raised hover:bg-ui-hover transition-colors text-sm font-medium text-ui-text`}
              >
                {btn.icon} {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddPost;

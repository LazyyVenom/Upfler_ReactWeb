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
      <div className="flex flex-row w-[95%] rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-6 gap-6 shadow-md items-center transition-colors duration-200">
        <img
          width={56}
          height={56}
          src="/sample.png"
          alt="Sample Avatar"
          className="rounded-full object-cover border-2 border-zinc-300 dark:border-zinc-600"
        />
        <div className="flex flex-col flex-1">
          <div className="text-lg text-white mb-1">
            Share your thoughts or progress
          </div>
          <div className="flex flex-row flex-wrap gap-3 mt-2">
            {postButtons.map((btn) => (
              <button
                key={btn.label}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors text-sm font-medium text-zinc-800 dark:text-zinc-100`}
                style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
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

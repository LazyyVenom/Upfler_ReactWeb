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
      <div className="flex flex-row w-[95%] bg-[#23272f] border border-gray-700 rounded-2xl p-6 gap-6 shadow-md items-center">
        <img
          width={56}
          height={56}
          src="/sample.png"
          alt="Sample Avatar"
          className="rounded-full object-cover border-2 border-gray-600"
        />
        <div className="flex flex-col flex-1">
          <div className="text-lg text-white mb-1">
            Share Your Progress As A Post
          </div>
          <div className="flex flex-row flex-wrap gap-3 mt-2">
            {postButtons.map((btn) => (
              <button
                key={btn.label}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-[#23272f] border border-gray-700 hover:bg-[#2d323c] transition-colors text-sm font-medium text-white`}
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

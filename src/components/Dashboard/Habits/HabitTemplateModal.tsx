import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { endpoints } from "../../../services/api";

interface HabitTemplateDetails {
  id: string;
  category_name: string;
  name: string;
  icon_url: string;
  habit_type: string;
  unit_name: string;
  unit_abbreviation: string;
}

function HabitTemplateModal() {
  const { habit_id } = useParams();
  const navigate = useNavigate();
  const [habitDetails, setHabitDetails] = useState<HabitTemplateDetails | null>(
    null,
  );
  const [publishingType, setPublishingType] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [targetType, setTargetType] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleClose = () => {
    navigate("/habits");
  };

  useEffect(() => {
    if (!habit_id) return;
    api
      .get(`${endpoints.habits_templates}/${habit_id}`)
      .then((res) => {
        setHabitDetails(res.data);
      })
      .catch((err) => {
        console.error(err);
        setHabitDetails(null);
      });
  }, [habit_id]);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const handleOverlayClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>,
  ) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const handleTakeHabit = async () => {
    setFeedback("");
    try {
      await api.patch(`${endpoints.user_habits}/${habit_id}/take`, {
        publishing_type: publishingType,
        target_value: targetValue,
        target_type: targetType,
      });
      setFeedback("Habit template taken successfully!");
    } catch (err) {
      setFeedback("Failed to take habit template.");
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 modal-overlay"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-zinc-800 p-8 rounded-lg min-w-75 text-center modal-content border-2 dark:border-zinc-600 border-amber-300">
        {habitDetails ? (
          <>
            <div className="flex items-center gap-3 mb-4 justify-center">
              <img
                src={habitDetails.icon_url}
                alt={habitDetails.name}
                className="w-8 h-8 object-contain"
              />
              <span className="font-semibold text-lg">{habitDetails.name}</span>
            </div>
            <div className="mb-2">
              <span className="font-medium">Category:</span>{" "}
              {habitDetails.category_name}
            </div>
            <div className="mb-2">
              <span className="font-medium">Type:</span>{" "}
              {habitDetails.habit_type}
            </div>
            <div className="mb-2">
              <span className="font-medium">Unit:</span>{" "}
              {habitDetails.unit_name} ({habitDetails.unit_abbreviation})
            </div>
            <div className="flex flex-col items-center mt-4">
              <span className="mb-2 font-semibold">
                Start Following this Habit
              </span>
              <div className="mb-2 w-64 text-left">
                <span className="block font-medium mb-1">Publishing Type:</span>
                <div className="flex gap-2">
                  {[
                    { label: "Private", value: "PRIVATE" },
                    { label: "Public", value: "PUBLIC" },
                    { label: "Friends", value: "FRIENDS" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`px-3 py-1 rounded-full border cursor-pointer transition-all ${publishingType === opt.value ? "bg-blue-600 text-white border-blue-600" : "bg-white text-blue-600 border-blue-600 hover:bg-blue-100"}`}
                    >
                      <input
                        type="radio"
                        name="publishingType"
                        value={opt.value}
                        checked={publishingType === opt.value}
                        onChange={() => setPublishingType(opt.value)}
                        className="hidden"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>
              <input
                type="text"
                className="border rounded px-2 py-1 mb-2 w-64"
                placeholder="Target Value"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
              />
              <div className="mb-2 w-64 text-left">
                <span className="block font-medium mb-1">Target Type:</span>
                <div className="flex gap-2">
                  {[
                    { label: "Daily", value: "DAILY" },
                    { label: "Weekly", value: "WEEKLY" },
                    { label: "Monthly", value: "MONTHLY" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`px-3 py-1 rounded-full border cursor-pointer transition-all ${targetType === opt.value ? "bg-green-600 text-white border-green-600" : "bg-white text-green-600 border-green-600 hover:bg-green-100"}`}
                    >
                      <input
                        type="radio"
                        name="targetType"
                        value={opt.value}
                        checked={targetType === opt.value}
                        onChange={() => setTargetType(opt.value)}
                        className="hidden"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>
              <button
                className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
                onClick={handleTakeHabit}
              >
                Take this Habit Template
              </button>
              {feedback && (
                <div className="mt-2 text-sm text-blue-600">{feedback}</div>
              )}
            </div>
          </>
        ) : (
          <p className="text-gray-500">Loading habit template details...</p>
        )}
        <button
          onClick={handleClose}
          className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          Close Modal
        </button>
      </div>
    </div>
  );
}

export default HabitTemplateModal;

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "@/shared/components/Modal/Modal";
import { DarkButton } from "@/shared/components/Button/Buttons";
import {
  fetchHabitTemplate,
  takeHabitTemplate,
  type HabitTemplateDetails,
} from "@/features/habits/services/habitsApi";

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

  const handleClose = () => navigate("/habits");

  useEffect(() => {
    if (!habit_id) return;
    fetchHabitTemplate(habit_id)
      .then(setHabitDetails)
      .catch(() => setHabitDetails(null));
  }, [habit_id]);

  const handleTakeHabit = async () => {
    setFeedback("");
    try {
      await takeHabitTemplate({
        template_id: habit_id!,
        publishing_type: publishingType,
        target_value: targetValue,
        target_type: targetType,
      });
      setFeedback("Habit template taken successfully!");
    } catch {
      setFeedback("Failed to take habit template.");
    }
  };

  return (
    <Modal onClose={handleClose} label="Habit template details">
      {habitDetails ? (
        <>
          <div className="flex items-center gap-3 mb-4 justify-center">
            {habitDetails.icon_url && (
              <img
                src={habitDetails.icon_url}
                alt={habitDetails.name}
                className="w-8 h-8 object-contain"
              />
            )}
            <span className="font-semibold text-lg">{habitDetails.name}</span>
          </div>
          <div className="mb-2">
            <span className="font-medium">Category:</span>{" "}
            {habitDetails.category_name}
          </div>
          <div className="mb-2">
            <span className="font-medium">Type:</span> {habitDetails.habit_type}
          </div>
          <div className="mb-2">
            <span className="font-medium">Unit:</span> {habitDetails.unit_name}{" "}
            ({habitDetails.unit_abbreviation})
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
                    className={`px-3 py-1 rounded-full border cursor-pointer transition-all ${
                      publishingType === opt.value
                        ? "bg-ui-info text-ui-text-inverse border-ui-info"
                        : "bg-ui-surface text-ui-info border-ui-info hover:bg-ui-info/10"
                    }`}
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
              type="number"
              min="0"
              step="any"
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
                    className={`px-3 py-1 rounded-full border cursor-pointer transition-all ${
                      targetType === opt.value
                        ? "bg-ui-success text-ui-text-inverse border-ui-success"
                        : "bg-ui-surface text-ui-success border-ui-success hover:bg-ui-success/10"
                    }`}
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

            <DarkButton className="mt-2" onClick={handleTakeHabit}>
              Take this Habit Template
            </DarkButton>
            {feedback && (
              <div className="mt-2 text-sm text-ui-info">{feedback}</div>
            )}
          </div>
        </>
      ) : (
        <p className="text-ui-text-muted">Loading habit template details...</p>
      )}
    </Modal>
  );
}

export default HabitTemplateModal;

import { useParams, useNavigate } from "react-router-dom";

function HabitTemplateModal() {
  const { habit_id } = useParams();
  const navigate = useNavigate();

  const handleClose = () => {
    // Navigate back to the parent route to close the modal
    navigate("/habits");
  };

  // Optional: Close modal if user clicks the background overlay
  const handleOverlayClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>,
  ) => {
    if ((e.target as HTMLDivElement).className === "modal-overlay") {
      handleClose();
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
      style={overlayStyle}
    >
      <div className="modal-content" style={contentStyle}>
        <h2>Habit Details</h2>
        <p>
          Currently viewing habit ID: <strong>{habit_id}</strong>
        </p>

        <button onClick={handleClose} style={{ marginTop: "20px" }}>
          Close Modal
        </button>
      </div>
    </div>
  );
}

// Basic styles to ensure it looks like an overlay
const overlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
const contentStyle: React.CSSProperties = {
  background: "white",
  padding: "30px",
  borderRadius: "8px",
  minWidth: "300px",
  textAlign: "center",
};

export default HabitTemplateModal;

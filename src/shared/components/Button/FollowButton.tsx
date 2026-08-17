import React, { useState } from "react";
import { FaUserPlus, FaUserCheck } from "react-icons/fa";

interface FollowButtonProps {
  isFollowing: boolean;
  followsYou?: boolean;
  onToggle: () => Promise<void> | void;
  className?: string;
  size?: "sm" | "md";
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  isFollowing,
  followsYou = false,
  onToggle,
  className = "",
  size = "md",
}) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;
    try {
      setLoading(true);
      await onToggle();
    } finally {
      setLoading(false);
    }
  };

  const sizeStyles =
    size === "sm"
      ? "px-3 py-1 text-xs rounded-lg min-w-20"
      : "px-4 py-1.5 text-xs font-semibold rounded-xl min-w-24";

  if (isFollowing) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={`border border-ui-border bg-ui-surface-raised text-ui-text-muted hover:bg-ui-hover hover:text-ui-text transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${sizeStyles} ${className}`}
      >
        <FaUserCheck size={11} className="text-ui-accent" />
        <span>Following</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={`bg-ui-bold text-ui-text-inverse hover:opacity-90 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs font-semibold ${sizeStyles} ${className}`}
    >
      <FaUserPlus size={11} />
      <span>{followsYou ? "Follow Back" : "Follow"}</span>
    </button>
  );
};

export default FollowButton;

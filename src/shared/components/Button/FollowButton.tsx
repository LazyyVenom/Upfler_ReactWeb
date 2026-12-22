import React, { useState } from "react";
import { FaUserPlus, FaUserCheck } from "react-icons/fa";
import { Button } from "./Button";

interface FollowButtonProps {
  isFollowing: boolean;
  followsYou?: boolean;
  onToggle: () => Promise<void> | void;
  className?: string;
  size?: "xs" | "sm" | "md";
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  isFollowing,
  followsYou = false,
  onToggle,
  className = "",
  size = "sm",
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

  if (isFollowing) {
    return (
      <Button
        variant="outline"
        size={size === "md" ? "md" : "xs"}
        isLoading={loading}
        icon={<FaUserCheck size={11} className="text-ui-accent" />}
        onClick={handleClick}
        className={`min-w-20 max-sm:min-h-11 text-ui-text-muted hover:text-ui-text ${className}`}
      >
        Following
      </Button>
    );
  }

  return (
    <Button
      variant="secondary"
      size={size === "md" ? "md" : "xs"}
      isLoading={loading}
      icon={<FaUserPlus size={11} className="text-ui-accent" />}
      onClick={handleClick}
      className={`min-w-20 max-sm:min-h-11 text-ui-text hover:text-ui-accent hover:border-ui-border-bold ${className}`}
    >
      {followsYou ? "Follow Back" : "Follow"}
    </Button>
  );
};

export default FollowButton;

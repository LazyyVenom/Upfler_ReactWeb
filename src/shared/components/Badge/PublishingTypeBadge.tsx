import React from "react";
import { MdLock } from "react-icons/md";
import { FaUserFriends } from "react-icons/fa";
import type { PublishingType } from "@/shared/types/publishing_types";

const CONFIG: Partial<Record<PublishingType, { icon: React.ReactNode; tooltip: string; className: string }>> = {
  FRIENDS: {
    icon: <FaUserFriends size={11} />,
    tooltip: "Only shared with friends",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20",
  },
  PRIVATE: {
    icon: <MdLock size={11} />,
    tooltip: "Private (only visible to you)",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20",
  },
};

function PublishingTypeBadge({
  publishing_type,
}: {
  publishing_type?: PublishingType | null;
}) {
  if (!publishing_type || publishing_type === "PUBLIC") {
    return null;
  }

  const config = CONFIG[publishing_type];
  if (!config) return null;

  return (
    <span
      title={config.tooltip}
      className={`inline-flex items-center justify-center p-1 rounded-md border leading-none shrink-0 transition-colors ${config.className}`}
    >
      {config.icon}
    </span>
  );
}

export default PublishingTypeBadge;

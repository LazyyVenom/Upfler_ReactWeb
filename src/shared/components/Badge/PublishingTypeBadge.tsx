import { MdPublic, MdLock } from "react-icons/md";
import { FaUserFriends } from "react-icons/fa";
import type { PublishingType } from "@/shared/types/publishing_types";

const CONFIG: Record<PublishingType, { icon: React.ReactNode; label: string }> =
  {
    PUBLIC: { icon: <MdPublic size={10} />, label: "Public" },
    FRIENDS: { icon: <FaUserFriends size={10} />, label: "Friends" },
    PRIVATE: { icon: <MdLock size={10} />, label: "Private" },
  };

function PublishingTypeBadge({
  publishing_type,
}: {
  publishing_type: PublishingType;
}) {
  const { icon, label } = CONFIG[publishing_type];
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-1.5 py-0.75 rounded-full border border-ui-border-bold text-ui-text-muted leading-none">
      {icon}
      {label}
    </span>
  );
}

export default PublishingTypeBadge;

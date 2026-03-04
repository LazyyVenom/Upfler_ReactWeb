import { MdPublic, MdLock } from "react-icons/md";
import { FaUserFriends } from "react-icons/fa";
import type { PublishingType } from "../../types/publishing_types";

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
    <span className="inline-flex items-center gap-1 text-xs font-medium px-1.5 py-0.75 rounded-full border border-zinc-300 dark:border-zinc-600 text-zinc-500 dark:text-zinc-400 leading-none">
      {icon}
      {label}
    </span>
  );
}

export default PublishingTypeBadge;

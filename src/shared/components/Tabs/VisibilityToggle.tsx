import { FaGlobeAmericas, FaUserFriends, FaLock } from "react-icons/fa";
import { PublishingType } from "@/shared/types/publishing_types";
import { SegmentedToggle } from "./SegmentedToggle";

interface VisibilityToggleProps {
  value: PublishingType;
  onChange: (value: PublishingType) => void;
  className?: string;
}

const OPTIONS = [
  { key: PublishingType.PUBLIC, label: "Public", icon: <FaGlobeAmericas size={10} /> },
  { key: PublishingType.FRIENDS, label: "Friends", icon: <FaUserFriends size={10} /> },
  { key: PublishingType.PRIVATE, label: "Private", icon: <FaLock size={10} /> },
];

export function VisibilityToggle({ value, onChange, className }: VisibilityToggleProps) {
  return (
    <SegmentedToggle<PublishingType>
      options={OPTIONS}
      activeKey={value}
      onChange={onChange}
      size="sm"
      className={className}
    />
  );
}

export default VisibilityToggle;

import type { Interest } from "@/features/profile/types/userInfo";
import { interestIcon } from "@/features/profile/utils/interestIcons";

function InterestChips({ interests }: { interests: Interest[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {interests.map((interest: Interest) => {
        const Icon = interestIcon(interest.name);
        return (
          <span
            key={interest.id}
            className="flex items-center gap-1.5 px-3 py-1 text-sm rounded-full bg-ui-hover text-ui-text-secondary"
          >
            <Icon size={13} className="shrink-0 text-ui-text-muted" aria-hidden="true" />
            {interest.name}
          </span>
        );
      })}
    </div>
  );
}

export default InterestChips;

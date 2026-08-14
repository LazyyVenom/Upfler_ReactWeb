import type { Interest } from "@/features/profile/types/userInfo";

function InterestChips({ interests }: { interests: Interest[] }) {
  if (interests.length === 0)
    return (
      <p className="text-sm text-ui-text-muted italic">No interests added.</p>
    );
  return (
    <div className="flex flex-wrap gap-2">
      {interests.map((interest: Interest) => (
        <span
          key={interest.id}
          className="flex items-center gap-1.5 px-3 py-1 text-sm rounded-full bg-ui-hover text-ui-text-secondary"
        >
          <img
            src={interest.icon_url}
            alt=""
            className="h-4 w-4 object-contain"
            draggable="false"
          />

          {interest.name}
        </span>
      ))}
    </div>
  );
}

export default InterestChips;

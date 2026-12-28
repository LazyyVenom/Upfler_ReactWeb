import { FaCheck } from "react-icons/fa";
import { Link } from "react-router-dom";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import SafetyMenu from "@/features/moderation/components/SafetyMenu";
import { StreakBadge } from "@/shared/components/Badge";
import { FollowButton } from "@/shared/components/Button";
import type { NearPerson } from "../services/nearApi";

interface NearPersonRowProps {
  person: NearPerson;
  onToggleFollow: () => Promise<void>;
}

function NearPersonRow({ person, onToggleFollow }: NearPersonRowProps) {
  return (
    <li className="flex items-center gap-2 py-3 lg:p-3 lg:rounded-xl lg:border lg:border-ui-border/70 lg:bg-ui-surface/60">
      <Link
        to={`/u/${person.username}`}
        className="flex flex-1 items-center gap-3 min-w-0 group/user"
      >
        <UserAvatar
          username={person.username}
          name={person.name}
          src={person.avatar_url}
          size={40}
        />
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-semibold text-ui-text-heading truncate group-hover/user:text-ui-accent transition-colors">
              {person.name}
            </span>
            <StreakBadge streak={person.streak} size="xs" />
          </span>
          <span className="text-xs text-ui-text-muted truncate">
            {person.habits.map((habit) => habit.name).join(", ")}
          </span>
          {person.logged_today && (
            <span className="flex items-center gap-1 text-xs text-ui-text-secondary">
              <FaCheck size={9} className="text-ui-accent" />
              Done today
            </span>
          )}
        </div>
      </Link>
      <FollowButton
        isFollowing={person.you_follow}
        followsYou={person.follows_you}
        onToggle={onToggleFollow}
        size="xs"
      />
      <SafetyMenu username={person.username} />
    </li>
  );
}

export default NearPersonRow;

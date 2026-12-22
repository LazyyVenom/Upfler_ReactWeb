import { MdLogout } from "react-icons/md";
import { FaDrumstickBite } from "react-icons/fa6";
import { useAuthStore } from "@/features/auth/store/authStore";
import { track } from "@/lib/analytics";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import XpBar from "@/features/gamification/components/XpBar";
import { usePetStore } from "@/features/pets/store/petStore";

import { UserAvatar } from "@/features/avatar/components/UserAvatar";

interface ProfileProps {
  name: string;
  avatar_url?: string | null;
  username: string;
}

function Profile({ name, avatar_url, username }: ProfileProps) {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  function handleLogout() {
    track("user_logged_out");
    logout();
    navigate("/login", { replace: true });
  }

  const identity = (
    <>
      <UserAvatar
        src={avatar_url}
        name={name}
        username={username}
        size={32}
      />
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-semibold text-ui-text group-hover:text-ui-accent transition-colors truncate">
          {name || (username ? `@${username}` : "")}
        </span>
        {username && (
          <span className="text-xs text-ui-text-muted truncate leading-tight">
            @{username}
          </span>
        )}
      </div>
    </>
  );

  return (
    <div className="flex flex-row justify-between w-full items-center gap-2">
      {username ? (
        <Link
          to={`/u/${username}`}
          className="flex flex-row items-center gap-2.5 min-w-0 flex-1 group"
        >
          {identity}
        </Link>
      ) : (
        <div className="flex flex-row items-center gap-2.5 min-w-0 flex-1">
          {identity}
        </div>
      )}
      <button
        onClick={handleLogout}
        title="Sign out"
        className="p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-active rounded-lg transition-colors cursor-pointer shrink-0"
      >
        <MdLogout size={16} />
      </button>
    </div>
  );
}

function ProfileElement() {
  const level = useXpDataStore((s) => s.level);
  const tier = useXpDataStore((s) => s.tier);
  const level_name = useXpDataStore((s) => s.level_name);
  const xp_into_level = useXpDataStore((s) => s.xp_into_level);
  const xp_for_next_level = useXpDataStore((s) => s.xp_for_next_level);
  const is_max_level = useXpDataStore((s) => s.is_max_level);
  const ensureXpData = useXpDataStore((s) => s.ensureXpData);
  const treats = usePetStore((s) => s.treatsCount);
  const ensurePets = usePetStore((s) => s.ensurePets);

  useEffect(() => {
    void ensureXpData();
    void ensurePets();
  }, [ensureXpData, ensurePets]);

  const first_name = useUserDataStore((s) => s.first_name);
  const last_name = useUserDataStore((s) => s.last_name);
  const username = useUserDataStore((s) => s.username);
  const avatar_url = useUserDataStore((s) => s.avatar_url);
  const ensureUserData = useUserDataStore((s) => s.ensureUserData);

  useEffect(() => {
    void ensureUserData();
  }, [ensureUserData]);

  return (
    <div className="w-full flex flex-col gap-2 rounded-xl border border-ui-border bg-ui-surface-raised p-2.5 shadow-2xs">
      <Profile
        name={[first_name, last_name].filter(Boolean).join(" ")}
        avatar_url={avatar_url}
        username={username}
      />
      <div className="w-full pt-2 border-t border-ui-border flex flex-col gap-2">
        <XpBar
          variant="compact"
          level={level}
          tier={tier}
          level_name={level_name}
          xp_into_level={xp_into_level}
          xp_for_next_level={xp_for_next_level}
          is_max_level={is_max_level}
        />
        <Link
          to="/pets"
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-ui-border bg-ui-surface hover:bg-ui-hover text-xs font-semibold text-ui-text transition-colors"
        >
          <div className="flex items-center gap-2">
            <FaDrumstickBite className="text-ui-warning text-xs" />
            <span>Treats</span>
          </div>
          <span className="text-ui-text-muted tabular-nums">{treats}</span>
        </Link>
      </div>
    </div>
  );
}

export default ProfileElement;

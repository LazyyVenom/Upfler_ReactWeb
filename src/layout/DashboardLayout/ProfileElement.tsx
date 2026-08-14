import { MdLogout } from "react-icons/md";
import { useAuthStore } from "@/features/auth/store/authStore";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useXpDataStore } from "@/features/gamification/store/userXpStore";
import XpBar from "@/features/gamification/components/XpBar";

interface ProfileProps {
  name: string;
  avatar_url: string;
  username: string;
}

function Profile({ name, avatar_url, username }: ProfileProps) {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }
  return (
    <div className="flex flex-row justify-between w-full items-center">
      <Link to={`/u/${username}`}>
        <div className="flex flex-row gap-2">
          <img
            width={40}
            height={40}
            src={avatar_url}
            alt="Sample Avatar"
            className="rounded-full object-cover border-2 border-ui-border-bold"
          />
          <div className="flex flex-col gap-0 overflow-hidden">
            <div className="text-md">{name}</div>
            <div className="text-sm text-ui-text-muted">@{username}</div>
          </div>
        </div>
      </Link>
      <button onClick={handleLogout} className="p-3 hover:cursor-pointer ">
        <MdLogout size={20} />
      </button>
    </div>
  );
}

function ProfileElement() {
  const xp = useXpDataStore((s) => s.xp);
  const level = useXpDataStore((s) => s.level);
  const required_xp = useXpDataStore((s) => s.required_xp);
  const tier = useXpDataStore((s) => s.tier);
  const fetchXpData = useXpDataStore((s) => s.fetchXpData);
  useEffect(() => {
    fetchXpData();
  }, [fetchXpData]);

  const first_name = useUserDataStore((s) => s.first_name);
  const last_name = useUserDataStore((s) => s.last_name);
  const username = useUserDataStore((s) => s.username);
  const loading = useUserDataStore((s) => s.loading);
  const avatar_url = useUserDataStore((s) => s.avatar_url);
  const fetchUserData = useUserDataStore((s) => s.fetchUserData);
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);
  return loading ? (
    <div>LOADING...</div>
  ) : (
    <div className="flex flex-col items-center w-full gap-4">
      <hr className="w-full border-ui-border-bold" />
      <XpBar
        variant="compact"
        xp={xp}
        required_xp={required_xp}
        level={level}
        tier={tier}
      />
      <hr className="w-full border-ui-border-bold" />
      <Profile
        name={first_name + " " + last_name}
        avatar_url={avatar_url ? avatar_url : "/sample.png"}
        username={username}
      />
    </div>
  );
}

export default ProfileElement;

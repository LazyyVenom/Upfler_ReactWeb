import { MdLogout } from "react-icons/md";
import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useUserDataStore } from "../../store/userDataStore";
import { useXpDataStore } from "../../store/userXpStore";

interface XpBarProps {
  cur_xp: number;
  required_xp: number;
  current_level: number;
  current_tier: string;
}

function XpBar({
  cur_xp,
  required_xp,
  current_level,
  current_tier,
}: XpBarProps) {
  const percent = Math.min((cur_xp / required_xp) * 100, 100);
  return (
    <div className="flex flex-col items-center w-full gap-0">
      <div className="flex flex-row items-center justify-center gap-1">
        <span className="text-lg font-semibold text-zinc-700 dark:text-zinc-100 text-center">
          {current_tier}
        </span>
        <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-100 text-center">
          (LVL {current_level})
        </span>
      </div>
      <div className="w-full flex items-center justify-center gap-2 text-xs dark:text-zinc-300">
        <span>{cur_xp}XP</span>
        <div className="w-32 bg-zinc-300 dark:bg-zinc-700 rounded h-2 overflow-hidden">
          <div
            className="bg-zinc-800 dark:bg-white h-2 rounded transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span>{required_xp}XP</span>
      </div>
    </div>
  );
}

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
      <a href={`/u/${username}`}>
        <div className="flex flex-row gap-2">
          <img
            width={40}
            height={40}
            src={avatar_url}
            alt="Sample Avatar"
            className="rounded-full object-cover border-2 border-zinc-300 dark:border-zinc-600"
          />
          <div className="flex flex-col gap-0 overflow-hidden">
            <div className="text-md">{name}</div>
            <div className="text-sm text-zinc-500 dark:text-zinc-300">
              @{username}
            </div>
          </div>
        </div>
      </a>
      <button
        onClick={handleLogout}
        className="p-3 hover:cursor-pointer dark:text-zinc-100"
      >
        <MdLogout size={20} />
      </button>
    </div>
  );
}

function ProfileElement() {
  const { xp, level, required_xp, tier, fetchXpData } = useXpDataStore();
  useEffect(() => {
    fetchXpData();
  }, [fetchXpData]);
  const {
    first_name,
    last_name,
    username,
    loading,
    avatar_url,
    fetchUserData,
  } = useUserDataStore();
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);
  return loading ? (
    <div>LOADING...</div>
  ) : (
    <div className="flex flex-col items-center w-full gap-4">
      <hr className="w-full border-zinc-300 dark:border-zinc-700" />
      <XpBar
        cur_xp={xp}
        required_xp={required_xp}
        current_level={level}
        current_tier={tier}
      />
      <hr className="w-full border-zinc-300 dark:border-zinc-700" />
      <Profile
        name={first_name + " " + last_name}
        avatar_url={avatar_url ? avatar_url : "/sample.png"}
        username={username}
      />
    </div>
  );
}

export default ProfileElement;

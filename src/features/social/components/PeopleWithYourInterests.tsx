import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import api, { endpoints } from "@/core/api/client";
import { followUser, unfollowUser } from "../services/socialApi";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { FaUserPlus, FaUserCheck } from "react-icons/fa";

interface SuggestedUser {
  id?: string;
  username: string;
  name: string;
  bio?: string | null;
  avatar_url?: string | null;
  isFollowing?: boolean;
}

const PeopleWithYourInterestsChild: React.FC = () => {
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const myUsername = useUserDataStore((s) => s.username);

  useEffect(() => {
    let isMounted = true;
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await api.get(endpoints.suggested_users);
        if (res.data?.items && Array.isArray(res.data.items)) {
          const apiUsers: SuggestedUser[] = res.data.items
            .filter(
              (u: { username: string }) =>
                u.username.toLowerCase() !== myUsername?.toLowerCase(),
            )
            .slice(0, 5)
            .map((u: { username: string; name?: string; avatar_url?: string; bio?: string }) => ({
              username: u.username,
              name: u.name || `@${u.username}`,
              avatar_url: u.avatar_url,
              bio: u.bio,
              isFollowing: false,
            }));

          if (isMounted) {
            setUsers(apiUsers);
          }
        }
      } catch {
        if (isMounted) {
          setUsers([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchUsers();
    return () => {
      isMounted = false;
    };
  }, [myUsername]);

  const handleToggleFollow = async (username: string, currentlyFollowing: boolean) => {
    // Optimistic update
    setUsers((prev) =>
      prev.map((u) =>
        u.username === username ? { ...u, isFollowing: !currentlyFollowing } : u,
      ),
    );

    try {
      if (currentlyFollowing) {
        await unfollowUser(username);
      } else {
        await followUser(username);
      }
    } catch {
      // Revert on error
      setUsers((prev) =>
        prev.map((u) =>
          u.username === username ? { ...u, isFollowing: currentlyFollowing } : u,
        ),
      );
    }
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase() || "UP";
  };

  return (
    <ul className="text-ui-text-secondary w-full flex flex-col gap-2">
      {loading && users.length === 0 && (
        <li className="text-xs text-ui-text-faded py-3 text-center">Finding members...</li>
      )}
      {!loading && users.length === 0 && (
        <li className="flex flex-col items-center justify-center p-5 text-center gap-2.5 rounded-xl border border-dashed border-ui-border bg-ui-surface/60">
          <div className="w-9 h-9 rounded-xl bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-ui-accent shadow-2xs">
            <FaUserCheck className="text-sm" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-ui-text-heading">
              All caught up!
            </span>
            <span className="text-xs text-ui-text-muted leading-relaxed max-w-[200px]">
              You're following all suggested members.
            </span>
          </div>
        </li>
      )}
      {users.map((person) => (
        <li
          key={person.username}
          className="flex items-center justify-between border border-ui-border bg-ui-surface rounded-xl px-3 py-2.5 transition-all hover:border-ui-border-bold shadow-2xs"
        >
          <Link
            to={`/u/${person.username}`}
            className="flex items-center gap-2.5 min-w-0 group"
          >
            <div className="w-9 h-9 rounded-full bg-ui-surface-inset border border-ui-border flex items-center justify-center font-bold text-xs text-ui-text-heading group-hover:border-ui-accent transition-colors shrink-0 overflow-hidden">
              {person.avatar_url ? (
                <img
                  src={person.avatar_url}
                  alt={person.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{getInitials(person.name)}</span>
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-ui-text-heading group-hover:text-ui-accent transition-colors truncate">
                {person.name}
              </span>
              <span className="text-xs text-ui-text-muted truncate">
                @{person.username}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() =>
              handleToggleFollow(person.username, !!person.isFollowing)
            }
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 cursor-pointer ${
              person.isFollowing
                ? "bg-ui-surface-raised border border-ui-border text-ui-text-muted hover:border-ui-danger hover:text-ui-danger"
                : "bg-ui-bold text-ui-text-inverse hover:opacity-90 shadow-2xs"
            }`}
          >
            {person.isFollowing ? (
              <>
                <FaUserCheck className="text-xs" />
                <span>Following</span>
              </>
            ) : (
              <>
                <FaUserPlus className="text-xs" />
                <span>Follow</span>
              </>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
};

function PeopleWithYourInterests() {
  return (
    <RightSideWrapper
      children={<PeopleWithYourInterestsChild />}
      heading="Cool People"
    />
  );
}

export default PeopleWithYourInterests;

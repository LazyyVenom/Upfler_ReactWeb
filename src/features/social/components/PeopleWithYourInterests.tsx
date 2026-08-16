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

const FALLBACK_USERS: SuggestedUser[] = [
  {
    username: "sarah_codes",
    name: "Sarah Chen",
    bio: "Fullstack dev building habit routines",
    avatar_url: null,
    isFollowing: false,
  },
  {
    username: "alex_dev",
    name: "Alex Rivera",
    bio: "Systems architect & productivity nerd",
    avatar_url: null,
    isFollowing: false,
  },
  {
    username: "elena_fit",
    name: "Elena Rostova",
    bio: "Fitness athlete & continuous learner",
    avatar_url: null,
    isFollowing: false,
  },
];

const PeopleWithYourInterestsChild: React.FC = () => {
  const [users, setUsers] = useState<SuggestedUser[]>(FALLBACK_USERS);
  const [loading, setLoading] = useState(false);
  const myUsername = useUserDataStore((s) => s.username);

  useEffect(() => {
    let isMounted = true;
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await api.get(endpoints.users);
        if (res.data?.items && Array.isArray(res.data.items)) {
          const apiUsers: SuggestedUser[] = res.data.items
            .filter(
              (u: { username: string }) =>
                u.username.toLowerCase() !== myUsername?.toLowerCase(),
            )
            .slice(0, 4)
            .map((u: { username: string; first_name?: string; last_name?: string; avatar_url?: string; bio?: string }) => ({
              username: u.username,
              name:
                [u.first_name, u.last_name].filter(Boolean).join(" ") ||
                `@${u.username}`,
              avatar_url: u.avatar_url,
              bio: u.bio,
              isFollowing: false,
            }));

          if (isMounted && apiUsers.length > 0) {
            setUsers(apiUsers);
          }
        }
      } catch {
        // Fallback list retains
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
        <li className="text-xs text-ui-text-faded py-2">Finding members...</li>
      )}
      {users.map((person) => (
        <li
          key={person.username}
          className="flex items-center justify-between border border-ui-border bg-ui-surface-raised rounded-xl px-3 py-2.5 transition-all hover:border-ui-border-bold"
        >
          <Link
            to={`/u/${person.username}`}
            className="flex items-center gap-2.5 min-w-0 group"
          >
            <div className="w-9 h-9 rounded-full bg-ui-surface border border-ui-border flex items-center justify-center font-bold text-xs text-ui-text-heading group-hover:border-ui-accent transition-colors shrink-0 overflow-hidden">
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
              <span className="text-xs font-semibold text-ui-text-heading group-hover:text-ui-accent transition-colors truncate">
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
            className={`flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-lg transition-all shrink-0 cursor-pointer ${
              person.isFollowing
                ? "bg-ui-active border border-ui-border text-ui-text-muted hover:border-ui-danger hover:text-ui-danger"
                : "bg-ui-bold text-ui-text-inverse hover:opacity-90"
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

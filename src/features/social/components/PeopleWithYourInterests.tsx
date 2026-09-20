import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components";
import api, { endpoints } from "@/core/api/client";
import { followUser, unfollowUser } from "../services/socialApi";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { UserAvatar } from "@/features/avatar";
import { FollowButton } from "@/shared/components/Button";
import { FaUserCheck } from "react-icons/fa";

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
            .map((u: { id?: string; username: string; name?: string; avatar_url?: string; bio?: string }) => ({
              id: u.id,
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

  return (
    <ul className="text-ui-text-secondary w-full flex flex-col gap-1.5">
      {loading && users.length === 0 && (
        <li className="text-xs text-ui-text-faded py-3 text-center">Finding members...</li>
      )}
      {!loading && users.length === 0 && (
        <li className="flex flex-col items-center justify-center p-4 text-center gap-2 rounded-xl border border-dashed border-ui-border/70 bg-ui-surface/40">
          <div className="w-8 h-8 rounded-lg bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-ui-accent shadow-2xs">
            <FaUserCheck size={13} />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-ui-text-heading">
              All caught up!
            </span>
            <span className="text-[11px] text-ui-text-muted leading-relaxed max-w-[200px]">
              You're following all suggested members.
            </span>
          </div>
        </li>
      )}
      {users.map((person) => (
        <CardItem
          key={person.username}
          as="li"
          className="flex items-center justify-between"
        >
          <Link
            to={`/u/${person.username}`}
            className="flex items-center gap-2.5 min-w-0 group/user"
          >
            <UserAvatar
              src={person.avatar_url}
              name={person.name}
              username={person.username}
              size={32}
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-ui-text-heading group-hover/user:text-ui-accent transition-colors truncate">
                {person.name}
              </span>
              <span className="text-[11px] text-ui-text-muted truncate">
                @{person.username}
              </span>
            </div>
          </Link>

          <FollowButton
            isFollowing={!!person.isFollowing}
            onToggle={() =>
              handleToggleFollow(person.username, !!person.isFollowing)
            }
            size="xs"
          />
        </CardItem>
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

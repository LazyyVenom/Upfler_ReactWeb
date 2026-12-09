import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { CardItem } from "@/shared/components";
import api, { endpoints } from "@/core/api/client";
import { followUser, unfollowUser } from "../services/socialApi";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { useBlockStore } from "@/features/moderation/store/blockStore";
import { UserAvatar } from "@/features/avatar";
import { FollowButton } from "@/shared/components/Button";
import { FaSearch, FaUserCheck } from "react-icons/fa";
import { useToastStore } from "@/shared/store/toastStore";
import { getApiError } from "@/core/api/errors";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";

interface SuggestedUser {
  username: string;
  name: string;
  avatar_url?: string | null;
  isFollowing: boolean;
}

interface SuggestedUserResponse {
  username: string;
  name?: string | null;
  avatar_url?: string | null;
}

interface SearchResult {
  username: string;
  name: string;
  avatar_url?: string | null;
}

interface UserSearchResponse {
  username: string;
  first_name: string;
  last_name?: string | null;
  avatar_url?: string | null;
}

const SEARCH_DEBOUNCE_MS = 350;

function UserSearchBox() {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<{
    query: string;
    results: SearchResult[];
    failed: FailureKind | null;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const blockVersion = useBlockStore((s) => s.version);
  const term = query.trim().slice(0, 25);

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api
        .get<{ items?: UserSearchResponse[] }>(endpoints.users, {
          params: { query: term },
          signal: controller.signal,
        })
        .then((res) => {
          const items = Array.isArray(res.data?.items) ? res.data.items : [];
          setState({
            query: term,
            failed: null,
            results: items.map((u) => ({
              username: u.username,
              name: [u.first_name, u.last_name].filter(Boolean).join(" "),
              avatar_url: u.avatar_url,
            })),
          });
        })
        .catch((err: unknown) => {
          if (!controller.signal.aborted) {
            setState({ query: term, results: [], failed: failureKindFromError(err) });
          }
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, attempt, blockVersion]);

  const current = state?.query === term ? state : null;

  return (
    <div className="flex flex-col gap-1.5 w-full mb-1.5">
      <div className="relative">
        <FaSearch
          size={11}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-text-muted pointer-events-none"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={25}
          placeholder="Search people"
          aria-label="Search people"
          className="w-full h-11 lg:h-auto pl-9 lg:pl-8 pr-3 lg:py-2 text-sm lg:text-xs rounded-xl border border-ui-border bg-ui-surface-inset lg:bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
        />
      </div>
      {term && (
        <ul className="flex flex-col lg:gap-1.5">
          {!current && (
            <li className="text-xs text-ui-text-faded py-2 text-center">
              Searching...
            </li>
          )}
          {current?.failed && (
            <li>
              <FailureInline
                compact
                kind={current.failed}
                title={current.failed === "server" ? "Couldn't search" : undefined}
                onRetry={() => {
                  setState(null);
                  setAttempt((n) => n + 1);
                }}
              />
            </li>
          )}
          {current && !current.failed && current.results.length === 0 && (
            <li className="text-xs text-ui-text-faded py-2 text-center">
              No people found
            </li>
          )}
          {current?.results.map((person) => (
            <CardItem key={person.username} as="li" mobileRow>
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
                  <span className="text-sm lg:text-xs font-semibold text-ui-text-heading group-hover/user:text-ui-accent transition-colors truncate">
                    {person.name || `@${person.username}`}
                  </span>
                  <span className="text-xs lg:text-[11px] text-ui-text-muted truncate">
                    @{person.username}
                  </span>
                </div>
              </Link>
            </CardItem>
          ))}
        </ul>
      )}
    </div>
  );
}

const PeopleWithYourInterestsChild: React.FC = () => {
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState<FailureKind | null>(null);
  const [attempt, setAttempt] = useState(0);
  const blockVersion = useBlockStore((s) => s.version);
  const myUsername = useUserDataStore((s) => s.username);

  useEffect(() => {
    let isMounted = true;
    api
      .get<{ items?: SuggestedUserResponse[] }>(endpoints.suggested_users, {
        params: { size: 5 },
      })
      .then((res) => {
        if (!isMounted) return;
        const items = Array.isArray(res.data?.items) ? res.data.items : [];
        setUsers(
          items.map((u) => ({
            username: u.username,
            name: u.name || `@${u.username}`,
            avatar_url: u.avatar_url,
            isFollowing: false,
          })),
        );
      })
      .catch((err: unknown) => {
        if (isMounted) setFailed(failureKindFromError(err));
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [attempt, blockVersion]);

  const visibleUsers = users
    .filter((u) => u.username.toLowerCase() !== myUsername?.toLowerCase())
    .slice(0, 5);

  const handleToggleFollow = async (
    username: string,
    currentlyFollowing: boolean,
  ) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.username === username
          ? { ...u, isFollowing: !currentlyFollowing }
          : u,
      ),
    );

    try {
      if (currentlyFollowing) {
        await unfollowUser(username, "suggestions");
      } else {
        await followUser(username, "suggestions");
      }
      const feed = useSocialFeedStore.getState();
      if (feed.filter === "following") void feed.fetchFeed();
    } catch (err) {
      useToastStore.getState().push({ text: getApiError(err, "Could not update follow") });
      setUsers((prev) =>
        prev.map((u) =>
          u.username === username
            ? { ...u, isFollowing: currentlyFollowing }
            : u,
        ),
      );
    }
  };

  return (
    <div className="w-full flex flex-col">
      <UserSearchBox />
      <ul className="text-ui-text-secondary w-full flex flex-col lg:gap-1.5">
        {loading && (
          <li>
            <SkeletonList count={3} lines={1} />
          </li>
        )}
        {!loading && failed && (
          <li>
            <FailureInline
              compact
              kind={failed}
              onRetry={() => {
                setFailed(null);
                setLoading(true);
                setAttempt((n) => n + 1);
              }}
            />
          </li>
        )}
        {!loading && !failed && visibleUsers.length === 0 && (
          <li className="flex flex-col items-center justify-center py-6 lg:p-4 text-center gap-2 lg:rounded-xl lg:border lg:border-dashed lg:border-ui-border/70 lg:bg-ui-surface/40">
            <div className="w-8 h-8 rounded-lg bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-ui-accent shadow-2xs">
              <FaUserCheck size={13} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ui-text-heading">
                No suggestions right now
              </span>
            </div>
          </li>
        )}
        {visibleUsers.map((person) => (
          <CardItem
            mobileRow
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
                <span className="text-sm lg:text-xs font-semibold text-ui-text-heading group-hover/user:text-ui-accent transition-colors truncate">
                  {person.name}
                </span>
                <span className="text-xs lg:text-[11px] text-ui-text-muted truncate">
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
    </div>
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

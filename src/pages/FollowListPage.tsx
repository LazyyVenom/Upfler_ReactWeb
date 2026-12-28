import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { Button, FollowButton } from "@/shared/components/Button";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import { CardItem } from "@/shared/components/Card/CardItem";
import {
  listFollows,
  type FollowListItem,
  type FollowListMode,
} from "@/features/social/services/followsApi";
import {
  followUser,
  unfollowUser,
} from "@/features/social/services/socialApi";
import {
  FailureInline,
  FailureView,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useLoginRedirect } from "@/features/auth/hooks/useLoginRedirect";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { useBlockStore } from "@/features/moderation/store/blockStore";
import { isUsername } from "@/core/api/path";

const TABS: TabItem<FollowListMode>[] = [
  { key: "followers", label: "Followers" },
  { key: "following", label: "Following" },
];

interface FollowListPageProps {
  mode: FollowListMode;
}

function FollowListView({ mode }: FollowListPageProps) {
  const { username = "" } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const selfUsername = useUserDataStore((s) => s.username);
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const requireLogin = useLoginRedirect();
  const blockVersion = useBlockStore((s) => s.version);
  const [items, setItems] = useState<FollowListItem[]>([]);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const requestId = useRef(0);

  const load = useCallback(
    async (nextPage: number) => {
      const id = ++requestId.current;
      if (nextPage === 1) setLoading(true);
      else setLoadingMore(true);
      setFailure(null);
      try {
        const res = await listFollows(username, mode, nextPage);
        if (id !== requestId.current) return;
        setItems((prev) =>
          nextPage === 1 ? res.items : [...prev, ...res.items],
        );
        setPage(res.page);
        setPages(res.pages);
      } catch (err) {
        if (id !== requestId.current) return;
        setFailure(failureKindFromError(err));
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [username, mode],
  );

  useEffect(() => {
    setItems([]);
    setPage(0);
    setPages(0);
    load(1);
  }, [load, isLoggedIn, blockVersion]);

  usePageMeta({
    title: `${mode === "followers" ? "Followers of" : "People followed by"} @${username} \u00b7 UpFler`,
    description: `${mode === "followers" ? "People following" : "People followed by"} @${username} on UpFler, the free habit tracker and progress-sharing app.`,
    path: `/u/${username}/${mode}`,
    type: "profile",
  });

  const setFollowing = (target: string, value: boolean) =>
    setItems((prev) =>
      prev.map((i) => (i.username === target ? { ...i, you_follow: value } : i)),
    );

  const toggleFollow = async (item: FollowListItem) => {
    if (!isLoggedIn) {
      requireLogin();
      return;
    }
    const next = !item.you_follow;
    setFollowing(item.username, next);
    try {
      if (next) await followUser(item.username, "follow_list");
      else await unfollowUser(item.username, "follow_list");
    } catch (err) {
      useToastStore.getState().push({ text: getApiError(err, "Could not update follow") });
      setFollowing(item.username, !next);
    }
  };

  if (failure === "notFound" && items.length === 0) {
    return <FailureView variant="panel" kind="notFound" />;
  }

  return (
    <div className="w-full flex-1 min-w-0 lg:h-full px-4 pt-4 pb-6 sm:px-5 lg:p-5 lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface lg:overflow-y-auto lg:shadow-2xs flex flex-col gap-3.5">
      <div className="flex items-center gap-2 border-b border-ui-border pb-3">
        <Link
          to={`/u/${username}`}
          className="text-lg sm:text-xl font-bold text-ui-text-heading truncate hover:text-ui-accent transition-colors"
        >
          @{username}
        </Link>
      </div>

      <UnderlineTabs<FollowListMode>
        tabs={TABS}
        activeKey={mode}
        onChange={(key) => navigate(`/u/${username}/${key}`)}
        size="sm"
      />

      {loading ? (
        <SkeletonList count={5} lines={1} />
      ) : items.length === 0 && failure ? (
        <FailureInline kind={failure} onRetry={() => load(1)} />
      ) : items.length === 0 ? (
        <div className="py-10 flex flex-col items-center gap-2 text-center text-xs text-ui-text-muted">
          <span>{mode === "followers" ? "No followers yet" : "Not following anyone yet"}</span>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <CardItem
              key={item.username}
              as="li"
              className="flex items-center justify-between gap-3"
            >
              <Link
                to={`/u/${item.username}`}
                className="flex items-center gap-2.5 min-w-0 group/user"
              >
                <UserAvatar
                  username={item.username}
                  name={item.name}
                  src={item.avatar_url}
                  size={32}
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm lg:text-xs font-semibold text-ui-text-heading group-hover/user:text-ui-accent transition-colors truncate">
                    {item.name}
                  </span>
                  <span className="text-xs lg:text-[11px] text-ui-text-muted truncate">
                    @{item.username}
                  </span>
                </div>
              </Link>
              {item.username !== selfUsername && (
                <FollowButton
                  isFollowing={item.you_follow}
                  followsYou={item.follows_you}
                  onToggle={() => toggleFollow(item)}
                  size="xs"
                />
              )}
            </CardItem>
          ))}
          {failure && (
            <li>
              <FailureInline compact kind={failure} onRetry={() => load(page + 1)} />
            </li>
          )}
          {page < pages && !failure && (
            <Button
              size="xs"
              variant="outline"
              isLoading={loadingMore}
              onClick={() => load(page + 1)}
              className="self-center"
            >
              Load more
            </Button>
          )}
        </ul>
      )}
    </div>
  );
}

function FollowListPage({ mode }: FollowListPageProps) {
  const { username = "" } = useParams<{ username: string }>();
  if (!isUsername(username)) return <FailureView variant="panel" kind="notFound" />;
  return <FollowListView mode={mode} />;
}

export default FollowListPage;

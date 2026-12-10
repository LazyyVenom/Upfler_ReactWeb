import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { FeedPostCard } from "./FeedPostCard";
import { Button } from "@/shared/components/Button";
import type { ReactNode } from "react";
import { FailureInline } from "@/shared/components/Failure";
import { USER_POSTS_PAGE_SIZE } from "@/core/api/pageSizes";

const PAGE_SIZE = USER_POSTS_PAGE_SIZE;

export function UserPostsList({
  username,
  emptyState = null,
}: {
  username: string;
  emptyState?: ReactNode;
}) {
  const posts = useSocialFeedStore((s) => s.userPosts);
  const key = useSocialFeedStore((s) => s.userPostsKey);
  const total = useSocialFeedStore((s) => s.userPostsTotal);
  const loading = useSocialFeedStore((s) => s.userPostsLoading);
  const error = useSocialFeedStore((s) => s.userPostsError);
  const fetchUserPosts = useSocialFeedStore((s) => s.fetchUserPosts);
  const loadMore = useSocialFeedStore((s) => s.loadMoreUserPosts);

  useEffect(() => {
    void fetchUserPosts(username, PAGE_SIZE);
  }, [fetchUserPosts, username]);

  const ready = key === username;
  const visible = ready ? posts : [];

  if (ready && !loading && !error && visible.length === 0) return emptyState;

  return (
    <div className="flex flex-col gap-3.5">
      <span className="text-sm font-semibold text-ui-text-heading">Posts</span>
      {visible.length > 0 && (
        <div className="flex flex-col divide-y divide-ui-border lg:divide-y-0 lg:gap-3.5">
          {visible.map((post) => (
            <FeedPostCard key={post.id} post={post} />
          ))}
        </div>
      )}
      {(!ready || loading) && visible.length === 0 && (
        <SkeletonList count={3} lines={3} />
      )}
      {error && (
        <FailureInline
          compact={visible.length > 0}
          bordered={visible.length === 0}
          error={error}
          onRetry={() =>
            void (visible.length === 0
              ? fetchUserPosts(username, PAGE_SIZE)
              : loadMore())
          }
        />
      )}
      {!error && visible.length > 0 && visible.length < total && (
        <Button
          size="xs"
          variant="outline"
          disabled={loading}
          onClick={() => void loadMore()}
          className="self-center"
        >
          Load more
        </Button>
      )}
    </div>
  );
}

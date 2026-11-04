import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import { useSocialFeedStore } from "../store/socialFeedStore";
import { FeedPostCard } from "./FeedPostCard";
import { Button } from "@/shared/components/Button";

const PAGE_SIZE = 10;

export function UserPostsList({ username }: { username: string }) {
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

  const visible = key === username ? posts : [];

  return (
    <div className="flex flex-col gap-3.5">
      <span className="text-sm font-semibold text-ui-text-heading">Posts</span>
      {visible.map((post) => (
        <FeedPostCard key={post.id} post={post} />
      ))}
      {loading && visible.length === 0 && (
        <SkeletonList count={3} lines={3} />
      )}
      {!loading && !error && visible.length === 0 && (
        <div className="py-6 text-center text-xs text-ui-text-muted">
          No posts yet.
        </div>
      )}
      {error && (
        <div className="py-3 flex flex-col items-center gap-2 text-xs text-ui-text-muted">
          <span>{error}</span>
          <Button
            size="xs"
            variant="outline"
            onClick={() =>
              void (visible.length === 0
                ? fetchUserPosts(username, PAGE_SIZE)
                : loadMore())
            }
          >
            Retry
          </Button>
        </div>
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

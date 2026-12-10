import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useState, useEffect } from "react";
import {
  useSocialFeedStore,
  type FeedFilterType,
} from "../store/socialFeedStore";
import { FeedPostCard } from "./FeedPostCard";
import { CreatePostModal } from "./CreatePostModal";
import { Button } from "@/shared/components/Button";
import { UnderlineTabs, type TabItem } from "@/shared/components/Tabs";
import { FaPlus, FaCompass } from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";

function UserFeed() {
  const posts = useSocialFeedStore((s) => s.posts);
  const filter = useSocialFeedStore((s) => s.filter);
  const setFilter = useSocialFeedStore((s) => s.setFilter);
  const fetchFeed = useSocialFeedStore((s) => s.fetchFeed);
  const ensureFeed = useSocialFeedStore((s) => s.ensureFeed);
  const loading = useSocialFeedStore((s) => s.loading);
  const error = useSocialFeedStore((s) => s.error);
  const total = useSocialFeedStore((s) => s.total);
  const loadMore = useSocialFeedStore((s) => s.loadMore);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    void ensureFeed();
  }, [ensureFeed]);

  const filterTabs: TabItem<FeedFilterType>[] = [
    { key: "all", label: "All" },
    { key: "interests", label: "Interests" },
    { key: "following", label: "Following" },
    { key: "my_logs", label: "My Logs" },
  ];

  return (
    <div className="w-full flex flex-col gap-2 lg:gap-4 pb-6">
      <UnderlineTabs<FeedFilterType>
        tabs={filterTabs}
        activeKey={filter}
        onChange={setFilter}
        bleed
      />

      {loading && posts.length === 0 ? (
        <SkeletonList count={3} lines={3} />
      ) : error && posts.length === 0 ? (
        <FailureInline bordered error={error} onRetry={() => void fetchFeed()} />
      ) : posts.length > 0 ? (
        <div className="w-full flex flex-col gap-4">
          <div className="w-full flex flex-col divide-y divide-ui-border lg:divide-y-0 lg:gap-4">
            {posts.map((post) => (
              <FeedPostCard key={post.id} post={post} />
            ))}
          </div>
          {error && (
            <FailureInline compact error={error} onRetry={() => void loadMore()} />
          )}
          {posts.length < total && !error && (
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
      ) : (
        <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-2xl text-ui-text-muted">
            <FaCompass />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-base text-ui-text-heading">
              {filter === "my_logs"
                ? "You haven't posted any updates yet"
                : filter === "interests"
                  ? "No posts in your interests yet"
                  : "No feed activity here yet"}
            </h3>
            <p className="text-sm text-ui-text-muted max-w-sm">
              {filter === "my_logs"
                ? "Share your first habit achievement, key learning, or daily progress update!"
                : "Be the first to share an achievement or follow creators to populate your feed."}
            </p>
          </div>
          <div className="pt-2">
            <Button
              size="md"
              icon={<FaPlus size={12} />}
              onClick={() => setIsCreateOpen(true)}
            >
              Share First Update
            </Button>
          </div>
        </div>
      )}

      <CreatePostModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </div>
  );
}

export default UserFeed;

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

function UserFeed() {
  const posts = useSocialFeedStore((s) => s.posts);
  const filter = useSocialFeedStore((s) => s.filter);
  const setFilter = useSocialFeedStore((s) => s.setFilter);
  const fetchFeed = useSocialFeedStore((s) => s.fetchFeed);
  const loading = useSocialFeedStore((s) => s.loading);
  const error = useSocialFeedStore((s) => s.error);
  const total = useSocialFeedStore((s) => s.total);
  const loadMore = useSocialFeedStore((s) => s.loadMore);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  const filterTabs: TabItem<FeedFilterType>[] = [
    { key: "all", label: "All" },
    { key: "interests", label: "Interests" },
    { key: "following", label: "Following" },
    { key: "my_logs", label: "My Logs" },
  ];

  return (
    <div className="w-full flex flex-col gap-4 pb-6">
      <UnderlineTabs<FeedFilterType>
        tabs={filterTabs}
        activeKey={filter}
        onChange={setFilter}
      />

      {loading && posts.length === 0 ? (
        <div className="w-full py-12 flex flex-col items-center justify-center text-xs text-ui-text-muted">
          Loading social feed...
        </div>
      ) : error && posts.length === 0 ? (
        <div className="w-full rounded-xl border border-dashed border-ui-border/70 bg-ui-surface/40 p-8 flex flex-col items-center gap-2 text-center">
          <span className="text-xs text-ui-text-muted">{error}</span>
          <Button size="xs" variant="outline" onClick={() => void fetchFeed()}>
            Retry
          </Button>
        </div>
      ) : posts.length > 0 ? (
        <div className="w-full flex flex-col gap-4">
          {posts.map((post) => (
            <FeedPostCard key={post.id} post={post} />
          ))}
          {posts.length < total && (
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

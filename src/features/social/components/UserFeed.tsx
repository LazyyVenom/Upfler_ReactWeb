import { useState } from "react";
import {
  useSocialFeedStore,
  type FeedFilterType,
} from "../store/socialFeedStore";
import { FeedPostCard } from "./FeedPostCard";
import { CreatePostModal } from "./CreatePostModal";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { DarkButton } from "@/shared/components/Button/Buttons";
import { UnderlineTabs, type TabItem } from "@/shared/components/Tabs";
import { FaPlus, FaCompass } from "react-icons/fa";

function UserFeed() {
  const posts = useSocialFeedStore((s) => s.posts);
  const filter = useSocialFeedStore((s) => s.filter);
  const setFilter = useSocialFeedStore((s) => s.setFilter);
  const myUsername = useUserDataStore((s) => s.username);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredPosts = posts.filter((post) => {
    if (filter === "my_logs") {
      return (
        myUsername &&
        post.user.username.toLowerCase() === myUsername.toLowerCase()
      );
    }
    if (filter === "following") {
      return post.publishingType === "FRIENDS" || post.publishingType === "PUBLIC";
    }
    if (filter === "interests") {
      return Boolean(
        post.metadata?.categoryTag || post.metadata?.habitCategory
      );
    }
    return true;
  });

  const filterTabs: TabItem<FeedFilterType>[] = [
    { key: "all", label: "All" },
    { key: "interests", label: "Interests" },
    { key: "following", label: "Following" },
    { key: "my_logs", label: "My Logs" },
  ];

  return (
    <div className="w-full flex flex-col gap-4 pb-6">
      {/* Reusable UnderlineTabs header */}
      <UnderlineTabs<FeedFilterType>
        tabs={filterTabs}
        activeKey={filter}
        onChange={setFilter}
      />

      {/* Post List */}
      {filteredPosts.length > 0 ? (
        <div className="w-full flex flex-col divide-y divide-ui-border">
          {filteredPosts.map((post) => (
            <FeedPostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-2xl text-ui-text-muted">
            <FaCompass />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-base text-ui-text-heading">
              {filter === "my_logs"
                ? "You haven't posted any logs yet"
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
            <DarkButton onClick={() => setIsCreateOpen(true)}>
              <FaPlus className="mr-2" /> Share First Update
            </DarkButton>
          </div>
        </div>
      )}

      <CreatePostModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        initialType="progress"
      />
    </div>
  );
}

export default UserFeed;

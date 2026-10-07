import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSocialFeedStore } from "../store/socialFeedStore";

const LIMIT = 3;

export function MoreFromUser({
  username,
  postId,
}: {
  username: string;
  postId: string;
}) {
  const posts = useSocialFeedStore((s) => s.userPosts);
  const key = useSocialFeedStore((s) => s.userPostsKey);
  const error = useSocialFeedStore((s) => s.userPostsError);
  const fetchUserPosts = useSocialFeedStore((s) => s.fetchUserPosts);

  useEffect(() => {
    void fetchUserPosts(username, LIMIT, postId);
  }, [fetchUserPosts, username, postId]);

  const visible = key === username && !error ? posts : [];
  if (visible.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-ui-text-heading">
        More from{" "}
        <Link
          to={`/u/${username}`}
          className="hover:text-ui-accent transition-colors"
        >
          @{username}
        </Link>
      </span>
      {visible.map((post) => (
        <Link
          key={post.id}
          to={`/p/${post.id}`}
          className="rounded-xl border border-ui-border bg-ui-surface-raised px-4 py-3 text-sm text-ui-text hover:bg-ui-hover transition-colors line-clamp-2"
        >
          {post.title || post.content}
        </Link>
      ))}
    </section>
  );
}

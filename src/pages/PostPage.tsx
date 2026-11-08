import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import { FeedPostCard } from "@/features/social/components/FeedPostCard";
import { MoreFromUser } from "@/features/social/components/MoreFromUser";
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";
import { Button } from "@/shared/components/Button";
import PublicPageLayout from "@/layout/PublicPageLayout/PublicPageLayout";
import { usePublicFallback } from "@/layout/PublicPageLayout/usePublicFallback";

function PostView({ postId }: { postId: string }) {
  const navigate = useNavigate();
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const post = useSocialFeedStore((s) => s.currentPost);
  const error = useSocialFeedStore((s) => s.currentPostError);
  const fetchPost = useSocialFeedStore((s) => s.fetchPost);
  const fallback = usePublicFallback();

  useEffect(() => {
    void fetchPost(postId);
  }, [fetchPost, postId, isLoggedIn]);

  const current = post?.id === postId ? post : null;

  return (
    <>
      <title>
        {current ? `${current.user.displayName} on UpFler` : "Post · UpFler"}
      </title>
      {current ? (
        <FeedPostCard
          post={current}
          isDetail
          onDeleted={() => navigate(fallback, { replace: true })}
        />
      ) : error ? (
        <div className="w-full rounded-2xl border border-dashed border-ui-border p-10 flex flex-col items-center gap-3 text-center">
          <span className="text-sm font-semibold text-ui-text-heading">
            This post is not available
          </span>
          <Button
            size="xs"
            variant="outline"
            onClick={() => navigate(fallback)}
          >
            {isLoggedIn ? "Go home" : "Go to UpFler"}
          </Button>
        </div>
      ) : (
        <SkeletonList count={1} lines={4} />
      )}
      {current && (
        <MoreFromUser username={current.user.username} postId={postId} />
      )}
    </>
  );
}

function PostPage() {
  const { post_id } = useParams<{ post_id: string }>();

  return (
    <PublicPageLayout heading="Post">
      {post_id && <PostView postId={post_id} />}
    </PublicPageLayout>
  );
}

export default PostPage;

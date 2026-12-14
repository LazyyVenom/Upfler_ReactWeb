import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import { FeedPostCard } from "@/features/social/components/FeedPostCard";
import { MoreFromUser } from "@/features/social/components/MoreFromUser";
import { CommentsSection } from "@/features/social/components/comments/CommentsSection";
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";
import { FailureView } from "@/shared/components/Failure";
import PublicPageLayout from "@/layout/PublicPageLayout/PublicPageLayout";
import { usePublicFallback } from "@/layout/PublicPageLayout/usePublicFallback";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { absoluteUrl, summarize } from "@/shared/seo/site";
import { isUuid } from "@/core/api/path";

function PostView({ postId }: { postId: string }) {
  const navigate = useNavigate();
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const post = useSocialFeedStore((s) => s.currentPost);
  const failure = useSocialFeedStore((s) => s.currentPostFailure);
  const fetchPost = useSocialFeedStore((s) => s.fetchPost);
  const fallback = usePublicFallback();

  useEffect(() => {
    void fetchPost(postId);
  }, [fetchPost, postId, isLoggedIn]);

  const current = post?.id === postId ? post : null;
  const author = current ? current.user.displayName || `@${current.user.username}` : "";
  const text = current ? summarize(current.content || current.title || "") : "";

  usePageMeta(
    current
      ? {
          title: `${current.title ? `${current.title} \u00b7 ` : ""}${author} on UpFler`,
          description: text || `A progress update from ${author} on UpFler.`,
          path: `/p/${current.id}`,
          type: "article",
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "SocialMediaPosting",
            headline: current.title || summarize(current.content, 100),
            articleBody: current.content,
            datePublished: current.createdAt,
            url: absoluteUrl(`/p/${current.id}`),
            author: {
              "@type": "Person",
              name: author,
              url: absoluteUrl(`/u/${current.user.username}`),
            },
          },
        }
      : null,
  );

  return (
    <>
      {current ? (
        <FeedPostCard
          post={current}
          isDetail
          onDeleted={() => navigate(fallback, { replace: true })}
        />
      ) : failure ? (
        <FailureView
          variant="bare"
          kind={failure}
          onRetry={() => void fetchPost(postId)}
        />
      ) : (
        <SkeletonList count={1} lines={4} />
      )}
      {current && <CommentsSection postId={postId} />}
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
      {isUuid(post_id) ? <PostView postId={post_id} /> : <FailureView variant="bare" kind="notFound" />}
    </PublicPageLayout>
  );
}

export default PostPage;

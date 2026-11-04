import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import upflerIconDark from "@/assets/icons/upfler-icon.svg";
import upflerIconLight from "@/assets/icons/upfler-icon-light.svg";
import { useThemeStore } from "@/shared/store/themeStore";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { FeedPostCard } from "@/features/social/components/FeedPostCard";
import { MoreFromUser } from "@/features/social/components/MoreFromUser";
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";
import { Button } from "@/shared/components/Button";
import { FaArrowLeft } from "react-icons/fa";

function hasHistory(): boolean {
  const state = window.history.state as { idx?: number } | null;
  return (state?.idx ?? 0) > 0;
}

function PostView({ postId }: { postId: string }) {
  const navigate = useNavigate();
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const post = useSocialFeedStore((s) => s.currentPost);
  const error = useSocialFeedStore((s) => s.currentPostError);
  const fetchPost = useSocialFeedStore((s) => s.fetchPost);

  useEffect(() => {
    void fetchPost(postId);
  }, [fetchPost, postId, isLoggedIn]);

  const current = post?.id === postId ? post : null;
  const fallback = isLoggedIn ? "/home" : "/";

  const goBack = () => {
    if (hasHistory()) navigate(-1);
    else navigate(fallback);
  };

  return (
    <>
      <title>
        {current ? `${current.user.displayName} on UpFler` : "Post · UpFler"}
      </title>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back"
          className="p-2 rounded-xl text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
        >
          <FaArrowLeft size={12} />
        </button>
        <h1 className="text-base font-bold text-ui-text-heading">Post</h1>
      </div>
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
  const location = useLocation();
  const theme = useThemeStore((s) => s.theme);
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const selfUsername = useUserDataStore((s) => s.username);
  const fetchUserData = useUserDataStore((s) => s.fetchUserData);

  useEffect(() => {
    if (isLoggedIn && !selfUsername) void fetchUserData();
  }, [isLoggedIn, selfUsername, fetchUserData]);

  return (
    <div className="bg-ui-base text-ui-text min-h-dvh w-full p-3 sm:p-4 lg:p-5 flex justify-center">
      <div className="w-full max-w-2xl flex flex-col gap-4">
        <header className="w-full flex items-center justify-between px-5 py-2.5 rounded-2xl border border-ui-border bg-ui-surface shadow-2xs">
          <Link
            to={isLoggedIn ? "/home" : "/"}
            className="flex items-center gap-2 group"
          >
            <img
              src={theme === "dark" ? upflerIconLight : upflerIconDark}
              alt="UpFler Logo"
              width={22}
              height={22}
              className="rounded-md"
            />
            <span className="font-extrabold tracking-wide text-sm text-ui-text-heading group-hover:text-ui-accent transition-colors">
              UpFler
            </span>
          </Link>
          {!isLoggedIn && (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                state={{ from: location }}
                className="text-xs font-medium px-3 py-1.5 text-ui-text-secondary hover:text-ui-text transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                state={{ from: location }}
                className="text-xs font-medium px-3.5 py-1.5 rounded-xl bg-ui-bold text-ui-text-inverse hover:opacity-90 transition-all active:scale-95"
              >
                Join
              </Link>
            </div>
          )}
        </header>
        <main className="w-full rounded-2xl border border-ui-border bg-ui-surface shadow-2xs p-4 sm:p-5 flex flex-col gap-4">
          {post_id && <PostView postId={post_id} />}
        </main>
      </div>
    </div>
  );
}

export default PostPage;

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/shared/components/Button";
import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import { useToastStore } from "@/shared/store/toastStore";
import { getApiError } from "@/core/api/errors";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useBlockStore } from "@/features/moderation/store/blockStore";
import { useSocialFeedStore } from "../../store/socialFeedStore";
import {
  COMMENTS_PAGE_SIZE,
  createComment,
  deleteComment,
  listComments,
} from "../../services/commentsApi";
import {
  COMMENT_ANCHOR_PREFIX,
  COMMENT_INPUT_ID,
  COMMENTS_ANCHOR,
  commentAnchor,
  type PostComment,
} from "../../types/comment";
import { CommentRow } from "./CommentRow";
import { CommentComposer } from "./CommentComposer";

function mergeComments(prev: PostComment[], next: PostComment[]): PostComment[] {
  const seen = new Set(prev.map((c) => c.id));
  return [...prev, ...next.filter((c) => !seen.has(c.id))];
}

export function CommentsSection({ postId }: { postId: string }) {
  const location = useLocation();
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const myUsername = useUserDataStore((s) => s.username);
  const blockVersion = useBlockStore((s) => s.version);
  const adjustCommentsCount = useSocialFeedStore((s) => s.adjustCommentsCount);
  const sectionRef = useRef<HTMLElement>(null);
  const requestId = useRef(0);
  const [items, setItems] = useState<PostComment[]>([]);
  const itemsRef = useRef<PostComment[]>([]);
  itemsRef.current = items;
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failure, setFailure] = useState<FailureKind | null>(null);

  const load = useCallback(
    async (nextPage: number) => {
      const id = ++requestId.current;
      if (nextPage === 1) setLoading(true);
      else setLoadingMore(true);
      setFailure(null);
      try {
        const res = await listComments(postId, nextPage);
        if (id !== requestId.current) return;
        const prev = itemsRef.current;
        const merged = nextPage === 1 ? res.items : mergeComments(prev, res.items);
        const exhausted = nextPage > 1 && merged.length === prev.length;
        setItems(merged);
        setTotal(exhausted ? merged.length : res.total);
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
    [postId],
  );

  useEffect(() => {
    void load(1);
  }, [load, isLoggedIn, blockVersion]);

  const composing = Boolean((location.state as { compose?: boolean } | null)?.compose);

  useEffect(() => {
    if (composing) document.getElementById(COMMENT_INPUT_ID)?.focus({ preventScroll: true });
  }, [composing, location.key]);

  useEffect(() => {
    if (loading || !location.hash) return;
    const anchor = decodeURIComponent(location.hash.slice(1));
    if (anchor === COMMENTS_ANCHOR) {
      sectionRef.current?.scrollIntoView({ block: "start" });
      if (composing) document.getElementById(COMMENT_INPUT_ID)?.scrollIntoView({ block: "nearest" });
      return;
    }
    const target = document.getElementById(anchor);
    if (target && sectionRef.current?.contains(target)) {
      target.scrollIntoView({ block: "center" });
    } else if (anchor.startsWith(COMMENT_ANCHOR_PREFIX)) {
      sectionRef.current?.scrollIntoView({ block: "start" });
    }
  }, [loading, composing, location.hash, location.key]);

  const handleCreate = async (content: string): Promise<boolean> => {
    try {
      const created = await createComment(postId, content);
      setItems((prev) => mergeComments(prev, [created]));
      setTotal((n) => n + 1);
      adjustCommentsCount(postId, 1);
      requestAnimationFrame(() =>
        document
          .getElementById(commentAnchor(created.id))
          ?.scrollIntoView({ block: "nearest" }),
      );
      return true;
    } catch (err) {
      useToastStore.getState().push({ text: getApiError(err, "Could not post comment") });
      return false;
    }
  };

  const handleDelete = async (comment: PostComment): Promise<boolean> => {
    try {
      await deleteComment(comment.id);
      setItems((prev) => prev.filter((c) => c.id !== comment.id));
      setTotal((n) => Math.max(0, n - 1));
      adjustCommentsCount(postId, -1);
      return true;
    } catch (err) {
      useToastStore.getState().push({ text: getApiError(err, "Could not delete comment") });
      return false;
    }
  };

  const me = myUsername?.toLowerCase();
  const hasMore = items.length < total;
  const nextPage = Math.floor(items.length / COMMENTS_PAGE_SIZE) + 1;

  return (
    <section
      ref={sectionRef}
      id={COMMENTS_ANCHOR}
      className="flex flex-col gap-1 scroll-mt-20 sm:scroll-mt-5"
    >
      <h2 className="flex items-center gap-2 text-sm font-semibold text-ui-text-heading">
        Comments
        {!loading && total > 0 && (
          <span className="text-xs font-medium text-ui-text-muted tabular-nums">
            {total}
          </span>
        )}
      </h2>

      {loading ? (
        <SkeletonList count={2} lines={2} className="py-2" />
      ) : items.length === 0 && failure ? (
        <FailureInline compact kind={failure} onRetry={() => void load(1)} />
      ) : items.length === 0 ? (
        <p className="py-3 text-sm lg:text-xs text-ui-text-muted">No comments yet</p>
      ) : (
        <ul className="flex flex-col divide-y divide-ui-border-subtle">
          {items.map((comment) => (
            <CommentRow
              key={comment.id}
              comment={comment}
              isLoggedIn={isLoggedIn && Boolean(me)}
              isOwn={Boolean(me) && comment.author.username.toLowerCase() === me}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      {!loading && items.length > 0 && failure && (
        <FailureInline compact kind={failure} onRetry={() => void load(nextPage)} />
      )}
      {!loading && hasMore && !failure && (
        <Button
          size="xs"
          variant="outline"
          isLoading={loadingMore}
          onClick={() => void load(nextPage)}
          className="self-center my-1"
        >
          Load more
        </Button>
      )}

      <CommentComposer isLoggedIn={isLoggedIn} onSubmit={handleCreate} />
    </section>
  );
}

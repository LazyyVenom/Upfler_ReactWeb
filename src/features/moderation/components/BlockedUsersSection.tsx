import { useCallback, useEffect, useRef, useState } from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { Button } from "@/shared/components/Button";
import { CardItem } from "@/shared/components/Card/CardItem";
import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
import { useToastStore } from "@/shared/store/toastStore";
import { getApiError } from "@/core/api/errors";
import { listBlocksApi } from "../services/moderationApi";
import { useBlockStore } from "../store/blockStore";
import type { BlockedUser } from "../types/moderation";

function BlockedUsersSection() {
  const unblock = useBlockStore((s) => s.unblock);
  const [items, setItems] = useState<BlockedUser[]>([]);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async (nextPage: number) => {
    const id = ++requestId.current;
    if (nextPage === 1) setLoading(true);
    else setLoadingMore(true);
    setFailure(null);
    try {
      const res = await listBlocksApi(nextPage);
      if (id !== requestId.current) return;
      setItems((prev) => {
        if (nextPage === 1) return res.items;
        const seen = new Set(prev.map((i) => i.username));
        return [...prev, ...res.items.filter((i) => !seen.has(i.username))];
      });
      setPage(res.page);
      setPages(res.pages);
      setTotal(res.total);
    } catch (err) {
      if (id !== requestId.current) return;
      setFailure(failureKindFromError(err));
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    void load(1);
  }, [load]);

  const handleUnblock = async (username: string) => {
    setPending(username);
    try {
      await unblock(username);
      setItems((prev) => prev.filter((i) => i.username !== username));
      setTotal((n) => Math.max(0, n - 1));
      useToastStore.getState().push({ text: `Unblocked @${username}` });
    } catch (err) {
      useToastStore.getState().push({ text: getApiError(err, "Could not unblock user") });
    } finally {
      setPending(null);
    }
  };

  return (
    <RightSideWrapper
      heading="Blocked users"
      count={!loading && total > 0 ? total : undefined}
      maxHeight="none"
    >
      {loading ? (
        <SkeletonList count={2} lines={1} />
      ) : items.length === 0 && failure ? (
        <FailureInline compact kind={failure} onRetry={() => void load(1)} />
      ) : items.length === 0 ? (
        <div className="py-4 text-center text-xs text-ui-text-muted">
          You haven't blocked anyone
        </div>
      ) : (
        <ul className="flex flex-col gap-1.5 w-full">
          {items.map((item) => (
            <CardItem
              key={item.username}
              as="li"
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <UserAvatar
                  src={item.avatar_url}
                  name={item.name}
                  username={item.username}
                  size={32}
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-ui-text-heading truncate">
                    {item.name || `@${item.username}`}
                  </span>
                  {item.name && (
                    <span className="text-[11px] text-ui-text-muted truncate">
                      @{item.username}
                    </span>
                  )}
                </div>
              </div>
              <Button
                size="xs"
                variant="outline"
                isLoading={pending === item.username}
                disabled={pending !== null}
                onClick={() => void handleUnblock(item.username)}
              >
                Unblock
              </Button>
            </CardItem>
          ))}
          {failure && (
            <li>
              <FailureInline compact kind={failure} onRetry={() => void load(page + 1)} />
            </li>
          )}
          {page < pages && !failure && (
            <Button
              size="xs"
              variant="outline"
              isLoading={loadingMore}
              onClick={() => void load(page + 1)}
              className="self-center"
            >
              Load more
            </Button>
          )}
        </ul>
      )}
    </RightSideWrapper>
  );
}

export default BlockedUsersSection;

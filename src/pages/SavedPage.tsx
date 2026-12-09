import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { Button } from "@/shared/components/Button";
import UnderlineTabs, {
  type TabItem,
} from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import {
  listBookmarks,
  removeBookmark,
  type BookmarkItem,
  type BookmarkTarget,
} from "@/features/social/services/bookmarksApi";
import { useTemplateBookmarksStore } from "@/features/social/store/templateBookmarksStore";
import { getApiError } from "@/core/api/errors";
import { useToastStore } from "@/shared/store/toastStore";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import { FaBookmark, FaLeaf, FaTrash } from "react-icons/fa";

type SavedTab = "all" | "posts" | "templates";

const TABS: TabItem<SavedTab>[] = [
  { key: "all", label: "All" },
  { key: "posts", label: "Posts" },
  { key: "templates", label: "Templates" },
];

const TAB_TYPE: Record<SavedTab, BookmarkTarget | undefined> = {
  all: undefined,
  posts: "POST",
  templates: "HABIT_TEMPLATE",
};

const PAGE_SIZE = 20;

function plainText(value: string): string {
  return value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[`*_>#~[\]()!-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function rowTitle(item: BookmarkItem): string {
  if (item.title) return item.title;
  if (item.content) return plainText(item.content);
  return "Untitled";
}

function SavedMainSection() {
  const [tab, setTab] = useState<SavedTab>("all");
  const [items, setItems] = useState<BookmarkItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async (nextTab: SavedTab, offset: number) => {
    const id = ++requestId.current;
    const append = offset > 0;
    if (!append) setLoading(true);
    else setLoadingMore(true);
    setFailure(null);
    try {
      const res = await listBookmarks({
        type: TAB_TYPE[nextTab],
        page: Math.floor(offset / PAGE_SIZE) + 1,
        size: PAGE_SIZE,
      });
      if (id !== requestId.current) return;
      setItems((prev) => {
        if (!append) return res.items;
        const seen = new Set(prev.map((i) => i.id));
        return [...prev, ...res.items.filter((i) => !seen.has(i.id))];
      });
      setHasMore(res.page < res.pages);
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
    setItems([]);
    setHasMore(false);
    load(tab, 0);
  }, [tab, load]);

  const handleRemove = async (item: BookmarkItem) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    try {
      await removeBookmark(item.target_type, item.target_id);
      if (item.target_type === "HABIT_TEMPLATE") {
        useTemplateBookmarksStore.getState().clear();
      }
    } catch (err) {
      setItems((prev) =>
        prev.some((i) => i.id === item.id) ? prev : [item, ...prev],
      );
      useToastStore
        .getState()
        .push({ text: getApiError(err, "Could not remove bookmark") });
    }
  };

  return (
    <div className="w-full flex flex-col gap-3.5">
      <PageHeader title="Saved" />

      <UnderlineTabs<SavedTab>
        tabs={TABS}
        activeKey={tab}
        onChange={setTab}
        size="sm"
        bleed
      />

      {loading ? (
        <SkeletonList count={3} lines={3} />
      ) : items.length === 0 && failure ? (
        <FailureInline bordered kind={failure} onRetry={() => load(tab, 0)} />
      ) : items.length === 0 ? (
        <div className="w-full rounded-xl border border-dashed border-ui-border/70 p-8 flex flex-col items-center gap-2 text-center">
          <FaBookmark className="text-ui-text-muted" />
          <span className="text-xs text-ui-text-muted">No saved items</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2 w-full">
          <div className="flex flex-col w-full divide-y divide-ui-border lg:divide-y-0 lg:gap-2">
            {items.map((item) => {
              const isPost = item.target_type === "POST";
              const link = isPost
                ? `/p/${item.target_id}`
                : `/habits/${item.target_id}`;
              return (
                <div
                  key={item.id}
                  className="w-full flex items-center gap-3 py-3 lg:p-3 lg:rounded-xl lg:border lg:border-ui-border/70 lg:bg-ui-surface/60 lg:hover:bg-ui-hover/60 lg:hover:border-ui-border-bold lg:shadow-2xs transition-all duration-200"
                >
                  {isPost && item.author ? (
                    <Link
                      to={`/u/${item.author.username}`}
                      className="shrink-0"
                    >
                      <UserAvatar
                        username={item.author.username}
                        name={item.author.name}
                        src={item.author.avatar_url}
                        size={28}
                      />
                    </Link>
                  ) : (
                    <span className="w-7 h-7 shrink-0 rounded-lg bg-ui-surface-overlay flex items-center justify-center text-ui-text-muted">
                      <FaLeaf size={12} />
                    </span>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col">
                    <Link
                      to={link}
                      className="text-[15px] lg:text-sm font-semibold text-ui-text truncate hover:text-ui-accent transition-colors"
                    >
                      {rowTitle(item)}
                    </Link>
                    {isPost && item.author ? (
                      <Link
                        to={`/u/${item.author.username}`}
                        className="self-start max-w-full min-h-4 lg:min-h-0 text-xs lg:text-[11px] text-ui-text-muted truncate hover:text-ui-text transition-colors"
                      >
                        {item.author.name}
                      </Link>
                    ) : (
                      <span className="min-h-4 lg:min-h-0 text-xs lg:text-[11px] text-ui-text-muted truncate">
                        {isPost ? item.author?.name : item.category_name}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    className="size-10 lg:size-auto lg:p-1.5 -mr-2 lg:mr-0 shrink-0 flex items-center justify-center rounded-full lg:rounded-md text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover transition-colors cursor-pointer"
                    title="Remove bookmark"
                  >
                    <FaTrash className="size-3.5 lg:size-[11px]" />
                  </button>
                </div>
              );
            })}
          </div>
          {failure && (
            <FailureInline
              compact
              kind={failure}
              onRetry={() => load(tab, items.length)}
            />
          )}
          {hasMore && !failure && (
            <Button
              size="xs"
              variant="outline"
              isLoading={loadingMore}
              onClick={() => load(tab, items.length)}
              className="self-center"
            >
              Load more
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function SavedPage() {
  return (
    <>
      <title>Saved &middot; UpFler</title>
      <DashboardBase main={<SavedMainSection />} />
    </>
  );
}

export default SavedPage;

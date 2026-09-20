import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { Button } from "@/shared/components/Button";
import SearchInput from "@/shared/components/Input/SearchInput";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { Badge } from "@/shared/components/Badge";
import { CardItem } from "@/shared/components/Card/CardItem";
import {
  FaBookmark,
  FaLeaf,
  FaLightbulb,
  FaCommentDots,
  FaTrash,
  FaFolder,
  FaExternalLinkAlt,
  FaTag,
  FaTimes,
} from "react-icons/fa";

type SavedCategory = "all" | "posts" | "templates" | "learnings";

interface SavedItem {
  id: string;
  type: "post" | "template" | "learning";
  title?: string;
  content: string;
  categoryTag?: string;
  author?: {
    name: string;
    username: string;
    avatarUrl?: string;
  };
  link?: string;
  savedDate: string;
  metadata?: string;
}

const INITIAL_SAVED_ITEMS: SavedItem[] = [
  {
    id: "save-1",
    type: "post",
    content:
      "Deep work session complete: Built the entire avatar studio and optimized SVG rendering pipeline to 60fps. The key is separating static canvas layers from dynamic color palettes.",
    categoryTag: "SystemDesign",
    author: {
      name: "Alex Chen",
      username: "alex_chen",
    },
    savedDate: "Saved 2d ago",
    metadata: "Attached Habit: 2h Deep Coding",
  },
  {
    id: "save-2",
    type: "template",
    title: "10,000 Steps Daily Routine",
    content:
      "Maintain cardiovascular endurance with a low-impact daily step goal split between morning and post-dinner walks.",
    categoryTag: "Health & Fitness",
    author: {
      name: "Sophia Huang",
      username: "sophia_h",
    },
    savedDate: "Saved 3d ago",
    link: "/habits",
    metadata: "10,000 steps / day &bull; Daily target",
  },
  {
    id: "save-3",
    type: "learning",
    title: "The Two-Minute Rule for Habit Activation",
    content:
      '"When you start a new habit, it should take less than two minutes to do. Optimize for showing up rather than perfection."',
    categoryTag: "Productivity",
    author: {
      name: "Marcus Vance",
      username: "dev_marcus",
    },
    savedDate: "Saved 4d ago",
    metadata: "Atomic Habits insight",
  },
  {
    id: "save-4",
    type: "template",
    title: "Morning Sun & 15m Mobility",
    content:
      "Get outdoor sunlight exposure within 30 minutes of waking and do a 15-minute full body joint mobility flow.",
    categoryTag: "Health & Fitness",
    author: {
      name: "Elena Rostova",
      username: "elena_code",
    },
    savedDate: "Saved 1w ago",
    link: "/habits",
    metadata: "15 mins / day &bull; Daily target",
  },
  {
    id: "save-5",
    type: "learning",
    title: "First-Principles Thinking in Architecture",
    content:
      '"Boil things down to their fundamental truths and reason up from there, rather than reasoning by analogy."',
    categoryTag: "SystemDesign",
    author: {
      name: "Anubhav Choubey",
      username: "anubhavchoubey",
    },
    savedDate: "Saved 1w ago",
    metadata: "Mental Models & Strategy",
  },
];

interface SavedMainSectionProps {
  items: SavedItem[];
  onRemoveItem: (id: string) => void;
  selectedCategory: SavedCategory;
  onSelectCategory: (category: SavedCategory) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
}

function SavedMainSection({
  items,
  onRemoveItem,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  selectedTag,
  onSelectTag,
}: SavedMainSectionProps) {
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Category filter
      if (selectedCategory === "posts" && item.type !== "post") return false;
      if (selectedCategory === "templates" && item.type !== "template") return false;
      if (selectedCategory === "learnings" && item.type !== "learning") return false;

      // Tag filter
      if (selectedTag && item.categoryTag !== selectedTag) return false;

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title?.toLowerCase().includes(q) ?? false;
        const matchContent = item.content.toLowerCase().includes(q);
        const matchAuthor = item.author?.name.toLowerCase().includes(q) ?? false;
        const matchTag = item.categoryTag?.toLowerCase().includes(q) ?? false;
        return matchTitle || matchContent || matchAuthor || matchTag;
      }

      return true;
    });
  }, [items, selectedCategory, selectedTag, searchQuery]);

  const categoryTabs: TabItem<SavedCategory>[] = useMemo(
    () => [
      { key: "all", label: "All Items", count: items.length },
      {
        key: "posts",
        label: "Posts",
        count: items.filter((i) => i.type === "post").length,
      },
      {
        key: "templates",
        label: "Habit Templates",
        count: items.filter((i) => i.type === "template").length,
      },
      {
        key: "learnings",
        label: "Learnings",
        count: items.filter((i) => i.type === "learning").length,
      },
    ],
    [items]
  );

  const getItemTypeBadge = (type: SavedItem["type"]) => {
    switch (type) {
      case "post":
        return (
          <Badge variant="default" pill size="xs" icon={<FaCommentDots size={9} />}>
            Post
          </Badge>
        );
      case "template":
        return (
          <Badge variant="default" pill size="xs" icon={<FaLeaf size={9} />}>
            Habit Template
          </Badge>
        );
      case "learning":
        return (
          <Badge variant="default" pill size="xs" icon={<FaLightbulb size={9} />}>
            Learning
          </Badge>
        );
    }
  };

  return (
    <div className="w-full flex flex-col gap-3.5">
      {/* Page Header */}
      <PageHeader
        title="Saved"
        badge={
          <Badge variant="default" pill size="sm">
            {items.length}
          </Badge>
        }
      />

      {/* Shared SearchInput */}
      <SearchInput
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search saved items by keyword, tag, or author..."
        className="mb-0"
      />

      {/* Categories Underline Tabs */}
      <UnderlineTabs<SavedCategory>
        tabs={categoryTabs}
        activeKey={selectedCategory}
        onChange={onSelectCategory}
        size="sm"
      />

      {/* Active Tag Filter Indicator */}
      {selectedTag && (
        <div className="flex items-center gap-2 text-xs text-ui-text-muted">
          <span>Filtered by collection:</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-ui-surface-overlay/85 border border-ui-border/80 text-ui-text text-xs font-medium">
            <FaFolder size={10} className="text-ui-text-muted" />
            <span>#{selectedTag}</span>
            <button
              type="button"
              onClick={() => onSelectTag(null)}
              className="p-0.5 text-ui-text-muted hover:text-ui-text cursor-pointer transition-colors"
              title="Clear tag filter"
            >
              <FaTimes size={9} />
            </button>
          </span>
        </div>
      )}

      {/* Saved Items List */}
      {filteredItems.length > 0 ? (
        <div className="flex flex-col gap-2 w-full">
          {filteredItems.map((item) => (
            <CardItem
              key={item.id}
              className="flex flex-col gap-2.5 p-3.5 sm:p-4 group"
            >
              {/* Top Row: Type Badge, Category Tag, Saved Date & Delete Action */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  {getItemTypeBadge(item.type)}
                  {item.categoryTag && (
                    <button
                      type="button"
                      onClick={() => onSelectTag(item.categoryTag || null)}
                      className="text-[11px] text-ui-text-muted hover:text-ui-accent flex items-center gap-1 font-medium cursor-pointer transition-colors"
                      title={`Filter by #${item.categoryTag}`}
                    >
                      <FaTag size={8} />
                      <span>#{item.categoryTag}</span>
                    </button>
                  )}
                  <span className="text-[10px] text-ui-text-muted">
                    &bull; {item.savedDate}
                  </span>
                </div>

                {/* Hover-revealed delete action */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveItem(item.id);
                  }}
                  className="p-1 rounded-md text-ui-text-muted hover:text-ui-danger hover:bg-ui-surface-overlay/80 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                  title="Remove bookmark"
                >
                  <FaTrash size={10} />
                </button>
              </div>

              {/* Title if Template or Learning */}
              {item.title && (
                <h3 className="text-xs sm:text-sm font-semibold text-ui-text line-clamp-1 group-hover:text-ui-accent transition-colors">
                  {item.title}
                </h3>
              )}

              {/* Content Body */}
              <p
                className={`text-xs text-ui-text-secondary leading-relaxed ${
                  item.type === "learning"
                    ? "italic pl-2.5 border-l-2 border-ui-accent/40"
                    : ""
                }`}
              >
                {item.content}
              </p>

              {/* Bottom Details & Author */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-ui-border/60">
                {item.author && (
                  <div className="flex items-center gap-2 min-w-0">
                    <UserAvatar
                      username={item.author.username}
                      name={item.author.name}
                      src={item.author.avatarUrl}
                      size={22}
                    />
                    <div className="flex items-center gap-1 text-xs min-w-0">
                      <span className="font-semibold text-ui-text truncate">
                        {item.author.name}
                      </span>
                      <span className="text-[11px] text-ui-text-muted truncate">
                        (@{item.author.username})
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 ml-auto sm:ml-0 shrink-0">
                  {item.metadata && (
                    <span
                      className="text-[11px] text-ui-text-muted font-medium"
                      dangerouslySetInnerHTML={{ __html: item.metadata }}
                    />
                  )}

                  {item.link && (
                    <Link
                      to={item.link}
                      className="text-xs font-semibold text-ui-accent hover:underline flex items-center gap-1 shrink-0"
                    >
                      <span>
                        {item.type === "template" ? "View Template" : "Open"}
                      </span>
                      <FaExternalLinkAlt size={8} />
                    </Link>
                  )}
                </div>
              </div>
            </CardItem>
          ))}
        </div>
      ) : (
        <div className="w-full rounded-xl border border-dashed border-ui-border/70 bg-ui-surface/40 p-8 flex flex-col items-center justify-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-ui-accent/10 border border-ui-accent/20 flex items-center justify-center text-sm text-ui-accent shadow-2xs">
            <FaBookmark />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold text-xs text-ui-text-heading">
              No saved items found
            </h3>
            <p className="text-[11px] text-ui-text-muted max-w-sm">
              {searchQuery || selectedTag
                ? "No bookmarks match your search or collection filter. Try clearing your filters."
                : "You haven't bookmarked any items yet. Bookmark habit templates, learnings, or community logs as you browse!"}
            </p>
          </div>
          {(searchQuery || selectedTag || selectedCategory !== "all") && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                onSearchChange("");
                onSelectTag(null);
                onSelectCategory("all");
              }}
              className="mt-1"
            >
              Reset Filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

interface SavedRightSectionProps {
  items: SavedItem[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
}

function SavedRightSection({
  items,
  selectedTag,
  onSelectTag,
}: SavedRightSectionProps) {
  const collectionTags = useMemo(() => {
    const counts: Record<string, number> = {};
    items.forEach((item) => {
      if (item.categoryTag) {
        counts[item.categoryTag] = (counts[item.categoryTag] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([tag, count]) => ({ tag, count }));
  }, [items]);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Collections Folder Widget */}
      <RightSideWrapper
        heading="Saved Collections"
        count={collectionTags.length}
        maxHeight="none"
      >
        <div className="flex flex-col gap-1.5 text-xs w-full">
          {collectionTags.map((item) => {
            const isSelected = selectedTag === item.tag;
            return (
              <CardItem
                key={item.tag}
                as="button"
                onClick={() => onSelectTag(isSelected ? null : item.tag)}
                variant={isSelected ? "highlighted" : "default"}
                className="flex items-center justify-between gap-2 w-full text-left cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FaFolder
                    size={11}
                    className={`shrink-0 transition-colors ${
                      isSelected
                        ? "text-ui-accent"
                        : "text-ui-text-muted group-hover:text-ui-accent"
                    }`}
                  />
                  <span
                    className={`text-xs truncate transition-colors ${
                      isSelected
                        ? "font-semibold text-ui-text"
                        : "font-medium text-ui-text-secondary group-hover:text-ui-text"
                    }`}
                  >
                    #{item.tag}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-ui-text-muted tabular-nums px-1.5 py-0.5 rounded-full bg-ui-surface-overlay/80 border border-ui-border/80 shrink-0">
                  {item.count}
                </span>
              </CardItem>
            );
          })}
        </div>
      </RightSideWrapper>

      {/* Quick Bookmark Tip */}
      <RightSideWrapper heading="Quick Tip" count="Guide" maxHeight="none">
        <CardItem className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-ui-surface-overlay/80 border border-ui-border/80 flex items-center justify-center text-ui-accent shrink-0 shadow-2xs mt-0.5">
            <FaBookmark size={11} />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-xs font-semibold text-ui-text">
              Personal Knowledge Vault
            </span>
            <p className="text-[11px] text-ui-text-muted leading-relaxed">
              Bookmark habit templates, learning insights, or community logs as
              you browse to build your library.
            </p>
          </div>
        </CardItem>
      </RightSideWrapper>
    </div>
  );
}

function SavedPage() {
  const [items, setItems] = useState<SavedItem[]>(INITIAL_SAVED_ITEMS);
  const [selectedCategory, setSelectedCategory] =
    useState<SavedCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <>
      <title>Saved Bookmarks &middot; UpFler</title>
      <DashboardBase
        main={
          <SavedMainSection
            items={items}
            onRemoveItem={removeItem}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
          />
        }
        right={
          <SavedRightSection
            items={items}
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
          />
        }
      />
    </>
  );
}

export default SavedPage;


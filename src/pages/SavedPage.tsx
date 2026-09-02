import React, { useState } from "react";
import { Link } from "react-router-dom";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import UserAvatar from "@/features/avatar/components/UserAvatar";
import { Button } from "@/shared/components/Button";
import SearchInput from "@/shared/components/Input/SearchInput";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import {
  FaBookmark,
  FaLeaf,
  FaLightbulb,
  FaCommentDots,
  FaTrash,
  FaFolder,
  FaExternalLinkAlt,
  FaTag,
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
    content: "Deep work session complete: Built the entire avatar studio and optimized SVG rendering pipeline to 60fps. The key is separating static canvas layers from dynamic color palettes.",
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
    content: "Maintain cardiovascular endurance with a low-impact daily step goal split between morning and post-dinner walks.",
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
    content: '"When you start a new habit, it should take less than two minutes to do. Optimize for showing up rather than perfection."',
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
    content: "Get outdoor sunlight exposure within 30 minutes of waking and do a 15-minute full body joint mobility flow.",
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
    content: '"Boil things down to their fundamental truths and reason up from there, rather than reasoning by analogy."',
    categoryTag: "SystemDesign",
    author: {
      name: "Anubhav Choubey",
      username: "anubhavchoubey",
    },
    savedDate: "Saved 1w ago",
    metadata: "Mental Models & Strategy",
  },
];

function SavedMainSection() {
  const [items, setItems] = useState<SavedItem[]>(INITIAL_SAVED_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<SavedCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const removeItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredItems = items.filter((item) => {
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

  const categoryTabs: TabItem<SavedCategory>[] = [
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
  ];

  const getItemTypeBadge = (type: SavedItem["type"]) => {
    switch (type) {
      case "post":
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/10 text-blue-500 flex items-center gap-1">
            <FaCommentDots size={9} /> Post
          </span>
        );
      case "template":
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-500 flex items-center gap-1">
            <FaLeaf size={9} /> Habit Template
          </span>
        );
      case "learning":
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-500 flex items-center gap-1">
            <FaLightbulb size={9} /> Learning
          </span>
        );
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Page Header */}
      <PageHeader
        title="Saved"
        badge={
          <span className="px-2 py-0.2 rounded-full text-xs font-bold bg-ui-surface border border-ui-border text-ui-text-muted">
            {items.length}
          </span>
        }
      />

      {/* Shared SearchInput */}
      <SearchInput
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search saved items by keyword, tag, or author..."
        className="mb-0"
      />

      {/* Shared UnderlineTabs */}
      <UnderlineTabs<SavedCategory>
        tabs={categoryTabs}
        activeKey={selectedCategory}
        onChange={setSelectedCategory}
        size="sm"
      />

      {/* Active Tag Filter indicator */}
      {selectedTag && (
        <div className="flex items-center gap-2 text-xs text-ui-text-muted">
          <span>Filtering by collection:</span>
          <span className="px-2 py-0.5 rounded-lg bg-ui-accent/15 text-ui-accent font-bold flex items-center gap-1">
            #{selectedTag}
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className="ml-1 hover:opacity-75 cursor-pointer"
            >
              &times;
            </button>
          </span>
        </div>
      )}

      {/* Saved Items List */}
      {filteredItems.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised hover:border-ui-border-bold transition-all flex flex-col gap-2.5 shadow-2xs group relative"
            >
              {/* Top Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {getItemTypeBadge(item.type)}
                  {item.categoryTag && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-ui-surface text-ui-text-muted border border-ui-border font-medium flex items-center gap-1">
                      <FaTag size={9} /> #{item.categoryTag}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-ui-text-faded">
                    {item.savedDate}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => removeItem(item.id, e)}
                    className="p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-surface rounded-lg transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
                    title="Remove from saved"
                  >
                    <FaTrash size={11} />
                  </button>
                </div>
              </div>

              {/* Title if any */}
              {item.title && (
                <h3 className="text-sm sm:text-base font-bold text-ui-text-heading">
                  {item.title}
                </h3>
              )}

              {/* Content Body */}
              <p
                className={`text-xs sm:text-sm text-ui-text-secondary leading-relaxed ${
                  item.type === "learning"
                    ? "italic pl-3 border-l-2 border-amber-500/50"
                    : ""
                }`}
              >
                {item.content}
              </p>

              {/* Bottom Details & Author */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-ui-border">
                {item.author && (
                  <div className="flex items-center gap-2">
                    <UserAvatar
                      username={item.author.username}
                      name={item.author.name}
                      src={item.author.avatarUrl}
                      size="xs"
                    />
                    <div className="flex items-center gap-1 text-xs">
                      <span className="font-semibold text-ui-text">
                        {item.author.name}
                      </span>
                      <span className="text-ui-text-muted">
                        (@{item.author.username})
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 ml-auto sm:ml-0">
                  {item.metadata && (
                    <span
                      className="text-xs text-ui-text-muted font-medium"
                      dangerouslySetInnerHTML={{ __html: item.metadata }}
                    />
                  )}

                  {item.link && (
                    <Link
                      to={item.link}
                      className="text-xs font-bold text-ui-accent hover:underline flex items-center gap-1 shrink-0"
                    >
                      <span>
                        {item.type === "template"
                          ? "View Template"
                          : "Open"}
                      </span>
                      <FaExternalLinkAlt size={9} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-xl text-ui-text-muted">
            <FaBookmark />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold text-sm text-ui-text-heading">
              No saved items found
            </h3>
            <p className="text-xs text-ui-text-muted max-w-sm">
              {searchQuery || selectedTag
                ? "No bookmarks match your search or filter tags. Try clearing your filters."
                : "You haven't bookmarked any items yet. Bookmark habit templates, learnings, or community logs as you browse!"}
            </p>
          </div>
          {(searchQuery || selectedTag || selectedCategory !== "all") && (
            <Button
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag(null);
                setSelectedCategory("all");
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function SavedRightSection() {
  const collectionTags = [
    { tag: "SystemDesign", count: 2 },
    { tag: "Health & Fitness", count: 2 },
    { tag: "Productivity", count: 1 },
  ];

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Collections Folder Widget */}
      <RightSideWrapper heading="Saved Collections" maxHeight="none">
        <div className="flex flex-col gap-2 text-xs w-full">
          {collectionTags.map((item) => (
            <div
              key={item.tag}
              className="p-2.5 rounded-xl border border-ui-border bg-ui-surface-raised hover:border-ui-border-bold flex items-center justify-between transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2">
                <FaFolder className="text-amber-500 text-sm" />
                <span className="font-semibold text-ui-text group-hover:text-ui-accent transition-colors">
                  #{item.tag}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-ui-surface border border-ui-border text-ui-text-muted">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </RightSideWrapper>

      {/* Quick Bookmark Tip */}
      <div className="p-4 rounded-2xl border border-ui-accent/30 bg-ui-accent/5 flex flex-col gap-1.5 shadow-2xs">
        <span className="text-xs font-bold text-ui-text flex items-center gap-1.5">
          <FaLightbulb className="text-ui-accent shrink-0" size={12} />
          Quick Tip
        </span>
        <p className="text-[11px] text-ui-text-secondary leading-relaxed">
          Bookmark any habit template or learning takeaway across the community to access it quickly from this library.
        </p>
      </div>
    </div>
  );
}

function SavedPage() {
  return (
    <>
      <title>Saved Bookmarks &middot; UpFler</title>
      <DashboardBase
        main={<SavedMainSection />}
        right={<SavedRightSection />}
      />
    </>
  );
}

export default SavedPage;

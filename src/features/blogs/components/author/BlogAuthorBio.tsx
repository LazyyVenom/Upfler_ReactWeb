import React from "react";
import { Link } from "react-router-dom";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
import type { BlogAuthor } from "../../types/blog";

interface BlogAuthorBioProps {
  author: BlogAuthor;
}

export const BlogAuthorBio: React.FC<BlogAuthorBioProps> = ({ author }) => {
  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-ui-border bg-ui-surface flex flex-col sm:flex-row items-start sm:items-center gap-4 my-8 transition-colors">
      <UserAvatar
        src={author.avatarUrl}
        name={author.name}
        size={56}
      />

      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ui-text-muted mb-0.5">
          Written by
        </div>

        <h3 className="text-base sm:text-lg font-bold text-ui-text">
          {author.name}
        </h3>
        <p className="text-xs text-ui-text-muted font-medium mb-2">
          {author.role}
        </p>
        <p className="text-xs sm:text-sm text-ui-text-secondary leading-relaxed">
          {author.bio}
        </p>
      </div>

      <Link
        to="/signup"
        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ui-surface-overlay border border-ui-border text-xs font-semibold text-ui-text hover:bg-ui-hover transition-all active:scale-95 cursor-pointer"
      >
        <span>Join on UpFler</span>
      </Link>
    </div>
  );
};

import React from "react";
import { Link } from "react-router-dom";
import { FiClock, FiCalendar, FiArrowRight } from "react-icons/fi";
import type { BlogPost } from "../../types/blog";

interface BlogCardProps {
  post: BlogPost;
}

export const BlogCard: React.FC<BlogCardProps> = ({ post }) => {
  return (
    <Link
      to={`/blogs/${post.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-ui-border bg-ui-surface p-5 sm:p-6 transition-all duration-200 hover:border-ui-border-bold hover:bg-ui-surface-raised relative text-left"
    >
      <div className="flex-1 flex flex-col">
        {/* Category & Read Time */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-ui-surface-overlay text-ui-text border border-ui-border-subtle">
            {post.category}
          </span>
          <div className="flex items-center gap-1.5 text-xs text-ui-text-muted">
            <FiClock size={12} />
            <span>{post.readingTimeMinutes} min read</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-ui-text group-hover:text-ui-text-secondary transition-colors line-clamp-2 mb-2">
          {post.title}
        </h3>

        {/* Excerpt */}
        <p className="text-xs sm:text-sm text-ui-text-secondary line-clamp-3 leading-relaxed mb-5 flex-1">
          {post.excerpt}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {post.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[11px] px-2 py-0.5 rounded-md bg-ui-surface-inset text-ui-text-muted border border-ui-border-subtle"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer / Author & Date */}
      <div className="pt-4 border-t border-ui-border-subtle flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={post.author.avatarUrl}
            alt={post.author.name}
            className="w-7 h-7 rounded-full object-cover border border-ui-border shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-ui-text truncate">
              {post.author.name}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-ui-text-muted">
              <FiCalendar size={10} />
              <span>
                {new Date(post.publishedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        <div
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-ui-border bg-ui-surface text-ui-text group-hover:bg-ui-bold group-hover:text-ui-text-inverse group-hover:border-ui-bold transition-colors shrink-0"
          aria-hidden="true"
        >
          <FiArrowRight size={14} />
        </div>
      </div>
    </Link>
  );
};

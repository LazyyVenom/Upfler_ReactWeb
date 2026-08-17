import React from "react";
import { Link } from "react-router-dom";
import { FiClock, FiCalendar, FiArrowRight } from "react-icons/fi";
import type { BlogPost } from "../../types/blog";

interface BlogFeaturedCardProps {
  post: BlogPost;
}

export const BlogFeaturedCard: React.FC<BlogFeaturedCardProps> = ({ post }) => {
  return (
    <div className="relative group overflow-hidden rounded-2xl border border-ui-border bg-ui-surface p-6 sm:p-8 transition-all duration-200 hover:border-ui-border-bold mb-10">
      <div className="relative z-10 flex flex-col justify-between h-full">
        <div>
          {/* Featured Pill & Category */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-ui-bold text-ui-text-inverse uppercase tracking-wider">
              Featured Story
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-ui-surface-overlay text-ui-text border border-ui-border-subtle">
              {post.category}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-ui-text-muted ml-auto">
              <FiClock size={13} />
              <span>{post.readingTimeMinutes} min read</span>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ui-text group-hover:text-ui-text-secondary transition-colors leading-tight mb-3">
            <Link to={`/blogs/${post.slug}`}>
              {post.title}
            </Link>
          </h2>

          {/* Subtitle / Excerpt */}
          <p className="text-sm sm:text-base text-ui-text-secondary leading-relaxed mb-6 max-w-3xl">
            {post.subtitle || post.excerpt}
          </p>

          {/* Tag pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2.5 py-1 rounded-lg bg-ui-surface-overlay text-ui-text-muted font-medium border border-ui-border-subtle"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Action Row */}
        <div className="pt-5 border-t border-ui-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={post.author.avatarUrl}
              alt={post.author.name}
              className="w-9 h-9 rounded-full object-cover border border-ui-border"
            />
            <div>
              <div className="text-sm font-bold text-ui-text">{post.author.name}</div>
              <div className="flex items-center gap-2 text-xs text-ui-text-muted">
                <span>{post.author.role}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FiCalendar size={11} />
                  {new Date(post.publishedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>

          <Link
            to={`/blogs/${post.slug}`}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-ui-bold text-ui-text-inverse font-semibold text-xs sm:text-sm hover:opacity-90 transition-all active:scale-95 cursor-pointer"
          >
            <span>Read Article</span>
            <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

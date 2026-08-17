import React from "react";
import type { BlogPost } from "../../types/blog";
import { BlogCard } from "./BlogCard";

interface BlogRelatedPostsProps {
  posts: BlogPost[];
}

export const BlogRelatedPosts: React.FC<BlogRelatedPostsProps> = ({ posts }) => {
  if (!posts || posts.length === 0) return null;

  return (
    <section className="mt-12 pt-10 border-t border-ui-border-subtle">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ui-text">
            Recommended Reads
          </h2>
          <p className="text-xs text-ui-text-muted mt-0.5">
            Articles to keep your momentum going
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {posts.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
};

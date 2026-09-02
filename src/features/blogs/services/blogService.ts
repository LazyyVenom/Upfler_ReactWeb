import { BLOG_POSTS } from "../data/blogPosts";
import type { BlogPost, BlogCategory } from "../types/blog";

export const BlogService = {
  getAllPosts(): BlogPost[] {
    return BLOG_POSTS;
  },

  getFeaturedPost(): BlogPost | undefined {
    return BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
  },

  getPostBySlug(slug: string): BlogPost | undefined {
    return BLOG_POSTS.find((p) => p.slug.toLowerCase() === slug.toLowerCase());
  },

  getPostsByCategory(category: BlogCategory | "All"): BlogPost[] {
    if (category === "All") return BLOG_POSTS;
    return BLOG_POSTS.filter((p) => p.category === category);
  },

  searchPosts(query: string, category: BlogCategory | "All" = "All"): BlogPost[] {
    const q = query.trim().toLowerCase();
    const posts = category === "All" ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === category);

    if (!q) return posts;

    return posts.filter((p) => {
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchExcerpt = p.excerpt.toLowerCase().includes(q);
      const matchTags = p.tags.some((t) => t.toLowerCase().includes(q));
      const matchSubtitle = p.subtitle.toLowerCase().includes(q);
      return matchTitle || matchExcerpt || matchTags || matchSubtitle;
    });
  },

  getRelatedPosts(currentSlug: string, limit: number = 3): BlogPost[] {
    const currentPost = this.getPostBySlug(currentSlug);
    if (!currentPost) return BLOG_POSTS.slice(0, limit);

    return BLOG_POSTS
      .filter((p) => p.slug !== currentSlug)
      .sort((a, b) => {
        const aCat = a.category === currentPost.category ? 2 : 0;
        const bCat = b.category === currentPost.category ? 2 : 0;
        const aTags = a.tags.filter((t) => currentPost.tags.includes(t)).length;
        const bTags = b.tags.filter((t) => currentPost.tags.includes(t)).length;
        return bCat + bTags - (aCat + aTags);
      })
      .slice(0, limit);
  },

  getAllCategories(): BlogCategory[] {
    return [
      "Our Story",
      "Habit Building",
      "Gamification",
      "Science & Psychology",
      "Mindset & Focus",
    ];
  },
};

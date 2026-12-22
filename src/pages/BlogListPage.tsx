import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import LandingNavBar from "@/layout/MarketingLayout/LandingNavBar";
import { BlogService } from "@/features/blogs/services/blogService";
import type { BlogCategory } from "@/features/blogs/types/blog";
import { BlogSeoHelmet } from "@/features/blogs/components/seo/BlogSeoHelmet";
import { BlogCard } from "@/features/blogs/components/card/BlogCard";
import { BlogFeaturedCard } from "@/features/blogs/components/card/BlogFeaturedCard";
import { BlogCategoryFilter } from "@/features/blogs/components/filter/BlogCategoryFilter";
import { BlogSearchBar } from "@/features/blogs/components/filter/BlogSearchBar";
import { BlogCtaBanner } from "@/features/blogs/components/banner/BlogCtaBanner";
import { pluralize } from "@/shared/utils/plural";

export function BlogListPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory | "All">("All");

  const categories = useMemo(() => BlogService.getAllCategories(), []);
  const featuredPost = useMemo(() => BlogService.getFeaturedPost(), []);

  const filteredPosts = useMemo(() => {
    return BlogService.searchPosts(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  const latestPosts = filteredPosts.filter((post) => post.id !== featuredPost?.id);
  const isFiltering = searchQuery.trim() !== "" || selectedCategory !== "All";

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-ui-base text-ui-text transition-colors duration-200">
      <BlogSeoHelmet />

      <LandingNavBar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <header className="text-center max-w-2xl mx-auto mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ui-text mb-3 leading-tight">
            Blog
          </h1>

          <p className="text-sm sm:text-base text-ui-text-secondary leading-relaxed">
            Guides on habits, streaks and focus.
          </p>
        </header>

        <div className="flex flex-col items-stretch gap-3 mb-8 pb-6 border-b border-ui-border-subtle">
          <div className="w-full md:max-w-sm">
            <BlogSearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <div className="w-full">
            <BlogCategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        </div>

        {isFiltering ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="text-xs sm:text-sm font-medium text-ui-text-secondary">
                Showing {filteredPosts.length}{" "}
                {pluralize(filteredPosts.length, "article")}
                {selectedCategory !== "All" && ` in "${selectedCategory}"`}
                {searchQuery && ` matching "${searchQuery}"`}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="text-xs font-medium text-ui-text underline hover:text-ui-text-muted cursor-pointer"
              >
                Reset filters
              </button>
            </div>

            {filteredPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPosts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-4 rounded-2xl border border-ui-border bg-ui-surface">
                <h3 className="text-base font-bold text-ui-text">
                  No articles found
                </h3>
              </div>
            )}
          </div>
        ) : (
          <div>
            {featuredPost && <BlogFeaturedCard post={featuredPost} />}

            <section>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ui-text mb-5">
                Latest Articles
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {latestPosts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          </div>
        )}

        <BlogCtaBanner />
      </main>

      <footer className="w-full py-5 text-center text-xs text-ui-text-muted border-t border-ui-border-subtle relative z-10 bg-ui-surface">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} UpFler.</span>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-ui-text transition-colors">
              Home
            </Link>
            <Link to="/blogs" className="text-ui-text hover:underline">
              Blogs
            </Link>
            <Link to="/login" className="hover:text-ui-text transition-colors">
              Log In
            </Link>
            <Link to="/signup" className="hover:text-ui-text transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default BlogListPage;

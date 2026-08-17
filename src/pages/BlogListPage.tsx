import { useState, useMemo, useEffect } from "react";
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
import { BlogNewsletterBanner } from "@/features/blogs/components/banner/BlogNewsletterBanner";

export function BlogListPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory | "All">("All");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categories = useMemo(() => BlogService.getAllCategories(), []);
  const featuredPost = useMemo(() => BlogService.getFeaturedPost(), []);

  const filteredPosts = useMemo(() => {
    return BlogService.searchPosts(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  const isFiltering = searchQuery.trim() !== "" || selectedCategory !== "All";

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-ui-base text-ui-text transition-colors duration-200">
      <BlogSeoHelmet
        title="UpFler Blog - Habit Tracking, Consistency & Productivity Systems"
        description="Master your habits, build consistency, and understand productivity systems with practical guides from UpFler."
        keywords={[
          "Habit Tracker Blog",
          "Atomic Habits Guide",
          "Habit Tracking",
          "Streak Psychology",
          "Dopamine Detox Guide",
          "UpFler Articles",
        ]}
      />

      {/* Top Floating Navigation */}
      <LandingNavBar />

      {/* Main Blog Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* Hero Header */}
        <header className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-ui-surface-overlay text-ui-text border border-ui-border-subtle mb-3">
            <span>UpFler Knowledge & Strategy</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ui-text mb-3 leading-tight">
            Habit Systems, Momentum & Focus
          </h1>

          <p className="text-sm sm:text-base text-ui-text-secondary leading-relaxed">
            Practical breakdowns, streak mechanics, and actionable frameworks to eliminate distractions and build consistency.
          </p>
        </header>

        {/* Search & Category Filter Controls */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 mb-8 pb-6 border-b border-ui-border-subtle">
          <div className="w-full md:w-72">
            <BlogSearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <div className="w-full md:flex-1 md:max-w-md">
            <BlogCategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        </div>

        {/* Dynamic Content View */}
        {isFiltering ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="text-xs sm:text-sm font-medium text-ui-text-secondary">
                Showing {filteredPosts.length}{" "}
                {filteredPosts.length === 1 ? "article" : "articles"}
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
                <h3 className="text-base font-bold text-ui-text mb-1">
                  No articles found
                </h3>
                <p className="text-xs text-ui-text-muted max-w-sm mx-auto mb-4">
                  We couldn't find any articles matching your search query. Try another keyword or explore other categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                  className="px-4 py-2 rounded-xl bg-ui-bold text-ui-text-inverse text-xs font-bold cursor-pointer"
                >
                  View All Articles
                </button>
              </div>
            )}
          </div>
        ) : (
          <div>
            {/* Featured Post Spotlight */}
            {featuredPost && <BlogFeaturedCard post={featuredPost} />}

            {/* Latest Articles Section */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ui-text">
                    Latest Articles
                  </h2>
                  <p className="text-xs text-ui-text-muted mt-0.5">
                    Blueprints on habit consistency and personal systems
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPosts.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Newsletter Subscription Bar */}
        <BlogNewsletterBanner />

        {/* Conversion CTA */}
        <BlogCtaBanner />
      </main>

      {/* Minimal Footer */}
      <footer className="w-full py-5 text-center text-xs text-ui-text-faded border-t border-ui-border-subtle relative z-10 bg-ui-surface">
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

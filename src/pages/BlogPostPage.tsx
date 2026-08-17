import { useMemo, useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import LandingNavBar from "@/layout/MarketingLayout/LandingNavBar";
import { BlogService } from "@/features/blogs/services/blogService";
import { BlogSeoHelmet } from "@/features/blogs/components/seo/BlogSeoHelmet";
import { BlogMarkdownRenderer } from "@/features/blogs/components/renderer/BlogMarkdownRenderer";
import { BlogReadingProgress } from "@/features/blogs/components/navigation/BlogReadingProgress";
import { BlogTableOfContents } from "@/features/blogs/components/navigation/BlogTableOfContents";
import { BlogShareBar } from "@/features/blogs/components/navigation/BlogShareBar";
import { BlogAuthorBio } from "@/features/blogs/components/author/BlogAuthorBio";
import { BlogCtaBanner } from "@/features/blogs/components/banner/BlogCtaBanner";
import { BlogRelatedPosts } from "@/features/blogs/components/card/BlogRelatedPosts";
import { FiClock, FiCalendar, FiChevronRight, FiArrowLeft } from "react-icons/fi";

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const post = useMemo(() => {
    if (!slug) return undefined;
    return BlogService.getPostBySlug(slug);
  }, [slug]);

  const relatedPosts = useMemo(() => {
    if (!slug) return [];
    return BlogService.getRelatedPosts(slug, 3);
  }, [slug]);

  if (!slug) {
    return <Navigate to="/blogs" replace />;
  }

  if (!post) {
    return (
      <div className="min-h-screen w-full flex flex-col justify-between bg-ui-base text-ui-text">
        <LandingNavBar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto pt-24">
          <h1 className="text-xl font-bold mb-2">Article Not Found</h1>
          <p className="text-xs sm:text-sm text-ui-text-muted mb-5">
            The article you are looking for does not exist or may have been moved.
          </p>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ui-bold text-ui-text-inverse text-xs sm:text-sm font-semibold hover:opacity-90 transition-all"
          >
            <FiArrowLeft />
            <span>Return to All Blogs</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-ui-base text-ui-text transition-colors duration-200">
      {/* Top Reading Progress Bar */}
      <BlogReadingProgress />

      {/* SEO Engine / JSON-LD / Meta Tags */}
      <BlogSeoHelmet post={post} />

      {/* Top Navigation */}
      <LandingNavBar />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-ui-text-muted mb-6 overflow-x-auto whitespace-nowrap py-1">
          <Link to="/" className="hover:text-ui-text transition-colors">
            Home
          </Link>
          <FiChevronRight size={11} className="text-ui-text-faded shrink-0" />
          <Link to="/blogs" className="hover:text-ui-text transition-colors">
            Blog
          </Link>
          <FiChevronRight size={11} className="text-ui-text-faded shrink-0" />
          <span className="text-ui-text font-medium">{post.category}</span>
          <FiChevronRight size={11} className="text-ui-text-faded shrink-0" />
          <span className="text-ui-text-muted truncate max-w-xs">{post.title}</span>
        </nav>

        {/* Article Header */}
        <header className="max-w-3xl mb-8">
          <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-ui-surface-overlay text-ui-text border border-ui-border-subtle uppercase tracking-wider">
              {post.category}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-ui-text-muted">
              <FiClock size={12} />
              <span>{post.readingTimeMinutes} min read</span>
            </div>
            <span className="text-xs text-ui-text-faded">•</span>
            <div className="flex items-center gap-1.5 text-xs text-ui-text-muted">
              <FiCalendar size={12} />
              <span>
                {new Date(post.publishedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ui-text mb-3 leading-tight">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-ui-text-secondary leading-relaxed font-normal mb-6">
            {post.subtitle}
          </p>

          {/* Author info pill */}
          <div className="flex items-center gap-3 pt-3.5 border-t border-ui-border-subtle">
            <img
              src={post.author.avatarUrl}
              alt={post.author.name}
              className="w-9 h-9 rounded-full object-cover border border-ui-border shrink-0"
            />
            <div>
              <div className="text-xs sm:text-sm font-bold text-ui-text">{post.author.name}</div>
              <div className="text-[11px] text-ui-text-muted">{post.author.role}</div>
            </div>
          </div>
        </header>

        {/* Main 2-Column Grid (Content + Sticky Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-ui-border-subtle items-start">
          {/* Main Article Content */}
          <article className="lg:col-span-8 min-w-0">
            <BlogMarkdownRenderer content={post.content} />

            {/* Social Share Bar */}
            <BlogShareBar title={post.title} />

            {/* Tags footer */}
            <div className="flex flex-wrap items-center gap-1.5 my-6">
              <span className="text-xs font-semibold text-ui-text-muted mr-1">Tags:</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-0.5 rounded-lg bg-ui-surface border border-ui-border text-ui-text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Author Bio Box */}
            <BlogAuthorBio author={post.author} />

            {/* In-Article Conversion Banner */}
            <BlogCtaBanner />
          </article>

          {/* Sticky Sidebar on Desktop */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24 self-start space-y-5">
            {/* Table of Contents */}
            <BlogTableOfContents items={post.tableOfContents} />

              {/* Sidebar Quick CTA Card */}
              <div className="p-4 rounded-2xl border border-ui-border bg-ui-surface text-center">
                <h4 className="text-xs sm:text-sm font-bold text-ui-text mb-1">
                  Ready to build consistent habits?
                </h4>
                <p className="text-xs text-ui-text-muted mb-3.5">
                  Join UpFler to track streaks, earn XP, and compete on leaderboards.
                </p>
                <Link
                  to="/signup"
                  className="w-full inline-flex items-center justify-center py-2 px-3 rounded-xl bg-ui-bold text-ui-text-inverse text-xs font-bold hover:opacity-90 transition-all active:scale-95 cursor-pointer"
                >
                  Get Started Free
                </Link>
              </div>
          </aside>
        </div>

        {/* Related Posts Section */}
        <BlogRelatedPosts posts={relatedPosts} />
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

export default BlogPostPage;

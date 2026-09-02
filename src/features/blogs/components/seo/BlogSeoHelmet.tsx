import React, { useEffect } from "react";
import type { BlogPost } from "../../types/blog";

interface BlogSeoHelmetProps {
  post?: BlogPost;
  title?: string;
  description?: string;
  keywords?: string[];
  type?: "website" | "article";
  slug?: string;
}

export const BlogSeoHelmet: React.FC<BlogSeoHelmetProps> = ({
  post,
  title,
  description,
  keywords,
  type = post ? "article" : "website",
  slug,
}) => {
  const pageTitle = post
    ? post.seo.metaTitle
    : title || "What is UpFler? Habits, Consistency & Productivity Guides | UpFler";

  const pageDescription = post
    ? post.seo.metaDescription
    : description ||
      "What is UpFler? Master habit building, gamified discipline, and daily consistency with science-backed articles and actionable frameworks from UpFler.";

  const pageKeywords = post
    ? post.seo.keywords.join(", ")
    : (
        keywords || [
          "What is UpFler",
          "UpFler",
          "UpFler Habit Tracker",
          "Habit Building",
          "Gamified Productivity",
          "UpFler Blog",
          "Atomic Habits",
          "Streaks",
          "Self Discipline",
        ]
      ).join(", ");

  const siteUrl = typeof window !== "undefined" ? window.location.origin : "https://upfler.com";
  const canonicalUrl = post
    ? `${siteUrl}/blogs/${post.slug}`
    : slug
    ? `${siteUrl}/blogs/${slug}`
    : `${siteUrl}/blogs`;

  useEffect(() => {
    // 1. Update Document Title
    document.title = pageTitle;

    // Helper to create or update meta tag
    const setMetaTag = (attrName: "name" | "property", attrValue: string, content: string) => {
      let element = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attrName, attrValue);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    // 2. Standard Meta
    setMetaTag("name", "description", pageDescription);
    setMetaTag("name", "keywords", pageKeywords);
    setMetaTag("name", "author", post?.author.name || "UpFler");

    // 3. Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);

    // 4. OpenGraph Tags
    setMetaTag("property", "og:title", pageTitle);
    setMetaTag("property", "og:description", pageDescription);
    setMetaTag("property", "og:type", type);
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("property", "og:site_name", "UpFler");

    // 5. Twitter Card Tags
    setMetaTag("name", "twitter:card", "summary_large_image");
    setMetaTag("name", "twitter:title", pageTitle);
    setMetaTag("name", "twitter:description", pageDescription);
    setMetaTag("name", "twitter:site", "@upfler");

    // 6. JSON-LD Structured Data Schema (for Google Rich Snippets & AI Answer Engines / AEO)
    const jsonLdId = "upfler-blog-jsonld";
    let scriptTag = document.getElementById(jsonLdId) as HTMLScriptElement;
    if (!scriptTag) {
      scriptTag = document.createElement("script");
      scriptTag.id = jsonLdId;
      scriptTag.type = "application/ld+json";
      document.head.appendChild(scriptTag);
    }

    if (post) {
      const blogPostingSchema = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.excerpt,
        "datePublished": post.publishedAt,
        "dateModified": post.updatedAt || post.publishedAt,
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        "author": {
          "@type": "Person",
          "name": post.author.name,
          "jobTitle": post.author.role,
        },
        "publisher": {
          "@type": "Organization",
          "name": "UpFler",
          "url": siteUrl,
          "logo": {
            "@type": "ImageObject",
            "url": `${siteUrl}/upfler-icon-light.svg`,
          },
        },
        "about": {
          "@type": "SoftwareApplication",
          "name": "UpFler",
          "applicationCategory": "ProductivityApplication",
          "operatingSystem": "Web",
          "description":
            "UpFler is a gamified habit tracking and progress sharing platform designed to eliminate doomscrolling and build consistent daily momentum.",
        },
        "keywords": post.tags.join(", "),
        "articleSection": post.category,
      };

      const breadcrumbsSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": siteUrl,
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Blog",
            "item": `${siteUrl}/blogs`,
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": post.title,
            "item": canonicalUrl,
          },
        ],
      };

      scriptTag.textContent = JSON.stringify([blogPostingSchema, breadcrumbsSchema]);
    } else {
      const collectionSchema = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": "UpFler Blog & Habit Resources",
        "description": pageDescription,
        "url": canonicalUrl,
        "about": {
          "@type": "SoftwareApplication",
          "name": "UpFler",
          "applicationCategory": "ProductivityApplication",
          "description":
            "UpFler is a gamified habit tracking and progress sharing platform designed to eliminate doomscrolling and build consistent daily momentum.",
        },
      };
      scriptTag.textContent = JSON.stringify(collectionSchema);
    }

    return () => {
      // Clean up JSON-LD on unmount if needed
      const tag = document.getElementById(jsonLdId);
      if (tag) tag.remove();
    };
  }, [pageTitle, pageDescription, pageKeywords, canonicalUrl, post, type, siteUrl]);

  return null;
};

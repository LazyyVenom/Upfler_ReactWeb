import type { BlogPost } from "../types/blog";
import {
  APP_SCHEMA,
  BLOGS_DESCRIPTION,
  LOGO_IMAGE,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "../../../shared/seo/site";

export function blogPostPath(post: BlogPost): string {
  return `/blogs/${post.slug}`;
}

export function blogPostJsonLd(post: BlogPost): object {
  const url = absoluteUrl(blogPostPath(post));
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedAt,
      dateModified: post.publishedAt,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: { "@type": "Person", name: post.author.name, jobTitle: post.author.role },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: LOGO_IMAGE },
      },
      about: APP_SCHEMA,
      keywords: post.tags.join(", "),
      articleSection: post.category,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blogs") },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
}

export function blogListJsonLd(posts: BlogPost[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "UpFler Blog & Habit Resources",
    description: BLOGS_DESCRIPTION,
    url: absoluteUrl("/blogs"),
    about: APP_SCHEMA,
    hasPart: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: absoluteUrl(blogPostPath(post)),
      datePublished: post.publishedAt,
    })),
  };
}

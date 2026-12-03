import type { BlogPost } from "../../types/blog";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { BLOGS_DESCRIPTION, BLOGS_TITLE } from "@/shared/seo/site";
import { BLOG_POSTS } from "../../data/blogPosts";
import {
  blogListJsonLd,
  blogPostJsonLd,
  blogPostPath,
} from "../../seo/blogSeo";

export function BlogSeoHelmet({ post }: { post?: BlogPost }) {
  usePageMeta(
    post
      ? {
          title: post.seo.metaTitle,
          description: post.seo.metaDescription,
          path: blogPostPath(post),
          type: "article",
          jsonLd: blogPostJsonLd(post),
        }
      : {
          title: BLOGS_TITLE,
          description: BLOGS_DESCRIPTION,
          path: "/blogs",
          jsonLd: blogListJsonLd(BLOG_POSTS),
        },
  );
  return null;
}

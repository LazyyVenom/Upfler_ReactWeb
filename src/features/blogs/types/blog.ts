export type BlogCategory =
  | "Our Story"
  | "Habit Building"
  | "Gamification"
  | "Science & Psychology"
  | "Mindset & Focus";

export interface BlogAuthor {
  name: string;
  role: string;
  avatarUrl: string;
  bio: string;
}

export interface BlogSeo {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
}

export interface TableOfContentItem {
  id: string;
  title: string;
  level: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  tags: string[];
  author: BlogAuthor;
  publishedAt: string;
  readingTimeMinutes: number;
  featured?: boolean;
  seo: BlogSeo;
  tableOfContents: TableOfContentItem[];
}

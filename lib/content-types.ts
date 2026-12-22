export type ArticleContributor = {
  name: string;
  profileUrl?: string;
};

export const DEFAULT_ARTICLE_AUTHOR = {
  name: "An Tâm Express",
  profileUrl: "/ve-an-tam-express",
};

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // Nội dung HTML để render
  coverImage?: string;
  date: string;
  createdAt: string;
  updatedAt?: string;
  category: string;
  categorySlug?: string;
  tags: string[];
  readTime: string;
  author?: ArticleContributor;
  reviewedBy?: ArticleContributor;
  isFeatured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface ServiceRoute {
  id: string;
  slug: string;
  country: string;
  destination?: string;
  category?: { name: string; slug: string };
  region: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  excerpt: string;
  basePrice: string;
  estimatedTime: string;
  coverImage?: string;
  features: string[];
  description: string; // Nội dung HTML chuẩn SEO
  allowedItems: string[];
  restrictedItems: string[];
  faqs: FAQ[];
}


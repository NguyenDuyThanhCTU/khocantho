import type { Metadata } from "next";
import { missingPageMetadata, pageMetadata, pageSummary } from "@/lib/page-metadata";
import { notFound } from "next/navigation";
import BlogListingPage from "@/components/blog/BlogListingPage";
import { getAllPosts, getPostCategory } from "@/lib/dashboard";

type Props = { params: { slug: string } };

async function getCategoryPosts(slug: string) {
  return (await getAllPosts()).filter((post) => post.categorySlug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [post] = await getCategoryPosts(params.slug);
  if (!post) return missingPageMetadata("Không tìm thấy chuyên mục");

  const category = await getPostCategory(params.slug);
  return pageMetadata({
    path: `/chuyen-muc/${encodeURIComponent(params.slug)}`,
    title: `${category?.name || post.category} | An Tâm Express`,
    description: pageSummary(category?.description) || `Xem các bài viết trong chuyên mục ${post.category} của An Tâm Express.`,
    image: category?.imageUrl,
  });
}

export default async function CategoryPage({ params }: Props) {
  const posts = await getCategoryPosts(params.slug);
  if (!posts.length) notFound();
  return <BlogListingPage title={posts[0].category} posts={posts} />;
}

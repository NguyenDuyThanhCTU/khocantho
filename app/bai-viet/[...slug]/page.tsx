import CmsImage from "@/components/ui/CmsImage";
import { Metadata } from "next";
import { missingPageMetadata, pageMetadata, pageSummary } from "@/lib/page-metadata";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllPosts, getPostBySlug, getSiteContact } from "@/lib/dashboard";
import { articleSchema, homeBreadcrumb } from "@/lib/structured-data";
import DetailStructuredData from "@/components/Layout/DetailStructuredData";
import BlogDetailHero from "@/components/blog/BlogDetailHero";
import BlogContent from "@/components/blog/BlogContent";

interface Props {
  params: { slug: string[] };
}

function requestedPostSlug(segments: string[]) {
  const slug = segments.at(-1);
  if (!slug) notFound();
  return slug;
}

// 1. GENERATE DYNAMIC METADATA (SEO)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug(requestedPostSlug(params.slug));
  if (!post) return missingPageMetadata("Không tìm thấy bài viết");

  return pageMetadata({
    path: `/bai-viet/${encodeURIComponent(post.slug)}`,
    title: post.seoTitle?.trim() || post.title,
    description: pageSummary(post.seoDescription, post.excerpt, post.content),
    image: post.coverImage,
    article: { modifiedTime: post.updatedAt, section: post.category },
  });
}

// 2. MAIN PAGE COMPONENT
export default async function BlogPostPage({ params }: Props) {
  const slug = requestedPostSlug(params.slug);
  const post = await getPostBySlug(slug);

  // Xử lý 404 nếu slug không tồn tại
  if (!post) {
    notFound();
  }

  const path = `/bai-viet/${encodeURIComponent(post.slug)}`;
  if (params.slug.length !== 1 || slug !== post.slug) permanentRedirect(path);

  const [posts, contact] = await Promise.all([getAllPosts(), getSiteContact()]);
  const category = post.categorySlug
    ? { name: post.category, path: `/chuyen-muc/${encodeURIComponent(post.categorySlug)}` }
    : { name: "Tin tức và cẩm nang gửi hàng", path: "/chuyen-muc" };
  const otherPosts = posts.filter((item) => item.slug !== post.slug);
  const relatedPosts = [
    ...otherPosts.filter((item) => item.category === post.category),
    ...otherPosts.filter((item) => item.category !== post.category),
  ].slice(0, 3);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1400px] px-4 pb-8 sm:px-6 sm:pb-10 lg:px-8">
        <DetailStructuredData
          breadcrumbs={[homeBreadcrumb, category, { name: post.title, path }]}
          entity={articleSchema(post, path, contact)}
          breadcrumbClassName="pb-1 pt-4 sm:pt-5"
        />
        <BlogDetailHero post={post} />
        <BlogContent post={post} />

        {relatedPosts.length > 0 && (
          <section className="mt-7 border-t border-slate-200 pt-5 sm:mt-8 sm:pt-6" aria-labelledby="related-posts-title">
            <h2 id="related-posts-title" className="mb-3 text-xl font-extrabold text-brand-blue sm:mb-4 sm:text-2xl">
              Có thể bạn quan tâm
            </h2>
            <div className="grid gap-3 md:grid-cols-3 lg:gap-4">
              {relatedPosts.map((post) => (
                <Link
                  key={post.id}
                  href={"/bai-viet/" + encodeURIComponent(post.slug)}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-brand-blue transition-colors hover:border-brand-orange hover:bg-white"
                >
                  {post.coverImage && (
                    <CmsImage src={post.coverImage} aria-hidden="true" width={80} height={56} sizes="(min-width: 1024px) 80px, (min-width: 768px) 64px, 80px" className="h-14 w-20 shrink-0 rounded-md object-cover md:w-16 lg:w-20" />
                  )}
                  <span className="min-w-0 flex-1 line-clamp-3 text-sm font-bold leading-snug">{post.title}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

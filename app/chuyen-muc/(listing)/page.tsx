import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { getAllPosts } from "@/lib/dashboard";
import BlogListingPage from "@/components/blog/BlogListingPage";

export const metadata = pageMetadata({
  path: "/chuyen-muc",
  title: "Tin tức và cẩm nang gửi hàng quốc tế | An Tâm Express",
  description: "Đọc hướng dẫn đóng gói, cách tính cước, kiến thức logistics và bản tin hoạt động của An Tâm Express.",
});

export default async function NewsPage() {
  const posts = await getAllPosts();
  const rankedPosts = [...posts].sort((first, second) =>
    Number(Boolean(second.isFeatured)) - Number(Boolean(first.isFeatured))
    || Date.parse(second.createdAt) - Date.parse(first.createdAt)
    || first.slug.localeCompare(second.slug),
  );
  const postsByCategory = new Map<string | undefined, typeof posts>();
  for (const post of rankedPosts) {
    const categoryPosts = postsByCategory.get(post.categorySlug);
    if (categoryPosts) {
      categoryPosts.push(post);
    } else {
      postsByCategory.set(post.categorySlug, [post]);
    }
  }
  const categories = [...postsByCategory]
    .flatMap(([slug, [firstPost]]) => slug ? [{ slug, name: firstPost.category }] : [])
    .sort((first, second) => first.name.localeCompare(second.name, "vi"));
  const featuredPosts = [...postsByCategory.values()].flatMap((categoryPosts) => categoryPosts.slice(0, 2));

  return (
    <BlogListingPage
      posts={featuredPosts}
      postsHeading="Bài viết tiêu biểu"
      categoryNavigation={categories.length > 0 && (
        <nav aria-label="Chuyên mục tin tức" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <ul className="flex flex-wrap gap-2.5">
            {categories.map(({ slug, name }) => (
              <li key={slug}>
                <Link
                  href={`/chuyen-muc/${encodeURIComponent(slug)}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-blue transition-colors hover:border-brand-orange hover:text-brand-orange"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      title={(
        <>
          Tin Tức{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-yellow-500">
            Logistics
          </span>
        </>
      )}
      description="Khám phá bản tin hoạt động, kiến thức logistics, cẩm nang gửi hàng và lịch vận chuyển của An Tâm Express."
    />
  );
}

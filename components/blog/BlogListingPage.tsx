import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";
import type { BlogPost } from "@/lib/content-types";
import BlogListContainer from "./BlogListContainer";

export default function BlogListingPage({
  title,
  description,
  posts,
  postsHeading,
  categoryNavigation,
}: {
  title: ReactNode;
  description?: string;
  posts: BlogPost[];
  postsHeading?: string;
  categoryNavigation?: ReactNode;
}) {
  const sortedPosts = [...posts].sort((first, second) =>
    Date.parse(second.createdAt) - Date.parse(first.createdAt) || first.slug.localeCompare(second.slug),
  );

  return (
    <div className="bg-slate-50">
      {/* --- HERO SECTION (Background Submerged Style) --- */}
      <section className="relative overflow-hidden bg-[#0A192F] py-9 sm:py-11 lg:py-12">
        {/* Lớp nền chìm hiện đại */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[url('/images/dots-pattern.svg')] opacity-[0.05] invert" />
          <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-brand-orange/10 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px]" />
          {/* World map outline chìm */}
          <div className="absolute inset-0 opacity-[0.02] bg-[url('/images/world-outline.svg')] bg-center bg-no-repeat scale-125" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-white/5 text-brand-orange font-bold text-xs uppercase tracking-wider mb-3 border border-white/10 backdrop-blur-sm">
            <BookOpen className="w-4 h-4" /> Kiến thức & Chia sẻ
          </div>
          <h1 className="mb-3 text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description && (
            <p className="mx-auto max-w-2xl text-sm font-medium leading-relaxed text-slate-300 sm:text-base">
              {description}
            </p>
          )}
        </div>
      </section>

      {categoryNavigation}
      {/* --- DANH SÁCH BÀI VIẾT (CONTAINER) --- */}
      <section className="pt-6 sm:pt-8" aria-label={postsHeading ? undefined : "Danh sách bài viết"} aria-labelledby={postsHeading ? "blog-posts-heading" : undefined}>
        {postsHeading && (
          <h2 id="blog-posts-heading" className="mx-auto mb-4 max-w-7xl px-4 text-2xl font-extrabold text-brand-blue sm:px-6 lg:px-8">
            {postsHeading}
          </h2>
        )}
        <BlogListContainer initialPosts={sortedPosts} />
      </section>
    </div>
  );
}

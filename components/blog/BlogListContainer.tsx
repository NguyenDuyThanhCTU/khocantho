"use client";

import CmsImage from "@/components/ui/CmsImage";
import { useRef, useState } from "react";
import {
  ArrowRight,
  Calendar,
  Clock,
} from "lucide-react";
import Link from "next/link";
import type { BlogPost } from "@/lib/content-types";

const postsPerPage = 9;
const pageButtonClass = "min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-brand-blue hover:border-brand-orange hover:text-brand-orange disabled:cursor-default disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:text-brand-blue";

export default function BlogListContainer({ initialPosts }: { initialPosts: BlogPost[] }) {
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLDivElement>(null);

  const pageCount = Math.ceil(initialPosts.length / postsPerPage);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const offset = (currentPage - 1) * postsPerPage;
  const visiblePosts = initialPosts.slice(offset, offset + postsPerPage);

  function goToPage(nextPage: number) {
    setPage(nextPage);
    resultsRef.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-12 relative z-10">
      <div ref={resultsRef} className="scroll-mt-24">
        {visiblePosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            {visiblePosts.map((post, index) => <BlogCard key={post.id} post={post} lazyImage={index >= 3} />)}
          </div>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-600">
            Chưa có bài viết.
          </p>
        )}
      </div>

      {pageCount > 1 && (
        <nav aria-label="Phân trang bài viết" className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-4">
          <button type="button" className={pageButtonClass} disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>
            Trang trước
          </button>
          <p aria-live="polite" className="text-sm font-semibold text-slate-700">Trang {currentPage} / {pageCount}</p>
          <button type="button" className={pageButtonClass} disabled={currentPage === pageCount} onClick={() => goToPage(currentPage + 1)}>
            Trang sau
          </button>
        </nav>
      )}
    </div>
  );
}

function BlogCard({ post, lazyImage }: { post: BlogPost; lazyImage: boolean }) {
  const headingId = "bai-viet-" + post.id;
  const category = (
    <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-brand-blue ring-1 ring-slate-200">
      {post.category}
    </span>
  );

  return (
    <div
      className="group overflow-hidden rounded-2xl motion-safe:animate-[fade-in_250ms_ease-out] border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md focus-within:ring-2 focus-within:ring-brand-blue"
    >
      <Link
        href={"/bai-viet/" + post.slug}
        aria-labelledby={headingId}
        className="flex h-full flex-col focus-visible:outline-none"
      >
        {post.coverImage && (
          <div className="relative aspect-video shrink-0 overflow-hidden bg-slate-100">
            <CmsImage
              src={post.coverImage}
              fill
              sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              loading={lazyImage ? "lazy" : "eager"}
              aria-hidden="true"
              className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
            />
            <div className="absolute left-3 top-3">{category}</div>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
          {!post.coverImage && <div>{category}</div>}
          <div className="flex items-start gap-2.5">
            <h2 id={headingId} className="min-w-0 flex-1 line-clamp-2 text-lg font-extrabold leading-snug text-brand-blue group-hover:text-brand-orange">
              {post.title}
            </h2>
            <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-brand-orange" />
          </div>
          {post.excerpt && <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>}

          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs font-medium text-slate-600">
            <time dateTime={post.createdAt} className="flex items-center gap-1.5">
              <Calendar aria-hidden="true" className="h-3.5 w-3.5 text-brand-orange" />
              {post.date}
            </time>
            {post.readTime && (
              <span className="flex items-center gap-1.5">
                <Clock aria-hidden="true" className="h-3.5 w-3.5 text-brand-orange" />
                {post.readTime}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}

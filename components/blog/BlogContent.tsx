import CmsImage from "@/components/ui/CmsImage";
import ContentToc, { buildContentToc } from "@/components/Layout/ContentToc";
import type { BlogPost } from "@/lib/content-types";

export default function BlogContent({ post }: { post: BlogPost }) {
  const { html, headings } = buildContentToc(post.content);
  const hasToc = headings.length >= 2;

  return (
    <section
      aria-label="Nội dung bài viết"
      className={hasToc ? "grid gap-6 pt-4 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_300px]" : "pt-4 sm:pt-6"}
    >
      <div className="min-w-0">
        {post.coverImage && (
          <div className="relative mb-4 aspect-video max-h-[360px] overflow-hidden rounded-xl bg-slate-100 sm:mb-5">
            <CmsImage
              src={post.coverImage}
              alt={post.title}
              fill
              priority
              sizes={hasToc ? "(min-width: 1400px) 1000px, (min-width: 1024px) 70vw, 100vw" : "(min-width: 1400px) 1340px, 100vw"}
              className="object-cover"
            />
          </div>
        )}

        <ContentToc headings={headings} mobile />
        <article
          className="service-article break-words [&_h2]:mb-3 [&_h2]:mt-7 [&_h2:first-child]:mt-0 [&_h3]:mt-5 [&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:font-semibold [&_p]:my-3"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {post.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200 pt-4" aria-label="Thẻ bài viết">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
      <ContentToc headings={headings} />
    </section>
  );
}

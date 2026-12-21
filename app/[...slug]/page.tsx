import type { Metadata } from "next";
import { missingPageMetadata, pageMetadata, pageSummary } from "@/lib/page-metadata";
import { notFound, permanentRedirect } from "next/navigation";
import { getPageBySlug, getPostBySlug } from "@/lib/dashboard";
import { isRetiredPage } from "@/lib/retired-pages";
import { homeBreadcrumb } from "@/lib/structured-data";
import DetailStructuredData from "@/components/Layout/DetailStructuredData";
import ContentToc, { buildContentToc } from "@/components/Layout/ContentToc";

type Props = { params: { slug: string[] } };

function contentPath(slug: string) {
  return `/${slug.split("/").map(encodeURIComponent).join("/")}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (isRetiredPage(contentPath(params.slug.join("/")))) return missingPageMetadata("Không tìm thấy trang");
  const page = await getPageBySlug(params.slug.join("/"));
  if (!page) return missingPageMetadata("Không tìm thấy trang");

  return pageMetadata({
    path: contentPath(page.slug),
    title: page.seoTitle?.trim() || page.title,
    description: pageSummary(page.seoDescription, undefined, page.content),
  });
}

export default async function ContentPage({ params }: Props) {
  if (isRetiredPage(contentPath(params.slug.join("/")))) notFound();
  const page = await getPageBySlug(params.slug.join("/"));
  if (page) {
    const { html, headings } = buildContentToc(page.content);
    const hasToc = headings.length >= 2;

    return (
      <div className="-mt-20 min-h-screen bg-slate-50 pt-20 text-slate-900">
        <DetailStructuredData breadcrumbs={[homeBreadcrumb, { name: page.title, path: contentPath(page.slug) }]} />
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-4 sm:px-8 sm:pb-20 sm:pt-6">
          <h1 className="mb-6 break-words text-3xl font-extrabold tracking-tight text-brand-blue sm:mb-8 sm:text-5xl">
            {page.title}
          </h1>
          <div className={hasToc ? "grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]" : "max-w-4xl"}>
            <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:p-10">
              <ContentToc headings={headings} mobile />
              <div
                className="service-article break-words [&_h4]:mb-3 [&_h4]:mt-6 [&_h4]:font-semibold [&_h4]:text-slate-900"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </article>
            <ContentToc headings={headings} />
          </div>
        </div>
      </div>
    );
  }
  if (params.slug.length === 1) {
    const post = await getPostBySlug(params.slug[0]);
    if (post) permanentRedirect(`/bai-viet/${encodeURIComponent(post.slug)}`);
  }
  notFound();
}

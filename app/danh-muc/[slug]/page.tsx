import CmsImage from "@/components/ui/CmsImage";
import type { Metadata } from "next";
import { missingPageMetadata, pageMetadata, pageSummary } from "@/lib/page-metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoutePricing, getServiceCategories } from "@/lib/dashboard";

type Props = { params: { slug: string } };

async function getCategory(slug: string) {
  return (await getServiceCategories()).find((category) => category.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory(params.slug);
  if (!category) return missingPageMetadata("Không tìm thấy danh mục");

  return pageMetadata({
    path: `/danh-muc/${encodeURIComponent(category.slug)}`,
    title: `Gửi hàng quốc tế – ${category.name} | An Tâm Express`,
    description: pageSummary(category.description) || `Xem các tuyến thuộc danh mục ${category.name}, thông tin dịch vụ và cách nhận báo giá gửi hàng quốc tế.`,
    image: category.imageUrl,
  });
}

export default async function ServiceCategoryPage({ params }: Props) {
  const category = await getCategory(params.slug);
  if (!category) notFound();
  const routes = await getRoutePricing(category.slug);
  return (
    <section className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 px-6 py-20 text-center text-white">
        <h1 className="text-4xl font-black md:text-5xl">Gửi hàng quốc tế – {category.name}</h1>
        {category.description && <p className="mx-auto mt-4 max-w-2xl text-slate-200">{category.description}</p>}
      </header>
      <div className="mx-auto max-w-6xl px-6 py-14">
        {routes.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {routes.map((route) => (
              <li key={route.slug} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <Link href={`/dich-vu/${route.slug}`} className="block h-full hover:text-brand-orange">
                  {route.image && (
                  <div className="relative aspect-[3/2]">
                    <CmsImage src={route.image} aria-hidden="true" fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </div>
                )}
                  <div className="p-6">
                    <h2 className="text-xl font-bold">Gửi hàng đi {route.country}</h2>
                    {route.description && <p className="mt-2 text-sm leading-relaxed text-slate-600">{route.description}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-center text-slate-600">Danh mục đang được cập nhật.</p>}
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link className="font-semibold text-brand-orange" href="/tra-cuu-gia">
            Tra cứu giá trực tuyến
          </Link>
          <Link className="font-semibold text-brand-navy" href="/bang-gia">
            Xem bảng giá
          </Link>
        </div>
      </div>
    </section>
  );
}

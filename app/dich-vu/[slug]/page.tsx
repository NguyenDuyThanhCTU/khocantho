import { Metadata } from "next";
import { missingPageMetadata, pageMetadata, pageSummary } from "@/lib/page-metadata";
import { notFound } from "next/navigation";
import { getServiceCategories, getServiceRoute, getSiteContact } from "@/lib/dashboard";
import { homeBreadcrumb, serviceSchema } from "@/lib/structured-data";
import DetailStructuredData from "@/components/Layout/DetailStructuredData";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceDetails from "@/components/service/ServiceDetails";
import { getUsShippingRates } from "@/lib/us-shipping-rates";

interface Props {
  params: { slug: string };
}

// TẠO METADATA ĐỘNG CHUẨN SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = await getServiceRoute(params.slug);
  if (!route) return missingPageMetadata("Không tìm thấy dịch vụ");

  return pageMetadata({
    path: `/dich-vu/${encodeURIComponent(route.slug)}`,
    title: route.seoTitle?.trim() || route.title,
    description: pageSummary(route.seoDescription, route.excerpt, route.description),
    image: route.coverImage,
  });
}

// GIAO DIỆN CHÍNH (LẮP RÁP CÁC COMPONENT)
export default async function ServiceDetailPage({ params }: Props) {
  const route = await getServiceRoute(params.slug);

  // Nếu nhập sai URL (VD: /dich-vu/nuoc-la), trả về trang 404
  if (!route) {
    notFound();
  }

  const [usRates, contact, categories] = await Promise.all([
    route.slug === "gui-hang-di-my" ? getUsShippingRates() : undefined,
    getSiteContact(),
    getServiceCategories(),
  ]);
  const path = `/dich-vu/${encodeURIComponent(route.slug)}`;
  const category = categories.find((category) => category.slug === route.category?.slug);
  const parent = category
    ? { name: category.name, path: `/danh-muc/${encodeURIComponent(category.slug)}` }
    : { name: "Bảng giá gửi hàng quốc tế", path: "/bang-gia" };

  return (
    <div className="bg-slate-50">
      <DetailStructuredData
        breadcrumbs={[homeBreadcrumb, parent, { name: route.title, path }]}
        entity={serviceSchema(route, path, contact)}
        breadcrumbClassName="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-2.5"
      />
      {/* Khối 1: Hero Banner (Client Component) */}
      <ServiceHero route={{
        coverImage: route.coverImage,
        title: route.title,
        excerpt: route.excerpt,
        features: route.features,
        estimatedTime: route.estimatedTime,
        basePrice: route.basePrice,
      }} />

      {/* Khối 2: Chi tiết nội dung, quy định và câu hỏi thường gặp */}
      <ServiceDetails route={route} usRates={usRates} phone={contact.phone} tel={contact.tel} />
    </div>
  );
}

// app/page.tsx

import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata, pageSummary } from "@/lib/page-metadata";
import { organizationSchema } from "@/lib/structured-data";
import CoreServices from "@/components/Home/CoreServices";
import GallerySection from "@/components/Home/GallerySection";
import HomeMotion from "@/components/Home/HomeMotion";
import HeroSection from "@/components/Home/HeroSection";
import NewsInsights from "@/components/Home/NewsInsights";
import PopularRoutes from "@/components/Home/PopularRoutes";
import PricingTable from "@/components/Home/PricingTable";
import ShippingCalculator from "@/components/Home/ShippingCalculator";
import Testimonials from "@/components/Home/Testimonials";
import WhyChooseUs from "@/components/Home/WhyChooseUs";
import WorkProcess from "@/components/Home/WorkProcess";
import CmsImage from "@/components/ui/CmsImage";

import { getFeaturedPosts, getGallery, getRoutePricing, getServiceCategories, getSiteContact, getSiteSeo, getStorePartners } from "@/lib/dashboard";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSeo();
  return pageMetadata({
    path: "/",
    title: seo.title?.trim() || "Gửi hàng quốc tế từ Cần Thơ | An Tâm Express",
    description: pageSummary(seo.description) || "Tìm tuyến gửi hàng quốc tế từ Cần Thơ, tra cứu cước và xem các kho nhận hàng của An Tâm Express.",
    image: seo.image,
    siteName: seo.siteName,
  });
}

export default async function Home() {
  const [posts, gallery, routes, partners, categories, seo, contact] = await Promise.all([
    getFeaturedPosts(), getGallery(), getRoutePricing(),
    getStorePartners(), getServiceCategories(), getSiteSeo(), getSiteContact(),
  ]);
  const organization = JSON.stringify({
    "@context": "https://schema.org",
    ...organizationSchema(contact),
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organization }} />
      <HeroSection description={seo.description} routes={routes} />
      <section aria-labelledby="home-intro-title" className="border-b border-slate-200 bg-white py-12 sm:py-16">
        <div className="container mx-auto px-5 md:px-8">
          <div className={seo.defaultShareImage ? "grid items-center gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-12" : undefined}>
            <div className="max-w-3xl">
              <h2 id="home-intro-title" className="mb-5 text-2xl font-extrabold text-brand-blue sm:text-3xl">
                Dịch vụ gửi hàng đi nước ngoài cho khách hàng miền Tây
              </h2>
              <div className="space-y-4 leading-relaxed text-slate-700">
                <p>
                  An Tâm Express giúp cá nhân, hộ kinh doanh và doanh nghiệp ở Cần Thơ và các tỉnh miền Tây gửi hàng đi nước ngoài. Từ quà biếu cho người thân đến hàng mẫu cho đối tác, bạn có thể tìm tuyến gửi đến Mỹ, Úc, Canada và các điểm đến khác trên website. Bạn có thể mang kiện đến kho nhận hàng hoặc hỏi về phương án lấy hàng tận nơi tại khu vực của mình.
                </p>
                <p>
                  Trước khi gửi, hãy chuẩn bị danh sách món hàng, trọng lượng, kích thước kiện và địa chỉ người nhận. Những thông tin này giúp đội ngũ tư vấn cách đóng gói, kiểm tra điều kiện tiếp nhận và xác định giấy tờ cần chuẩn bị. Với thực phẩm, mỹ phẩm hoặc hàng dễ vỡ, nên hỏi trước về quy định của tuyến và quốc gia đến để có phương án phù hợp.
                </p>
                <p>
                  Bạn có thể xem <Link href="/bang-gia" className="font-semibold text-brand-blue underline underline-offset-2">bảng giá theo tuyến</Link> và dùng công cụ <Link href="/tra-cuu-gia" className="font-semibold text-brand-blue underline underline-offset-2">tra cứu cước</Link> để ước tính chi phí. Cước thực tế phụ thuộc vào tuyến, loại hàng và trọng lượng tính cước. Khi đã có thông tin kiện hàng, bạn có thể <Link href="/lien-he#bao-gia" className="font-semibold text-brand-blue underline underline-offset-2">gửi yêu cầu báo giá</Link> để được xác nhận chi phí và điểm nhận hàng thuận tiện.
                </p>
              </div>
            </div>
            {seo.defaultShareImage && (
              <div className="relative mx-auto aspect-[4/3] w-full max-w-lg overflow-hidden rounded-2xl">
                <CmsImage
                  src={seo.defaultShareImage}
                  quality={65}
                  fill
                  sizes="(min-width: 1280px) 512px, (min-width: 1024px) 42vw, (min-width: 640px) 512px, calc(100vw - 40px)"
                  className="object-contain"
                />
              </div>
            )}
          </div>
        </div>
      </section>
      <HomeMotion>
        {routes.length > 0 && <PopularRoutes routes={routes} />}
        {routes.length > 0 && <PricingTable routes={routes} categories={categories} />}
        <ShippingCalculator />
        <CoreServices categories={categories} />
        <WhyChooseUs />
        <WorkProcess />
        <GallerySection gallery={gallery} preview />
        <Testimonials reviews={[]} quotes={[]} partners={partners} legacy />
        {posts.length > 0 && <NewsInsights posts={posts} />}
      </HomeMotion>
    </>
  );
}

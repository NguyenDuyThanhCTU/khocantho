// app/page.tsx

import type { Metadata } from "next";
import { pageMetadata, pageSummary } from "@/lib/page-metadata";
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

import { getFeaturedPosts, getGallery, getRoutePricing, getServiceCategories, getSiteSeo, getStorePartners } from "@/lib/dashboard";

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
  const [posts, gallery, routes, partners, categories, seo] = await Promise.all([
    getFeaturedPosts(), getGallery(), getRoutePricing(),
    getStorePartners(), getServiceCategories(), getSiteSeo(),
  ]);
  return (
    <HomeMotion>
      <HeroSection description={seo.description} routes={routes} />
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
  );
}

import { getRoutePricing, getServiceCategories } from "@/lib/dashboard";
import { pageMetadata } from "@/lib/page-metadata";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import PricingContainer from "@/components/Pricing/PricingContainer";

export const metadata = pageMetadata({
  path: "/bang-gia",
  title: "Bảng giá gửi hàng quốc tế từ Cần Thơ | An Tâm Express",
  description: "Xem bảng giá tham khảo theo tuyến gửi hàng quốc tế từ Cần Thơ và chuyển sang công cụ tra cứu để ước tính cước theo kiện.",
});

export default async function PricingPage() {
  const [routes, categories] = await Promise.all([
    getRoutePricing(), getServiceCategories(),
  ]);
  return (
    <main className="min-h-screen bg-slate-50">
      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-48 bg-[#0A192F] overflow-hidden">
        {/* Background Network Pattern */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[url('/images/dots-pattern.svg')] opacity-[0.05] invert" />
          <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-brand-orange/15 rounded-full blur-[150px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/5 text-brand-orange font-bold text-sm uppercase tracking-wider mb-6 border border-white/10 backdrop-blur-md">
            <ShieldCheck className="w-4 h-4" /> Ước tính cước vận chuyển
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mb-6">
            Tra cứu cước gửi hàng <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-yellow-500">
              quốc tế từ Cần Thơ
            </span>
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            Xem cước tham khảo theo từng tuyến. Để ước tính cước theo cân nặng và kích thước kiện hàng, chọn nút tra cứu bên dưới bảng giá.
          </p>
        </div>
      </section>

      {/* --- PRICING COMPONENT --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {routes.length > 0 && <PricingContainer routes={routes} categories={categories} />}
        <div className="mt-8 flex justify-center">
          <Link
            href="/tra-cuu-gia"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
          >
            Tra cứu giá trực tuyến
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

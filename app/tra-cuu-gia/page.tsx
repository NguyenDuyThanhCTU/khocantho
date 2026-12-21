import { pageMetadata } from "@/lib/page-metadata";
import ShippingRateCalculator from "@/components/Pricing/ShippingRateCalculator";

export const metadata = pageMetadata({
  path: "/tra-cuu-gia",
  title: "Tra cứu giá gửi hàng quốc tế trực tuyến | An Tâm Express",
  description: "Chọn tuyến gửi, nhập cân nặng hoặc kích thước kiện hàng để xem cước vận chuyển quốc tế ước tính từ Cần Thơ và Miền Tây.",
});

export default function ShippingRatePage() {
  return (
    <div className="-mt-20 bg-slate-50 pt-20 text-slate-900">
      <div className="mx-auto max-w-[1400px] px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-12">
        <header className="mb-5 max-w-3xl sm:mb-6">
          <h1 className="text-3xl font-black leading-tight tracking-tight text-brand-navy sm:text-4xl">
            Tra cứu giá gửi hàng quốc tế
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Chọn nơi gửi đến, nhập thông tin kiện hàng và xem ngay cước ước tính.
          </p>
        </header>
        <ShippingRateCalculator />
      </div>
    </div>
  );
}

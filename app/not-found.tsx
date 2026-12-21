import Link from "next/link";
import { ArrowRight, House, MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <section className="bg-slate-50 px-4 py-12 sm:px-6 sm:py-16" aria-labelledby="not-found-title">
      <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white text-center shadow-sm">
        <div className="bg-brand-navy px-5 py-7 text-white sm:py-9">
          <MapPin aria-hidden="true" className="mx-auto h-8 w-8 text-brand-orange" />
          <p className="mt-2 text-5xl font-black leading-none tracking-tight sm:text-6xl">404</p>
        </div>
        <div className="px-5 py-7 sm:px-10 sm:py-9">
          <h1 id="not-found-title" className="text-2xl font-extrabold leading-tight text-brand-navy sm:text-3xl">
            Không tìm thấy trang
          </h1>
          <p className="mx-auto mt-3 max-w-md text-slate-600">
            Đường dẫn có thể đã thay đổi. Bạn có thể về trang chủ hoặc tra cứu cước gửi hàng.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-2.5 font-bold text-white transition-colors hover:bg-slate-800">
              <House aria-hidden="true" className="h-4 w-4" /> Về trang chủ
            </Link>
            <Link href="/tra-cuu-gia" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 font-bold text-brand-navy transition-colors hover:bg-slate-50">
              Tra cứu giá <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight, MapPin, PlaneTakeoff, ShieldCheck } from "lucide-react";
import type { RoutePricing } from "@/lib/dashboard";

type Props = {
  description?: string;
  routes: RoutePricing;
};

const metrics = [
  { value: "10+", label: "Năm kinh nghiệm" },
  { value: "50k+", label: "Kiện hàng thành công" },
  { value: "100+", label: "Quốc gia kết nối" },
  { value: "99%", label: "Tỷ lệ thông quan" },
];

export default function HeroSection({ description, routes }: Props) {
  const featured = routes
    .filter((route) => route.isFeatured || route.categorySlug === "pho-bien-nhat")
    .slice(0, 3);

  return (
    <section aria-labelledby="home-hero-title" className="relative flex min-h-[82vh] items-center overflow-hidden bg-brand-navy py-16 text-white lg:min-h-[90vh] lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage: "repeating-linear-gradient(30deg, white 0 1px, transparent 1px 32px), repeating-linear-gradient(150deg, white 0 1px, transparent 1px 32px), repeating-linear-gradient(90deg, white 0 1px, transparent 1px 37px)",
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute -right-[5%] -top-[10%] h-[600px] w-[600px] rounded-full bg-brand-orange/30 blur-[150px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-[10%] -left-[10%] h-[500px] w-[500px] rounded-full bg-blue-500/20 blur-[150px]" />

      <div className="container relative z-10 mx-auto px-5 md:px-8">
        <div className={`grid items-center gap-10 lg:gap-16 ${featured.length ? "lg:grid-cols-2" : ""}`}>
          <div className="space-y-7 md:space-y-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-orange" />
              Đối tác logistics tin cậy tại Miền Tây
            </p>

            <h1 id="home-hero-title" className="text-[clamp(2.25rem,8.5vw,3.75rem)] font-extrabold leading-[1.04] lg:text-[clamp(2.25rem,3.8vw,4.5rem)]">
              <span className="block">Mang Miền Tây</span>
              <span className="block bg-gradient-to-r from-brand-orange to-yellow-400 bg-clip-text text-transparent">
                Vươn Tầm Thế Giới
              </span>
            </h1>

            {description && <p className="max-w-xl text-lg leading-relaxed text-slate-300 md:text-xl">{description}</p>}

            <div className="flex flex-wrap items-center gap-4 pt-2 md:pt-4">
              <Link href="/lien-he#bao-gia" className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-7 py-4 text-base font-bold text-white shadow-glow transition hover:bg-[#e66000] md:px-8 md:text-lg">
                Nhận Báo Giá Ngay <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </Link>
              <Link href="/bang-gia" className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-7 py-4 text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/20 md:px-8 md:text-lg">
                Xem Bảng Giá
              </Link>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4 md:pt-8">
              {metrics.map(({ label, value }) => (
                <div key={label} className="flex min-w-0 flex-col-reverse">
                  <dt className="mt-1 text-sm leading-snug text-slate-300">{label}</dt>
                  <dd className="text-3xl font-bold text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {featured.length > 0 && (
            <div className="relative flex items-center justify-center lg:min-h-[600px]">
              <div aria-hidden="true" className="pointer-events-none absolute hidden h-[400px] w-[400px] rounded-full border border-dashed border-white/15 lg:block motion-safe:animate-[spin_50s_linear_infinite]" />
              <aside aria-labelledby="hero-featured-routes" className="relative z-10 w-full max-w-md rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                <h2 id="hero-featured-routes" className="mb-6 flex items-center gap-3 text-xl font-bold text-white sm:text-2xl">
                  <PlaneTakeoff aria-hidden="true" className="h-6 w-6 shrink-0 text-brand-orange" />
                  Tuyến gửi nổi bật
                </h2>
                <ul className="space-y-3">
                  {featured.map(({ slug, title, time }) => (
                    <li key={slug}>
                      <Link href={`/dich-vu/${encodeURIComponent(slug)}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-white/10 bg-white/5 p-3 transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-orange">
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <MapPin aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-orange" />{title}
                        </span>
                        {time && <span className="text-sm text-slate-300">{time}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

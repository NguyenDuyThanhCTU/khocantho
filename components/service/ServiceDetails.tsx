import "@/app/CKGlobal.css";
import ContentToc, { buildContentToc } from "@/components/Layout/ContentToc";

import {
  CheckCircle2,
  XCircle,
  PackageCheck,
  PackageX,
} from "lucide-react";
import type { ServiceRoute } from "@/lib/content-types";
import { cn } from "@/lib/utils";
import type { UsShippingRates } from "@/lib/us-shipping-rates";
import ServiceFaq from "./ServiceFaq";
import QuickShippingCalculator from "./QuickShippingCalculator";

export default function ServiceDetails({ route, usRates, phone, tel }: { route: ServiceRoute; usRates?: UsShippingRates; phone: string; tel: string }) {
  const { html, headings } = buildContentToc(route.description);
  const hasToc = headings.length >= 2;

  return (
    <section className="bg-slate-50 py-5 sm:py-7" aria-label="Chi tiết dịch vụ">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 grid gap-5 lg:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,30%)]">
        {/* CỘT TRÁI: Nội dung chính & Quy định */}
        <div className="min-w-0 space-y-6 sm:space-y-8">
          {/* HTML Description (SEO Content) */}
          <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <ContentToc headings={headings} mobile />
            <div className="ck-content service-article break-words [&_h2]:mb-3 [&_h2]:mt-7 [&_h2:first-child]:mt-0 [&_h3]:mt-5 [&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:font-semibold [&_p]:my-3" dangerouslySetInnerHTML={{ __html: html }} />
          </article>

          {/* Hàng hóa Cho phép / Cấm */}
          {(route.allowedItems.length > 0 || route.restrictedItems.length > 0) && <div>
            <h2 className="mb-3 text-xl font-extrabold text-brand-navy sm:text-2xl">
              Danh mục hàng hóa gửi đi {route.country}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Cho phép */}
              {route.allowedItems.length > 0 && <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-100">
                    <PackageCheck className="h-4 w-4 text-emerald-600" />
                  </div>
                  <h4 className="text-base font-bold text-emerald-900">
                    Được phép gửi
                  </h4>
                </div>
                <ul className="space-y-2">
                  {route.allowedItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-emerald-800 text-sm font-medium"
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>}

              {/* Cấm / Hạn chế */}
              {route.restrictedItems.length > 0 && <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rose-100">
                    <PackageX className="h-4 w-4 text-rose-600" />
                  </div>
                  <h4 className="text-base font-bold text-rose-900">
                    Cấm / Hạn chế
                  </h4>
                </div>
                <ul className="space-y-2">
                  {route.restrictedItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-rose-800 text-sm font-medium"
                    >
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>}
            </div>
          </div>}
        </div>

        <aside
          aria-label="Thông tin hỗ trợ gửi hàng"
          className={cn("flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start", usRates && "max-lg:order-first")}
        >
          {(usRates || hasToc || route.faqs.length > 0) && (
            <div className={cn(
              "space-y-4 sm:space-y-5 lg:min-h-0 lg:overflow-y-auto lg:p-px",
              !usRates && !route.faqs.length && "hidden lg:block",
            )}>
              {usRates && <QuickShippingCalculator rates={usRates} />}
              {hasToc && (
                <div className="hidden lg:block">
                  <ContentToc headings={headings} sticky={false} scrollInside={false} />
                </div>
              )}
              {route.faqs.length > 0 && (
                <ServiceFaq faqs={route.faqs} />
              )}
            </div>
          )}
          {!usRates && (
            <div className="shrink-0 rounded-xl bg-brand-navy p-4 text-center">
              <h4 className="text-white font-bold mb-2">Vẫn còn thắc mắc?</h4>
              <p className="mb-3 text-sm text-slate-300">
                Gọi ngay cho chúng tôi để được giải đáp.
              </p>
              <a
                href={tel}
                className="inline-flex min-h-11 items-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-brand-navy transition-colors hover:bg-brand-orange hover:text-white"
              >
                Gọi Hotline {phone}
              </a>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

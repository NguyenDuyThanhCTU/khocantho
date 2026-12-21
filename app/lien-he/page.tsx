import ContactFormBlock from "@/components/Contact/ContactFormBlock";
import ContactHero from "@/components/Contact/ContactHero";
import { pageMetadata } from "@/lib/page-metadata";
import { getContactMap, getRoutePricing } from "@/lib/dashboard";

export const metadata = pageMetadata({
  path: "/lien-he",
  title: "Liên hệ kho Cần Thơ và nhận báo giá | An Tâm Express",
  description: "Tìm kênh liên hệ kho Cần Thơ và gửi thông tin điểm đến, cân nặng hoặc kích thước kiện để nhận tư vấn và báo giá.",
});

type QueryValue = string | string[] | undefined;

function queryText(value: QueryValue, maxLength: number) {
  const text = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  return text ? text.slice(0, maxLength) : undefined;
}

function queryNumber(value: QueryValue) {
  if (typeof value !== "string" || value.length > 50 || !/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(value)) return;
  if (Number.isFinite(Number(value))) return value;
}

export default async function ContactPage({ searchParams }: { searchParams: Record<string, QueryValue> }) {
  const [routes, map] = await Promise.all([getRoutePricing(), getContactMap()]);
  const requestedDestination = queryText(searchParams.destination, 120);
  const destination = routes.find((route) => route.slug === searchParams.route)?.country ?? requestedDestination;
  const shippingPackage = queryText(searchParams.package, 120);
  const weight = queryNumber(searchParams.weight);
  const sizes = typeof searchParams.dimensions === "string" ? searchParams.dimensions.split(" × ") : [];
  const dimensions = sizes.length === 3 && sizes.every((size) => queryNumber(size) && Number(size) > 0)
    ? sizes.join(" × ")
    : undefined;
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Các component con đã bọc sẵn Client-side logic */}
      <ContactHero />
      <ContactFormBlock
        key={JSON.stringify([destination, shippingPackage, weight, dimensions])}
        routes={routes}
        destination={destination}
        shippingPackage={shippingPackage}
        weight={weight}
        dimensions={dimensions}
      />
      {map && (
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8" aria-labelledby="contact-map-title">
          <h2 id="contact-map-title" className="mb-2 text-2xl font-extrabold text-brand-navy sm:text-3xl">
           Kho nhận hàng
          </h2>
          {map.address && <p className="mb-4 text-slate-600">{map.address}</p>}
          <iframe
            src={map.embedUrl}
            title={map.address ? "Bản đồ kho nhận hàng tại " + map.address : "Bản đồ kho nhận hàng"}
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="mt-2 block h-72 w-full rounded-2xl border border-slate-200 bg-slate-100 sm:h-96"
          />
        </section>
      )}
    </main>
  );
}

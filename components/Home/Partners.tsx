import CmsImage from "@/components/ui/CmsImage";
import type { StorePartner } from "@/lib/dashboard";

export default function Partners({ partners }: { partners: StorePartner[] }) {
  if (!partners.length) return null;

  return (
    <section className="mb-20" aria-labelledby="partners-heading">
      <h2 id="partners-heading" className="mb-10 text-center text-sm font-bold uppercase tracking-widest text-slate-500">
        Đối tác vận chuyển chiến lược toàn cầu
      </h2>
      <div className="marquee relative overflow-hidden">
        <div aria-hidden="true" className="marquee-mask pointer-events-none absolute inset-0 z-10" />
        <div className="marquee-track marquee-partners flex w-max">
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} aria-hidden={duplicate || undefined} className="marquee-group flex shrink-0 items-center gap-12 px-6 md:gap-20 md:px-10">
              {partners.map(({ name, websiteUrl, logoUrl }) => {
                const label = logoUrl
                  ? <CmsImage src={logoUrl} alt={name} width={156} height={52} sizes="(min-width: 768px) 160px, 128px" className="h-12 w-32 object-contain md:w-40" />
                  : <span className="text-xl font-black tracking-tight">{name}</span>;
                return (
                  <li key={name} className="shrink-0 opacity-50 grayscale transition hover:opacity-100 hover:grayscale-0 focus-within:opacity-100 focus-within:grayscale-0">
                    {websiteUrl && !duplicate ? (
                      <a className="block rounded focus-visible:outline-brand-blue" href={websiteUrl}>{label}</a>
                    ) : label}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

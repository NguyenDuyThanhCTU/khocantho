import { HeartHandshake, Quote, Star } from "lucide-react";
import type { StorePartner, Testimonial } from "@/lib/dashboard";
import Partners from "./Partners";
import LegacyReviews from "./LegacyReviews";

type Review = { id: string; testimonial: Testimonial } | { id: string; quote: string };

export default function Testimonials({ reviews, quotes, partners, legacy = false }: {
  reviews: Testimonial[];
  quotes: string[];
  partners: StorePartner[];
  legacy?: boolean;
}) {
  const entries: Review[] = [
    ...reviews.map((testimonial) => ({ id: testimonial.id, testimonial })),
    ...quotes.map((quote, index) => ({ quote, id: `quote-${index}` })),
  ];
  if (!legacy && !entries.length && !partners.length) return null;
  const middle = Math.ceil(entries.length / 2);

  return (
    <div className="relative overflow-hidden bg-slate-50 py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <Quote className="h-[800px] w-[800px] -rotate-12 text-slate-200/40" />
        <div className="absolute -left-24 -top-20 h-[500px] w-[500px] rounded-full bg-brand-orange/5 blur-[100px]" />
        <div className="absolute -bottom-24 -right-24 h-[600px] w-[600px] rounded-full bg-brand-blue/5 blur-[120px]" />
      </div>
      <div className="relative">
        <Partners partners={partners} />
        {legacy ? <LegacyReviews /> : entries.length > 0 && (
          <section id="phan-hoi-khach-hang" aria-labelledby="reviews-heading">
            <div className="mx-auto mb-12 max-w-3xl px-4 text-center">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold uppercase tracking-wider text-brand-orange shadow-sm">
                <HeartHandshake className="h-4 w-4" /> Niềm tin từ khách hàng
              </p>
              <h2 id="reviews-heading" className="text-4xl font-extrabold leading-tight text-brand-blue md:text-5xl">
                Phản hồi từ khách hàng
              </h2>
            </div>
            {entries.length < 4 ? (
              <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-6 px-5">
                {entries.map((entry) => <ReviewCard key={entry.id} entry={entry} />)}
              </div>
            ) : (
              <div className="marquee relative flex flex-col gap-6 overflow-hidden py-4">
                <div aria-hidden="true" className="marquee-mask pointer-events-none absolute inset-0 z-10" />
                {[entries.slice(0, middle), entries.slice(middle)].map((row, index) => (
                  <div key={row[0].id} className={`marquee-track flex w-max ${index ? "marquee-reverse" : ""}`}>
                    {[false, true].map((duplicate) => (
                      <div key={String(duplicate)} aria-hidden={duplicate || undefined} className="marquee-group flex shrink-0 items-stretch gap-6 px-3">
                        {row.map((entry) => <ReviewCard key={entry.id} entry={entry} />)}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function ReviewCard({ entry }: { entry: Review }) {
  const review = "testimonial" in entry ? entry.testimonial : undefined;
  const initials = review?.customerName.trim().split(/\s+/).slice(-2).map((part) => part[0]).join("").toUpperCase();
  return (
    <figure className="group relative flex w-[min(350px,calc(100vw-2.5rem))] flex-col rounded-[2rem] border border-white bg-white/80 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition hover:shadow-xl md:w-[450px]">
      {review && (
        <div className="mb-5 flex items-center gap-1" aria-label={`${review.rating} trên 5 sao`}>
          {Array.from({ length: review.rating }, (_, i) => <Star aria-hidden="true" key={i} className="h-5 w-5 fill-brand-yellow text-brand-yellow" />)}
        </div>
      )}
      <blockquote className="relative z-10 grow text-lg leading-relaxed text-slate-700">
        {"quote" in entry ? (
          <div dangerouslySetInnerHTML={{ __html: entry.quote }} />
        ) : <>“{entry.testimonial.content}”</>}
      </blockquote>
      {review?.customerName && (
        <figcaption className="mt-6 flex items-center gap-4 border-t border-slate-100 pt-5 font-bold text-slate-900">
          <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-blue-100 text-blue-700">{initials}</span>
          {review.customerName}
        </figcaption>
      )}
      <Quote aria-hidden="true" className="absolute bottom-6 right-6 h-12 w-12 rotate-180 text-slate-100 group-hover:text-brand-orange/10" />
    </figure>
  );
}

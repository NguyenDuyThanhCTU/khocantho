"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock3, MapPin, Phone } from "lucide-react";
import { useSiteContact } from "@/components/Layout/SiteContactProvider";
import { cn } from "@/lib/utils";
import type { StoreBranch } from "@/lib/dashboard";

const services = [
  "Hỗ trợ đóng gói, hút chân không, cấp đông và đóng thùng",
  "Lấy hàng tận nơi và giao hàng tận nhà miễn phí",
];

export default function LocationSection({ branches }: { branches: StoreBranch[] }) {
  const { tel } = useSiteContact();
  if (!branches.length) return null;

  return (
    <section id="locations" className="scroll-mt-20 bg-white py-24" aria-labelledby="locations-title">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h2 id="locations-title" className="mb-4 text-3xl font-bold text-slate-900 md:text-5xl">
            Hệ thống kho nhận hàng
          </h2>
          <p className="text-lg text-slate-600">
            Mang hàng đến kho gần bạn hoặc liên hệ để hẹn lấy hàng tận nơi.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch, index) => {
            const highlight = index === 0;
            return (
              <motion.article
                key={branch.id}
                id={branch.id}
                initial={{ y: 12 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.08, 0.32) }}
                className={cn(
                  "flex scroll-mt-28 flex-col rounded-2xl border p-6 transition-shadow hover:shadow-lg",
                  highlight
                    ? "border-brand-blue bg-brand-navy text-white shadow-xl"
                    : "border-slate-200 bg-white text-slate-900",
                )}
              >
                <h3 className={cn("mb-4 text-xl font-bold", highlight ? "text-white" : "text-brand-blue")}>
                  {branch.name}
                </h3>
                <div className={cn("mb-6 grow space-y-4 text-sm", highlight ? "text-slate-200" : "text-slate-600")}>
                  <address className="flex items-start gap-3 not-italic">
                    <MapPin aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
                    {branch.address}
                  </address>
                  <p className="flex items-center gap-3 font-semibold">
                    <Clock3 aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-orange" />
                    7:00 - 18:00 (T2 - CN)
                  </p>
                  <ul className="space-y-2 border-t border-current/10 pt-4">
                    {services.map((service) => (
                      <li key={service} className="flex items-start gap-3">
                        <CheckCircle2 aria-hidden="true" className={cn("mt-0.5 h-5 w-5 shrink-0", highlight ? "text-emerald-300" : "text-emerald-600")} />
                        {service}
                      </li>
                    ))}
                  </ul>
                </div>
                {tel && (
                  <a href={tel} className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold transition-colors",
                    highlight ? "bg-white/10 text-white hover:bg-white/20" : "bg-slate-50 text-brand-blue hover:bg-blue-50",
                  )}>
                    <Phone aria-hidden="true" className="h-4 w-4" /> Liên hệ gửi hàng
                  </a>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

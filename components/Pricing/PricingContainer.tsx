"use client";

import type { RoutePricing } from "@/lib/dashboard";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plane, CheckCircle2, ArrowRight, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function PricingContainer({ routes, categories }: { routes: RoutePricing; categories: { slug: string; name: string }[] }) {
  const regions = categories.filter((category) => routes.some((route) => route.categorySlug === category.slug));
  const [selectedRegion, setActiveRegion] = useState<string>();
  const activeRegion = regions.some((region) => region.slug === selectedRegion) ? selectedRegion : regions[0]?.slug;

  return (
    <div className="relative z-20 -mt-20">
      {/* Tabs Navigation */}
      <div className="flex justify-center mb-12">
        <div className="inline-flex p-1.5 bg-[#0D2342]/90 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
          {regions.map((region) => {
            const isActive = activeRegion === region.slug;
            return (
              <button
                key={region.slug}
                onClick={() => setActiveRegion(region.slug)}
                className={cn(
                  "relative px-6 md:px-10 py-3 rounded-xl text-sm md:text-base font-bold transition-all duration-300",
                  isActive ? "text-white" : "text-slate-400 hover:text-white",
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="pricingPageTab"
                    className="absolute inset-0 bg-brand-orange rounded-xl shadow-[0_0_20px_rgba(249,115,22,0.4)] z-0"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{region.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pricing Grid */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRegion}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {routes.filter((item) => item.categorySlug === activeRegion).map((item, index) => (
              <motion.div
                key={item.slug}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="group bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:border-brand-orange/30 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col"
              >
                {/* Card Header (Dark Mode Theme) */}
                <div className="bg-[#0A192F] p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/10 rounded-bl-full pointer-events-none" />

                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <h4 className="text-2xl font-black text-white">
                      {item.country}
                    </h4>
                    {item.time && <div className="inline-flex items-center gap-1.5 text-xs text-brand-orange font-bold bg-brand-orange/10 px-3 py-1.5 rounded-full border border-brand-orange/20">
                      <Plane className="w-3.5 h-3.5" /> {item.time}
                    </div>}
                  </div>

                  <div className="relative z-10 flex items-end gap-2 mt-4">
                    <span className="text-4xl font-black text-brand-orange">
                      {item.priceNumber ? [item.priceNumber, item.priceUnit].filter(Boolean).join(" ") : "Liên hệ"}
                    </span>
                  </div>
                </div>

                {/* Card Body (Light Mode) */}
                <div className="p-8 flex-1 flex flex-col">
                  <ul className="space-y-4 mb-8 flex-1">
                    {item.features.map((feature: string, idx: number) => (
                      <li
                        key={idx}
                        className="flex items-center gap-3 text-slate-600 font-medium"
                      >
                        <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/lien-he"
                    className="w-full py-4 rounded-xl bg-slate-50 border border-slate-200 text-brand-blue font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:bg-brand-orange hover:text-white hover:border-brand-orange"
                  >
                    Nhận tư vấn ngay <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Disclaimer Text */}
      <div className="mt-12 text-center text-slate-500 text-sm flex items-center justify-center gap-2">
        <Info className="w-4 h-4 text-brand-orange" />
        Bảng giá áp dụng cho hàng thông thường (quần áo, đồ khô). Hàng khó, mỹ
        phẩm, thực phẩm lỏng vui lòng liên hệ trực tiếp.
      </div>
    </div>
  );
}

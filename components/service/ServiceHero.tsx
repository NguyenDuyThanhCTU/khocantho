"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  DollarSign,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import type { ServiceRoute } from "@/lib/content-types";
import QuotePopup from "../ui/QuotePopup";
import { useState } from "react";

export default function ServiceHero({ route }: { route: ServiceRoute }) {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  return (
    <>
      <section className="relative overflow-hidden bg-[#0A192F] py-6 sm:py-8 lg:py-9">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          {route.coverImage && <img src={route.coverImage} alt="" className="h-full w-full object-cover opacity-20" />}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F] via-[#0A192F]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A192F] via-[#0A192F]/50 to-transparent" />
        </div>

        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-3"
          >
            <Link
              href="/bang-gia"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-300 transition-colors hover:text-brand-orange"
            >
              <ArrowLeft className="w-4 h-4" /> Bảng giá
            </Link>
          </motion.div>

          <div className="grid items-start gap-5 lg:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,30%)]">
            {/* Cột trái: Thông tin chính */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="mb-3 break-words text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
                {route.title}
              </h1>

              <p className="mb-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {route.excerpt}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {route.features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-white/90"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                    {feature}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Cột phải: Box Báo Giá Nhanh */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative min-w-0 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-4 shadow-lg backdrop-blur-xl sm:p-5"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/20 rounded-bl-full blur-2xl" />

              <h2 className="mb-3 text-lg font-bold text-white">
                Thông tin vận chuyển
              </h2>

              <div className="space-y-3">
                <div>
                  <p className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-300">
                    <Clock className="w-4 h-4" /> Thời gian dự kiến
                  </p>
                  <p className="text-xl font-black text-white">
                    {route.estimatedTime || "Liên hệ tư vấn"}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <p className="mb-1 flex items-center gap-1.5 text-sm font-medium text-slate-300">
                    <DollarSign className="w-4 h-4" /> Cước phí tham khảo
                  </p>
                  <p className="text-xl font-black text-brand-orange">{route.basePrice}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPopupOpen(true)}
                className="mt-4 flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-orange px-3 py-2 text-center font-bold text-white transition-colors hover:bg-orange-600"
              >
                Nhận tư vấn lô hàng này
              </button>
            </motion.div>
          </div>
        </div>
      </section>
      <QuotePopup isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </>
  );
}

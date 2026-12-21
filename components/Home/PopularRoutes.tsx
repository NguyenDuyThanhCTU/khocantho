"use client";

import type { RoutePricing } from "@/lib/dashboard";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map,
  Clock,
  ShieldCheck,
  PlaneTakeoff,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import QuotePopup from "../ui/QuotePopup";

export default function PopularRoutes({ routes }: { routes: RoutePricing }) {
  const featured = routes.filter((route) => route.isFeatured || route.categorySlug === "pho-bien-nhat");
  const displayed = featured.length ? featured : routes.slice(0, 4);
  const [activeId, setActiveId] = useState(displayed[0]?.slug);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  return (
    // Nền sáng dịu mắt (slate-50) thay vì nền tối
    <>
      <section className="py-24 bg-slate-50 relative overflow-hidden">
        {/* SHAPES CHÌM NỀN BIỂN ĐIỆN TỬ (Background Decorators) */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {/* Lưới Dot pattern tinh tế */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />

          {/* Blob Cam góc trên phải */}
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-brand-orange/10 blur-[80px]" />

          {/* Blob Xanh Navy góc dưới trái */}
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-brand-blue/5 blur-[100px]" />
        </div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header - Text tối màu dễ đọc */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white text-brand-orange font-bold text-sm uppercase tracking-wider mb-6 border border-slate-200 shadow-sm"
            >
              <TrendingUp className="w-4 h-4" /> Tuyến bay trọng điểm
            </motion.div>

            <motion.h3
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-extrabold text-brand-blue leading-tight mb-6"
            >
              Mạng lưới kết nối toàn cầu
            </motion.h3>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-lg text-slate-600"
            >
              Chọn điểm đến để xem thông tin tuyến và chuẩn bị kiện hàng trước khi gửi.
            </motion.p>
          </div>

          {/* EXPANDING CARDS LAYOUT */}
          <div className="flex flex-col lg:flex-row w-full h-[800px] lg:h-[600px] gap-4">
            {displayed.map((route) => {
              const isActive = activeId === route.slug;

              return (
                <motion.div
                  key={route.slug}
                  layout
                  onMouseEnter={() => setActiveId(route.slug)}
                  onClick={() => setActiveId(route.slug)}
                  className={cn(
                    "relative rounded-[2rem] overflow-hidden cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] flex flex-col justify-end group shadow-2xl shadow-slate-200/50",
                    isActive
                      ? "lg:flex-[4] flex-[2] lg:max-w-[60%]"
                      : "lg:flex-[1] flex-[1] lg:max-w-[15%]",
                  )}
                >
                  {/* Image */}
                  <div
                    className={cn(
                      "absolute inset-0 transition-transform duration-1000",
                      "bg-slate-700 bg-cover bg-center",
                      isActive ? "scale-105" : "scale-100 grayscale-[20%]",
                    )}
                    style={route.image ? { backgroundImage: `url("${route.image}")` } : undefined}
                  />

                  {/* Lớp phủ Gradient TỐI DẦN XUỐNG DƯỚI để chữ Trắng bên trong Card nổi bật hoàn toàn */}
                  <div
                    className={cn(
                      "absolute inset-0 bg-gradient-to-t transition-opacity duration-700",
                      isActive
                        ? "from-slate-900/95 via-slate-900/40 to-transparent"
                        : "from-slate-900/80 to-slate-900/20",
                    )}
                  />

                  {/* Nội dung bên trong Card */}
                  <div className="relative z-10 p-6 md:p-10 h-full flex flex-col justify-end">
                    {/* Tiêu đề xoay dọc (Inactive Desktop) */}
                    <div
                      className={cn(
                        "lg:absolute lg:bottom-12 lg:left-1/2 lg:-translate-x-1/2 transition-all duration-500 origin-bottom-left whitespace-nowrap",
                        isActive
                          ? "lg:opacity-0 lg:scale-95 lg:pointer-events-none hidden"
                          : "lg:opacity-100 lg:-rotate-90 hidden lg:block",
                      )}
                    >
                      <h4 className="text-white text-2xl font-bold tracking-wider">
                        {route.country}
                      </h4>
                    </div>

                    {/* Nội dung chi tiết (Active) */}
                    <div
                      className={cn(
                        "transition-all duration-700 transform flex flex-col h-full justify-end",
                        isActive
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-10 hidden lg:flex lg:pointer-events-none",
                      )}
                    >
                      {!isActive && (
                        <h4 className="text-white text-2xl font-bold lg:hidden">
                          {route.country}
                        </h4>
                      )}

                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="max-w-2xl"
                          >
                            <div className="flex items-center gap-3 mb-4">
                              <span className="bg-brand-orange px-3 py-1.5 rounded-full text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
                                <Map className="w-3 h-3" /> {route.region}
                              </span>
                              {route.time && <span className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-bold flex items-center gap-1.5 border border-white/20">
                                <Clock className="w-3 h-3" /> {route.time}
                              </span>}
                            </div>

                            <h4 className="text-4xl md:text-5xl font-black text-white mb-5 drop-shadow-md">
                              {route.country}
                            </h4>

                            <p className="text-slate-200 text-lg leading-relaxed mb-8 hidden md:block">
                              {route.description}
                            </p>

                            {/* Features Tags */}
                            <div className="flex flex-wrap items-center gap-4 mb-8">
                              {route.features.map((tag, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 text-white/90 font-medium"
                                >
                                  <ShieldCheck className="w-5 h-5 text-brand-orange" />{" "}
                                  {tag}
                                </div>
                              ))}
                            </div>

                            <button
                              onClick={() => setIsPopupOpen(true)}
                              className="group/btn flex items-center w-fit gap-3 bg-white text-brand-blue px-8 py-4 rounded-xl font-bold hover:bg-brand-orange hover:text-white transition-all duration-300 shadow-lg"
                            >
                              Nhận báo giá tuyến này
                              <PlaneTakeoff className="w-5 h-5 transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
      <QuotePopup isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </>
  );
}

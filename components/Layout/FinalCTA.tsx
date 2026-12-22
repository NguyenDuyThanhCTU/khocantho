// src/components/home/FinalCTA.tsx
"use client";

import {
  Calculator,
  PlaneTakeoff,
} from "lucide-react";
import Link from "next/link";
import QuotePopup from "../ui/QuotePopup";
import { useState } from "react";

export default function FinalCTA() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  return (
    // Sử dụng màu nền Brand Orange năng lượng cao để "chốt" hành động trước khi xuống Footer tối
    <>
      <section className="py-24 bg-gradient-to-br from-brand-orange via-orange-500 to-yellow-500 overflow-hidden relative">
        {/* Các yếu tố trang trí bay lơ lửng cho nền hiện đại */}
        <div className="absolute inset-0 z-0 opacity-20">
          <div
            className="absolute -top-20 left-10 w-96 h-96 bg-white rounded-full blur-3xl motion-safe:animate-[cta-drift_15s_ease-in-out_infinite]"
          />
          <div
            className="absolute -bottom-20 right-10 w-[500px] h-[500px] bg-white rounded-full blur-3xl opacity-50 motion-safe:animate-[cta-drift-reverse_12s_ease-in-out_infinite]"
          />
          {/* Subtle Icon Pattern */}
          <div className="absolute inset-0 bg-[url('https://dashboard.dnaagency.com.vn/api/public/media/d9a05bd1-91e9-4504-a593-245e5fc2e64b')] opacity-10" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center text-white">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/20 backdrop-blur-sm text-white font-semibold text-sm mb-6 shadow-inner border border-white/20"
          >
            <PlaneTakeoff className="w-5 h-5" />
            <span>Sẵn sàng kết nối Miền Tây với thế giới?</span>
          </div>

          {/* Title khổng lồ, ấn tượng */}
          <h2
            className="text-5xl lg:text-7xl font-black leading-tight tracking-tighter mb-8 shadow-text"
          >
            Nhận báo giá gửi hàng
          </h2>

          <p
            className="text-xl lg:text-2xl text-orange-50/90 max-w-3xl mx-auto leading-relaxed mb-16 font-medium"
          >
            Gửi điểm đến và thông tin kiện hàng để An Tâm Express tư vấn tuyến phù hợp.
          </p>

          {/* Các nút Call-To-Action chính */}
          <div
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          >
            <Link
              href="/tra-cuu-gia"
              className="w-full sm:w-auto group flex items-center justify-center gap-3 px-12 py-5 bg-white text-orange-700 rounded-full font-extrabold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-orange-950/20 active:scale-95 active:shadow-lg"
            >
              <Calculator className="w-6 h-6 transform group-hover:rotate-12 transition-transform" />
              Tính cước ngay
            </Link>

            <button
              onClick={() => setIsPopupOpen(true)}
              className="w-full sm:w-auto group flex items-center justify-center gap-3 px-12 py-5 bg-brand-blue/30 backdrop-blur-md text-white rounded-full font-bold text-lg border-2 border-white/30 transition-all duration-300 hover:bg-brand-blue/50 hover:border-white/60"
            >
              <PlaneTakeoff className="w-6 h-6 animate-pulse" />
              Nhận báo giá
            </button>
          </div>
        </div>
      </section>
      <QuotePopup isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
    </>
  );
}

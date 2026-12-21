"use client";

import { useSiteContact } from "@/components/Layout/SiteContactProvider";

import type { RoutePricing } from "@/lib/dashboard";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  MessageCircle,
  Mail,
  Send,
  Globe2,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function ContactFormBlock({ routes, destination, shippingPackage, weight, dimensions }: {
  routes: RoutePricing;
  destination?: string;
  shippingPackage?: string;
  weight?: string;
  dimensions?: string;
}) {
  const contact = useSiteContact();
  const countries = [...new Set(routes.map((route) => route.country))];
  const selectedCountry = countries.find((country) => country.localeCompare(destination ?? "", "vi", { sensitivity: "base" }) === 0) ?? destination;
  const additionalCountry = selectedCountry && selectedCountry !== "Khác" && !countries.includes(selectedCountry);
  const shipmentNotes = [
    shippingPackage && "Gói gửi: " + shippingPackage + ".",
    dimensions && "Kích thước kiện hàng: " + dimensions + " cm.",
  ].filter(Boolean).join("\n");
  const pendingQuote = useRef<{ body: string; key: string }>();
  const resetStatusTimer = useRef<ReturnType<typeof setTimeout>>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  useEffect(() => () => clearTimeout(resetStatusTimer.current), []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearTimeout(resetStatusTimer.current);
    setIsSubmitting(true);
    setSubmitStatus("idle");

    const form = e.currentTarget;
    const fields = new FormData(form);
    const body = JSON.stringify({
      fullName: fields.get("fullName"),
      phone: fields.get("phone"),
      destination: fields.get("destination"),
      weight: fields.get("weight"),
      message: fields.get("message"),
    });

    try {
      if (pendingQuote.current?.body !== body) {
        pendingQuote.current = { body, key: crypto.randomUUID() };
      }
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": pendingQuote.current.key,
        },
        body,
      });

      if (response.ok) {
        pendingQuote.current = undefined;
        setSubmitStatus("success");
        form.reset(); // Xóa trắng form sau khi gửi thành công

        // Tắt thông báo thành công sau 5 giây
        resetStatusTimer.current = setTimeout(() => setSubmitStatus("idle"), 5000);
      } else {
        setSubmitStatus("error");
      }
    } catch (error) {
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 -mt-32 mb-24">
      <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col lg:flex-row">
        {/* CỘT TRÁI: Thông tin liên hệ trực tiếp (Giữ nguyên như cũ) */}
        <div className="lg:w-5/12 bg-gradient-to-br from-slate-50 to-slate-100 p-8 md:p-12 border-r border-slate-200/60 relative overflow-hidden">
          <Globe2 className="absolute -bottom-20 -left-20 w-80 h-80 text-slate-200/50 -rotate-12 z-0 pointer-events-none" />

          <div className="relative z-10">
            <h3 className="text-2xl font-extrabold text-[#0A192F] mb-2">
              Thông tin liên hệ
            </h3>
            <p className="text-slate-600 mb-10">
              Chọn kênh liên hệ thuận tiện hoặc gửi yêu cầu qua biểu mẫu.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-brand-orange transition-all duration-300">
                  <Phone className="w-5 h-5 text-brand-orange group-hover:text-white transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500 mb-1 uppercase tracking-wider">
                    Hotline tư vấn
                  </p>
                  <a
                    href={contact.tel}
                    className="text-2xl font-black text-[#0A192F] hover:text-brand-orange transition-colors"
                  >
                    {contact.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-blue-500 transition-all duration-300">
                  <MessageCircle className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500 mb-1 uppercase tracking-wider">
                    Hỗ trợ qua Zalo
                  </p>
                  <a
                    href={contact.zalo}
                    target="_blank"
                    className="text-xl font-bold text-slate-800 hover:text-blue-600 transition-colors"
                  >
                    {contact.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-emerald-500 transition-all duration-300">
                  <Mail className="w-5 h-5 text-emerald-600 group-hover:text-white transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500 mb-1 uppercase tracking-wider">
                    Email hỗ trợ
                  </p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-lg font-bold text-slate-800 hover:text-emerald-600 transition-colors"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* CỘT PHẢI: Form liên hệ / Báo giá */}
        <div id="bao-gia" className="scroll-mt-24 lg:w-7/12 p-8 md:p-12 bg-white relative">
          <h3 className="text-2xl font-extrabold text-[#0A192F] mb-2">
            Gửi yêu cầu báo giá
          </h3>
          <p className="text-slate-600 mb-8">
            Điền đầy đủ thông tin bên dưới, chuyên viên của chúng tôi sẽ gọi lại
            báo giá chính xác nhất cho bạn.
          </p>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder="VD: Nguyễn Văn A"
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange transition-all font-medium text-slate-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="0901 234 567"
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange transition-all font-medium text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">
                  Gửi hàng đến quốc gia nào?
                </label>
                <select defaultValue={selectedCountry || ""}
                  name="destination"
                  required
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange transition-all font-medium text-slate-800 appearance-none"
                >
                  <option value="">-- Chọn quốc gia --</option>
                  {countries.map((country) => <option key={country} value={country}>{country}</option>)}
                  {additionalCountry && <option value={selectedCountry}>{selectedCountry}</option>}
                  <option value="Khác">Quốc gia khác...</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">
                  Trọng lượng dự kiến (kg)
                </label>
                <input
                  type="number"
                  name="weight" defaultValue={weight}
                  min="0"
                  step="any"
                  inputMode="decimal"
                  placeholder="VD: 15"
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange transition-all font-medium text-slate-800"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">
                Loại hàng hóa & Ghi chú thêm
              </label>
              <textarea
                name="message" defaultValue={shipmentNotes || undefined}
                rows={4}
                required
                placeholder="VD: Mình cần gửi khô cá lóc, tôm khô và 1 ít mỹ phẩm đi bang California..."
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange transition-all font-medium text-slate-800 resize-none"
              ></textarea>
            </div>

            {/* Thông báo trạng thái (Success / Error) */}
            <AnimatePresence>
              {submitStatus === "success" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl flex items-center gap-3 font-medium"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  Gửi yêu cầu thành công! Chúng tôi sẽ liên hệ với bạn ngay.
                </motion.div>
              )}
              {submitStatus === "error" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl flex items-center gap-3 font-medium"
                >
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                  Có lỗi xảy ra. Vui lòng thử lại hoặc gọi Hotline!
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={isSubmitting}
              type="submit"
              className="w-full py-4 bg-brand-orange hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-colors shadow-lg shadow-brand-orange/30 group"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Đang gửi...
                </>
              ) : (
                <>
                  Gửi yêu cầu báo giá
                  <Send className="w-5 h-5 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </>
              )}
            </motion.button>
          </form>
        </div>
      </div>
    </section>
  );
}

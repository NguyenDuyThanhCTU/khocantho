"use client";

import { useSiteContact } from "@/components/Layout/SiteContactProvider";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { RoutePricing } from "@/lib/dashboard";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import GoogleTranslate from "./GoogleTranslate";
import { useBodyScrollLock } from "./useBodyScrollLock";

const newsCategories = [
  { slug: "ban-tin-hoat-dong", name: "Bản tin hoạt động" },
  { slug: "kien-thuc-logistics", name: "Kiến thức Logistics" },
  { slug: "cam-nang-gui-hang", name: "Cẩm nang gửi hàng" },
  { slug: "lich-van-chuyen", name: "Lịch vận chuyển" },
];

function NewsCategoryLinks({ className, onSelect }: { className: string; onSelect: () => void }) {
  return newsCategories.map(({ slug, name }) => (
    <li key={slug}>
      <Link href={"/chuyen-muc/" + slug} onClick={onSelect} className={className}>
        {name}
      </Link>
    </li>
  ));
}

export default function Navbar({ routes, categories }: { routes: Pick<RoutePricing[number], "slug" | "title" | "categorySlug">[]; categories: { slug: string; name: string }[] }) {
  const contact = useSiteContact();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false); // Trạng thái mở Mobile Menu
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null); // Trạng thái Dropdown Desktop

  // Trạng thái Accordion cho Mobile
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileNewsOpen, setMobileNewsOpen] = useState(false);
  const isNewsOpen = activeDropdown === "news";

  // Xử lý đổi màu Navbar khi cuộn
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useBodyScrollLock(isOpen);

  return (
    <>
      <motion.header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-colors duration-300",
          isScrolled
            ? "bg-white/90 backdrop-blur-md shadow-sm"
            : "bg-transparent",
        )}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 relative z-50">
              {contact.logo ? <img className="w-40" alt={contact.name} src={contact.logo} /> : <span className="max-w-48 text-sm font-extrabold text-brand-blue">{contact.name}</span>}
            </Link>

            {/* --- DESKTOP NAV (Giữ nguyên của bạn) --- */}
            <nav className="hidden md:flex items-center gap-8">
              {/* Dịch vụ - Mega Menu */}
              <div
                className="relative group h-20 flex items-center"
                onMouseEnter={() => setActiveDropdown("services")}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button className="flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-brand-orange transition-colors">
                  Dịch vụ <ChevronDown className="w-4 h-4" />
                </button>

                <AnimatePresence>
                  {activeDropdown === "services" && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 w-[600px] bg-white shadow-xl rounded-xl border border-slate-100 p-6 grid grid-cols-3 gap-6"
                    >
                      {categories.map(({ slug, name }) => (
                        <div key={slug}>
                          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                            <Link href={`/danh-muc/${encodeURIComponent(slug)}`} onClick={() => setActiveDropdown(null)} className="hover:text-brand-orange">{name}</Link>
                          </h3>
                          <ul className="space-y-2">
                            {routes.filter((route) => route.categorySlug === slug).map((route) => (
                              <li key={route.slug}>
                                <Link href={`/dich-vu/${encodeURIComponent(route.slug)}`} onClick={() => setActiveDropdown(null)} className="text-sm font-medium text-slate-700 hover:text-brand-orange">{route.title}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/bang-gia"
                className="text-sm font-medium text-slate-700 hover:text-brand-orange transition-colors"
              >
                Bảng giá
              </Link>
              <Link
                href="/tra-cuu-gia"
                className="text-sm font-medium text-slate-700 hover:text-brand-orange transition-colors"
              >
                Tra cứu giá trực tuyến
              </Link>

              <Link
                href="/hinh-anh"
                className="text-sm font-medium text-slate-700 hover:text-brand-orange transition-colors"
              >
                Hình ảnh
              </Link>
              <div
                className="relative flex h-20 items-center"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActiveDropdown("news");
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") {
                    setActiveDropdown((current) => current === "news" ? null : current);
                  }
                }}
                onBlur={(event) => {
                  if (isNewsOpen && !event.currentTarget.contains(event.relatedTarget)) setActiveDropdown(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" && isNewsOpen) {
                    setActiveDropdown(null);
                    event.currentTarget.querySelector("button")?.focus();
                  }
                }}
              >
                <Link href="/chuyen-muc" onClick={() => setActiveDropdown(null)} className="whitespace-nowrap text-sm font-medium text-slate-700 transition-colors hover:text-brand-orange">
                  Tin tức
                </Link>
                <button
                  type="button"
                  aria-label="Chuyên mục Tin tức"
                  aria-expanded={isNewsOpen}
                  aria-controls="news-menu-desktop"
                  onClick={() => setActiveDropdown(isNewsOpen ? null : "news")}
                  className="grid h-9 w-7 place-items-center rounded-md text-slate-700 hover:bg-slate-100 hover:text-brand-orange"
                >
                  <ChevronDown aria-hidden="true" className={cn("h-4 w-4 transition-transform", isNewsOpen && "rotate-180")} />
                </button>
                <ul
                  id="news-menu-desktop"
                  hidden={!isNewsOpen}
                  className="absolute right-0 top-full w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                >
                  <NewsCategoryLinks
                    onSelect={() => setActiveDropdown(null)}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-orange"
                  />
                </ul>
              </div>
              <Link
                href="/lien-he"
                className="text-sm font-medium text-slate-700 hover:text-brand-orange transition-colors"
              >
                Liên hệ
              </Link>
              <div className="">
                <GoogleTranslate />
              </div>
            </nav>

            {/* Mobile Toggle Button */}
            <div className="md:hidden flex gap-2">
              <div className="">
                <GoogleTranslate />
              </div>
              <button
                className=" p-2 text-slate-700 relative z-50 hover:text-brand-orange transition-colors"
                type="button"
                aria-label={isOpen ? "Đóng menu" : "Mở menu"}
                aria-expanded={isOpen}
                onClick={() => setIsOpen(!isOpen)}
              >
                {isOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* --- MOBILE NAV DRAWER --- */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[40] md:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[85vw] max-w-sm bg-white z-[45] shadow-2xl flex flex-col md:hidden"
            >
              <div className="flex-1 overflow-y-auto pt-24 pb-6 px-6 space-y-2">
                {/* Dịch Vụ Accordion */}
                <div className="border-b border-slate-100 pb-2">
                  <button
                    onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                    className="flex items-center justify-between w-full py-3 text-lg font-bold text-slate-800"
                  >
                    Dịch vụ
                    <ChevronDown
                      className={cn(
                        "w-5 h-5 transition-transform",
                        mobileServicesOpen && "rotate-180 text-brand-orange",
                      )}
                    />
                  </button>
                  <AnimatePresence>
                    {mobileServicesOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-4 overflow-hidden pl-4 pt-3">
                        {categories.map(({ slug, name }) => (
                          <div key={slug} className="space-y-2">
                            <Link href={`/danh-muc/${encodeURIComponent(slug)}`} onClick={() => setIsOpen(false)} className="block text-xs font-bold uppercase tracking-wider text-slate-500">{name}</Link>
                            {routes.filter((route) => route.categorySlug === slug).map((route) => (
                              <Link key={route.slug} href={`/dich-vu/${encodeURIComponent(route.slug)}`} onClick={() => setIsOpen(false)} className="block pl-2 text-sm font-medium text-slate-700 hover:text-brand-orange">{route.title}</Link>
                            ))}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link
                  href="/bang-gia"
                  onClick={() => setIsOpen(false)}
                  className="block py-3 text-lg font-bold text-slate-800 border-b border-slate-100"
                >
                  Bảng giá
                </Link>
                <Link
                  href="/tra-cuu-gia"
                  onClick={() => setIsOpen(false)}
                  className="block py-3 text-lg font-bold text-slate-800 border-b border-slate-100"
                >
                  Tra cứu giá trực tuyến
                </Link>
                <Link
                  href="/hinh-anh"
                  onClick={() => setIsOpen(false)}
                  className="block py-3 text-lg font-bold text-slate-800 border-b border-slate-100"
                >
                  Hình ảnh
                </Link>
                <div className="border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <Link href="/chuyen-muc" onClick={() => setIsOpen(false)} className="flex-1 py-3 text-lg font-bold text-slate-800">
                      Tin tức
                    </Link>
                    <button
                      type="button"
                      aria-label="Chuyên mục Tin tức"
                      aria-expanded={mobileNewsOpen}
                      aria-controls="news-menu-mobile"
                      onClick={() => setMobileNewsOpen(!mobileNewsOpen)}
                      className="grid h-11 w-11 place-items-center rounded-lg text-slate-800 hover:bg-slate-50"
                    >
                      <ChevronDown aria-hidden="true" className={cn("h-5 w-5 transition-transform", mobileNewsOpen && "rotate-180 text-brand-orange")} />
                    </button>
                  </div>
                  <ul id="news-menu-mobile" hidden={!mobileNewsOpen} className="pb-2 pl-3">
                    <NewsCategoryLinks
                      onSelect={() => {
                        setMobileNewsOpen(false);
                        setIsOpen(false);
                      }}
                      className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-orange"
                    />
                  </ul>
                </div>
                <Link
                  href="/lien-he"
                  onClick={() => setIsOpen(false)}
                  className="block py-3 text-lg font-bold text-slate-800"
                >
                  Liên hệ
                </Link>
              </div>

              {/* Mobile CTA Footer */}
              <div className="p-6 bg-slate-50 border-t border-slate-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-brand-orange/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-brand-orange" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">
                      Hotline
                    </p>
                    <a
                      href={contact.tel}
                      className="text-lg font-black text-brand-blue"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </div>
                <Link
                  href="/#locations"
                  onClick={() => setIsOpen(false)}
                  className="flex justify-center items-center w-full bg-brand-orange text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-500/30"
                >
                  Nhận Báo Giá Ngay
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

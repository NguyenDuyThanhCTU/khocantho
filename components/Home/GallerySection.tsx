"use client";

import CmsImage from "@/components/ui/CmsImage";
import Link from "next/link";
import { ArrowRight, Image as ImageIcon, Layers, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useSiteContact } from "@/components/Layout/SiteContactProvider";
import type { Gallery } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import styles from "./GallerySection.module.css";

export default function GallerySection({ gallery, preview = false }: { gallery: Gallery; preview?: boolean }) {
  const contact = useSiteContact();
  const [activeTab, setActiveTab] = useState("all");
  const tabs = [{ id: "all", label: "Tất cả" }, ...gallery.categories];
  const filteredImages = activeTab === "all"
    ? gallery.images
    : gallery.images.filter((image) => image.category === activeTab);
  const images = preview ? filteredImages.slice(0, 16) : filteredImages;
  const Heading = preview ? "h2" : "h1";

  return (
    <section id="gallery" className="bg-slate-50 py-24" aria-labelledby="gallery-title">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          {preview && <p className="mb-3 text-sm font-bold uppercase tracking-wider text-orange-700">Thư viện hình ảnh</p>}
          <Heading id="gallery-title" className="text-3xl font-bold text-slate-900 md:text-5xl">
            {preview ? <>Người thật - <span className="text-blue-600">Việc thật</span></> : "Hình ảnh đóng gói và gửi hàng quốc tế"}
          </Heading>
        </div>

        {gallery.images.length > 0 ? (
          <>
            <div className="mb-10 flex flex-wrap justify-center gap-2">
              {tabs.map(({ id, label }) => {
                const Icon = id === "all" ? Layers : ImageIcon;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={activeTab === id}
                    onClick={() => setActiveTab(id)}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-colors",
                      activeTab === id ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-white hover:text-blue-600",
                    )}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" /> {label}
                  </button>
                );
              })}
            </div>

            <div
              className={preview ? styles.preview : undefined}
              data-overflow-mobile={preview && filteredImages.length > 6 ? "" : undefined}
              data-overflow-tablet={preview && filteredImages.length > 9 ? "" : undefined}
              data-overflow-desktop={preview && filteredImages.length > 12 ? "" : undefined}
            >
              <div className={cn("grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4", preview && styles.previewGrid)}>
                {images.map((image) => (
                  <figure key={image.id} className="group relative aspect-square overflow-hidden rounded-2xl bg-slate-200">
                    <CmsImage src={image.src} alt={image.title} fill sizes="(min-width: 1280px) 320px, (min-width: 1024px) 25vw, 50vw" className="object-cover object-bottom" />
                    <figcaption className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="font-bold text-white md:text-lg">{image.title}</span>
                      {image.desc && <span className="text-sm text-slate-200">{image.desc}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>

              {preview && (
                <div className={styles.previewAction}>
                  <Link href="/hinh-anh" className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue">
                    Xem tất cả hình <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </>
        ) : (
          <p className="text-center text-slate-600">Thư viện ảnh đang được cập nhật.</p>
        )}

        {!preview && contact.facebook && (
          <div className="mt-12 text-center">
            <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-bold text-blue-600 hover:underline">
              Xem thêm hình ảnh trên Facebook <MessageCircle aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

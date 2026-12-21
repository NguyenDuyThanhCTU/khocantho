import GallerySection from "@/components/Home/GallerySection";
import { getGallery } from "@/lib/dashboard";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  path: "/hinh-anh",
  title: "Thư viện hình ảnh đóng gói và gửi hàng | An Tâm Express",
  description: "Xem các album ảnh đóng gói, chuẩn bị kiện và gửi hàng quốc tế tại An Tâm Express.",
});

export default async function GalleryPage() {
  const gallery = await getGallery();
  return (
    <main className="min-h-screen bg-slate-50">
      <GallerySection gallery={gallery} />
    </main>
  );
}

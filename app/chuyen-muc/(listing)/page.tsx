import { pageMetadata } from "@/lib/page-metadata";
import { getAllPosts } from "@/lib/dashboard";
import BlogListingPage from "@/components/blog/BlogListingPage";

export const metadata = pageMetadata({
  path: "/chuyen-muc",
  title: "Tin tức và cẩm nang gửi hàng quốc tế | An Tâm Express",
  description: "Đọc hướng dẫn đóng gói, cách tính cước, kiến thức logistics và bản tin hoạt động của An Tâm Express.",
});

export default async function NewsPage() {
  const posts = await getAllPosts();

  return (
    <BlogListingPage
      posts={posts}
      title={(
        <>
          Tin Tức{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-yellow-500">
            Logistics
          </span>
        </>
      )}
      description="Cập nhật luật hải quan mới nhất và các mẹo đóng gói giúp hàng hóa từ Miền Tây của bạn vươn tầm quốc tế an toàn."
    />
  );
}

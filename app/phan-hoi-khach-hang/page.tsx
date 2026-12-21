import { pageMetadata } from "@/lib/page-metadata";
import Testimonials from "@/components/Home/Testimonials";

export const metadata = pageMetadata({
  path: "/phan-hoi-khach-hang",
  title: "Phản hồi của khách hàng gửi hàng quốc tế | An Tâm Express",
  description: "Đọc chia sẻ của khách hàng về trải nghiệm đóng gói, vận chuyển và nhận kiện gửi qua An Tâm Express.",
});

export default function CustomerFeedbackPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-[#0A192F] px-6 py-24 text-center text-white">
        <h1 className="text-4xl font-black md:text-6xl">Phản hồi khách hàng</h1>
      </header>
      <Testimonials reviews={[]} quotes={[]} partners={[]} legacy />
    </div>
  );
}

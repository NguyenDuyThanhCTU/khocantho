import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <p className="mb-3 font-semibold text-brand-orange">404</p>
      <h1 className="text-3xl font-bold text-brand-blue">Không tìm thấy trang</h1>
      <p className="my-5 text-slate-600">Đường dẫn có thể đã thay đổi hoặc trang chưa được công bố.</p>
      <Link className="inline-block rounded-full bg-brand-blue px-6 py-3 font-semibold text-white" href="/">
        Về trang chủ
      </Link>
    </section>
  );
}

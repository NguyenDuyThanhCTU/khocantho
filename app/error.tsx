"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center" role="alert">
      <h1 className="text-3xl font-bold text-brand-blue">Chưa tải được nội dung</h1>
      <p className="my-5 text-slate-600">Vui lòng thử lại sau ít phút.</p>
      <button onClick={reset} className="rounded-full bg-brand-blue px-6 py-3 font-semibold text-white">
        Thử lại
      </button>
    </section>
  );
}

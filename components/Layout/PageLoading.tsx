export default function Loading() {
  return (
    <div role="status" className="mx-auto flex min-h-64 max-w-4xl items-center justify-center gap-3 px-6 py-16 text-brand-blue">
      <span aria-hidden="true" className="h-6 w-6 rounded-full border-2 border-brand-orange border-t-transparent motion-safe:animate-spin" />
      Đang tải nội dung…
    </div>
  );
}

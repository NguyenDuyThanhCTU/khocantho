import { ArrowLeft, Calendar, Clock } from "lucide-react";
import Link from "next/link";
import { DEFAULT_ARTICLE_AUTHOR, type BlogPost } from "@/lib/content-types";

export default function BlogDetailHero({ post }: { post: BlogPost }) {
  const updated = post.updatedAt ? new Date(post.updatedAt) : null;
  const updatedLabel = updated && Number.isFinite(updated.getTime())
    ? new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(updated)
    : undefined;

  const contributors = [
    { label: "Tác giả", person: post.author ?? DEFAULT_ARTICLE_AUTHOR },
    { label: "Duyệt nội dung", person: post.reviewedBy },
  ];

  return (
    <header className="border-b border-slate-200 pb-4 pt-2 sm:pb-5">
      <h1 className="mb-3 break-words text-3xl font-black leading-tight text-brand-blue sm:text-4xl lg:text-5xl">
        {post.title}
      </h1>

      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-sm font-medium text-slate-600">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {contributors.map(({ label, person }) => person && (
            <span key={label}>
              {label}{" "}
              {person.profileUrl ? (
                <a href={person.profileUrl} className="font-semibold text-brand-blue underline underline-offset-2">
                  {person.name}
                </a>
              ) : <strong className="text-brand-blue">{person.name}</strong>}
            </span>
          ))}
          <time dateTime={post.createdAt} className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className="h-4 w-4 text-brand-orange" />
            {post.date}
          </time>
          {post.readTime && (
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden="true" className="h-4 w-4 text-brand-orange" />
              {post.readTime} đọc
            </span>
          )}
          {updatedLabel && updatedLabel !== post.date && <time dateTime={post.updatedAt}>Cập nhật {updatedLabel}</time>}
        </div>
        <Link href="/chuyen-muc" className="inline-flex items-center gap-1.5 font-semibold text-brand-blue hover:underline">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Quay lại Tin tức
        </Link>
      </div>
    </header>
  );
}

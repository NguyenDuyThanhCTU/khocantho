import type { Metadata } from "next";
import sanitizeHtml from "sanitize-html";

const brand = "An Tâm Express";

function plainText(value?: string | null) {
  if (!value) return "";
  return sanitizeHtml(
    value.replace(/<\/(?:p|li|h[1-6]|div)>|<br\s*\/?>/gi, " "),
    { allowedTags: [], allowedAttributes: {} },
  )
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function pageSummary(
  description?: string | null,
  excerpt?: string | null,
  content?: string | null,
) {
  const supplied = plainText(description) || plainText(excerpt);
  if (supplied) return supplied;

  const paragraphs = Array.from((content ?? "").matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi), ([, text]) => plainText(text));
  const candidates = paragraphs.filter((text) => text && !/^từ khóa seo\s*:/i.test(text));
  const first = (candidates[0] ?? plainText(content)).replace(/^mô tả ngắn\s*:\s*/i, "");
  if (first.length <= 160) return first;
  const boundary = first.lastIndexOf(" ", 159);
  return first.slice(0, boundary > 100 ? boundary : 159).trimEnd() + "…";
}

type PageMetadata = {
  path: string;
  title: string;
  description?: string | null;
  image?: string | null;
  siteName?: string;
  article?: { modifiedTime?: string; section?: string };
};

export function pageMetadata({ path, title, description, image, siteName = brand, article }: PageMetadata): Metadata {
  const summary = description?.trim() || undefined;
  const previewImage = image?.startsWith("https://") ? image : undefined;
  const preview = { title, description: summary, images: previewImage ? [{ url: previewImage }] : undefined };

  return {
    title,
    description: summary,
    alternates: { canonical: path },
    openGraph: {
      ...preview,
      siteName,
      locale: "vi_VN",
      url: path,
      ...(article ? { type: "article", ...article } : { type: "website" }),
    },
    twitter: { ...preview, card: previewImage ? "summary_large_image" : "summary" },
  };
}

export function missingPageMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: true } };
}

import { cache } from "react";
import sanitizeHtml from "sanitize-html";
import type { ArticleContributor, BlogPost, ServiceRoute } from "./content-types";
import { DEFAULT_IMAGE_ALT } from "./image-alt";
import { isRetiredPage } from "./retired-pages";
import { dashboardFetchTags, DASHBOARD_REVALIDATE_SECONDS } from "./dashboard-cache";

export const SITE_URL = "https://khocantho.klatexpress.com";

export type SiteContact = {
  phone: string;
  tel: string;
  zalo: string;
  facebook: string;
  email: string;
  website: string;
  name: string;
  logo?: string;
  address?: string;
  youtube?: string;
  zaloOa?: string;
  tiktok?: string;
};

export type StoreBranch = {
  id: string;
  name: string;
  address: string;
  phone: string;
};

export type StorePartner = {
  name: string;
  websiteUrl?: string;
  logoUrl?: string;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  meta?: { totalPages: number };
  pageInfo?: { hasNextPage: boolean; nextCursor?: string | null };
};

function apiConfig() {
  const siteKey = process.env.DASHBOARD_PUBLIC_SITE_KEY?.trim();
  if (!siteKey) return undefined;
  return {
    origin: process.env.DASHBOARD_API_URL || "https://api.dnaagency.com.vn",
    headers: { "X-Public-Site-Key": siteKey },
  };
}

async function read<T>(path: string, extraHeaders?: Record<string, string>): Promise<ApiResponse<T> | undefined> {
  const config = apiConfig();
  if (!config) throw new Error("Missing DASHBOARD_PUBLIC_SITE_KEY");
  try {
    const response = await fetch(new URL(`/api/public/${path}`, config.origin), {
      headers: { ...config.headers, ...extraHeaders },
      next: { revalidate: DASHBOARD_REVALIDATE_SECONDS, tags: dashboardFetchTags(path) },
      signal: AbortSignal.timeout(5000),
      redirect: "error",
    });
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload: ApiResponse<T> = await response.json();
    if (payload.success) return payload;
    throw new Error("Invalid response");
  } catch (error) {
    throw new Error(`Unable to read DASHBOARD endpoint ${path.split("?")[0]}`, { cause: error });
  }
}

function httpsUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

const getSiteSettings = cache(async () =>
  (await read<{
    frontendUrl?: string;
    siteName?: string;
    branding?: { logo?: string; logoUrl?: string; ogImageUrl?: string };
    contact?: { phone?: string; hotline?: string; zalo?: string; email?: string };
    social?: { facebook?: string; youtube?: string; zaloChat?: string; zaloOa?: string; tiktok?: string };
    storeInfo?: {
      location?: { address?: string; mapIframe?: string };
      branches?: (Omit<StoreBranch, "id"> & { id?: string | number })[];
      partners?: StorePartner[];
    };
    seo?: {
      title?: string;
      description?: string;
      keywords?: string[];
      ogImage?: string;
      tracking?: { gtmId?: string; ga4Id?: string };
      verification?: { googleSiteVerification?: string };
    };
  }>("site"))?.data,
);

export async function getContactMap() {
  const location = (await getSiteSettings())?.storeInfo?.location;
  if (!location?.mapIframe) return;

  let source: string | undefined;
  sanitizeHtml(location.mapIframe, {
    allowedTags: [],
    transformTags: {
      iframe: (tagName, attribs) => {
        source ??= attribs.src;
        return { tagName, attribs };
      },
    },
  });
  const embedUrl = httpsUrl(source);
  if (!embedUrl) return;

  const url = new URL(embedUrl);
  if (url.origin !== "https://www.google.com" || url.pathname !== "/maps/embed") return;

  return { embedUrl, address: location.address?.trim() };
}

export async function getStoreBranches(): Promise<StoreBranch[]> {
  const branches = (await getSiteSettings())?.storeInfo?.branches ?? [];
  return branches.flatMap((branch, index) => {
    const name = branch.name?.trim();
    const address = branch.address?.trim();
    if (!name || !address) return [];
    const id = String(branch.id ?? "");
    return [{
      id: /^[a-z\d-]+$/i.test(id) ? id : `kho-${index + 1}`,
      name,
      address,
      phone: branch.phone?.trim() || "",
    }];
  });
}

export async function getStorePartners(): Promise<StorePartner[]> {
  const partners = (await getSiteSettings())?.storeInfo?.partners ?? [];
  return partners.flatMap((partner) => {
    const name = partner.name?.trim();
    return name ? [{
      name,
      websiteUrl: httpsUrl(partner.websiteUrl),
      logoUrl: httpsUrl(partner.logoUrl),
    }] : [];
  });
}

export const getSiteContact = cache(async (): Promise<SiteContact> => {
  const site = await getSiteSettings();
  const phone = site?.contact?.hotline || site?.contact?.phone || "";
  const zalo = site?.contact?.zalo;
  const zaloNumber = zalo?.replace(/[^\d]/g, "");
  return {
    phone,
    tel: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "",
    zalo: httpsUrl(site?.social?.zaloChat) || httpsUrl(zalo) ||
      (zaloNumber ? `https://zalo.me/${zaloNumber}` : ""),
    facebook: httpsUrl(site?.social?.facebook) || "",
    email: site?.contact?.email || "",
    name: site?.siteName || "",
    logo: httpsUrl(site?.branding?.logoUrl || site?.branding?.logo),
    address: site?.storeInfo?.location?.address?.trim() || undefined,
    youtube: httpsUrl(site?.social?.youtube),
    zaloOa: httpsUrl(site?.social?.zaloOa),
    tiktok: httpsUrl(site?.social?.tiktok),
    website: httpsUrl(site?.frontendUrl) || SITE_URL,
  };
});

export async function getSiteSeo() {
  const site = await getSiteSettings();
  const seo = site?.seo;
  const gtmId = seo?.tracking?.gtmId;
  const ga4Id = seo?.tracking?.ga4Id;
  return {
    title: seo?.title || site?.siteName,
    siteName: site?.siteName,
    description: seo?.description,
    keywords: seo?.keywords ?? [],
    image: httpsUrl(seo?.ogImage),
    defaultShareImage: httpsUrl(site?.branding?.ogImageUrl),
    gtmId: gtmId && /^GTM-[A-Z0-9]+$/.test(gtmId) ? gtmId : undefined,
    ga4Id: ga4Id && /^G-[A-Z0-9]+$/.test(ga4Id) ? ga4Id : undefined,
    googleVerification: seo?.verification?.googleSiteVerification,
  };
}

export async function getSitemapEntries() {
  const siteHost = new URL(SITE_URL).host;
  const sitemap = await read<{ entries: { loc: string; lastmod: string | null }[] }>(
    "sitemap",
    { "X-Public-Host": siteHost },
  );
  return sitemap?.data.entries ?? [];
}

type DashboardPost = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  content?: string | null;
  thumbnailUrl?: string | null;
  createdAt: string;
  updatedAt?: string;
  category?: { name: string; slug: string } | null;
  tags: { name: string }[];
  isFeatured: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  recruitment?: unknown;
  author?: ArticleContributor | null;
  reviewedBy?: ArticleContributor | null;
};

function articleContributor(contributor?: ArticleContributor | null): ArticleContributor | undefined {
  const name = contributor?.name?.trim();
  if (!name) return;
  const profile = contributor?.profileUrl?.trim();
  const profileUrl = profile?.startsWith("/") && !/^\/[\\/]/.test(profile)
    ? httpsUrl(SITE_URL + profile)
    : httpsUrl(profile);
  return { name, profileUrl };
}

function blogPost(post: DashboardPost): BlogPost {
  const content = cleanContent(post.content || "", { preserveCkEditorFormatting: true });
  const words = sanitizeHtml(content, { allowedTags: [], allowedAttributes: {} }).split(/\s+/).filter(Boolean);
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt || "",
    content,
    coverImage: httpsUrl(post.thumbnailUrl || undefined),
    date: new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(post.createdAt)),
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    category: post.category?.name || "Tin tức",
    categorySlug: post.category?.slug,
    tags: post.tags.map((tag) => tag.name),
    readTime: words.length ? `${Math.ceil(words.length / 200)} phút` : "",
    author: articleContributor(post.author),
    reviewedBy: articleContributor(post.reviewedBy),
    isFeatured: post.isFeatured,
    seoTitle: post.seoTitle || undefined,
    seoDescription: post.seoDescription || undefined,
  };
}

export function cleanContent(content: string, { preserveCkEditorFormatting = false } = {}) {
  return sanitizeHtml(content, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "figure", "figcaption"],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "width", "height", "loading", ...(preserveCkEditorFormatting ? ["style"] : [])],
      ...(preserveCkEditorFormatting ? { figure: ["class", "style"], p: ["style"] } : {}),
      th: ["scope", "colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    ...(preserveCkEditorFormatting ? {
      allowedClasses: {
        figure: [
          "image", "table", "image_resized", "image-style-side",
          "image-style-align-left", "image-style-align-center", "image-style-align-right",
          "image-style-block-align-left", "image-style-block-align-right",
        ],
      },
      allowedStyles: {
        figure: { width: [/^\d+(?:\.\d+)?(?:%|px)$/] },
        img: { "aspect-ratio": [/^\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?$/] },
        p: { "text-align": [/^(?:left|center|right|justify|start|end)$/] },
      },
    } : {}),
    allowedSchemes: ["https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      img: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, alt: attribs.alt?.trim() || DEFAULT_IMAGE_ALT },
      }),
    },
  });
}

type PostCategory = {
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  children: PostCategory[];
};

const getPostCategories = cache(async () =>
  (await read<PostCategory[]>("post-categories"))?.data ?? [],
);

export async function getPostCategory(slug: string) {
  const pending = [...await getPostCategories()];
  while (pending.length) {
    const category = pending.pop()!;
    if (category.slug === slug) return category;
    pending.push(...category.children);
  }
}

export const getAllPosts = cache(async () => {
  const first = await read<DashboardPost[]>("posts?limit=50");
  if (!first) return [];
  const posts = [...first.data];
  const totalPages = first.meta?.totalPages ?? 1;
  for (let page = 2; page <= totalPages; page++) {
    const result = await read<DashboardPost[]>(`posts?limit=50&page=${page}`);
    if (!result) break;
    posts.push(...result.data);
  }
  return posts.map(blogPost);
});

export const getFeaturedPosts = cache(async () => {
  const posts = (await read<DashboardPost[]>("posts?featured=true&limit=5"))?.data ?? [];
  return posts.filter((post) => post.isFeatured).slice(0, 5).map(blogPost);
});

export const getPostBySlug = cache(async (slug: string) => {
  const post = (await read<DashboardPost>(`posts/${encodeURIComponent(slug)}`))?.data;
  return post && !post.recruitment ? blogPost(post) : undefined;
});

type DashboardFaq = {
  id: string;
  category: string | null;
  question: string;
  answer: string;
};

export type ContentPage = {
  id: string;
  slug: string;
  title: string;
  content: string;
  purpose: "GENERAL" | "COMPANY" | "LEGAL" | "POLICY";
  seoTitle?: string | null;
  seoDescription?: string | null;
  updatedAt: string;
};

export const getPageBySlug = cache(async (slug: string) => {
  if (!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(slug)) return;
  const page = (await read<ContentPage>(`pages/${encodeURIComponent(slug)}`))?.data;
  return page && { ...page, content: cleanContent(page.content ?? "", { preserveCkEditorFormatting: true }) };
});

export async function getPageContent(slug: string) {
  return (await getPageBySlug(slug))?.content ?? "";
}

const getPagesByPurpose = cache(async (purpose: ContentPage["purpose"]) => {
  const pages = (await read<ContentPage[]>(`pages/by-purpose/${purpose}?locale=vi`))?.data ?? [];
  return pages.filter((page) => !isRetiredPage("/" + page.slug));
});

export const getPublishedPages = cache(async () => (await Promise.all([
  getPagesByPurpose("GENERAL"),
  getPagesByPurpose("COMPANY"),
  getPagesByPurpose("LEGAL"),
  getPagesByPurpose("POLICY"),
])).flat());

export const getCompanyPageLinks = cache(async () =>
  (await getPagesByPurpose("COMPANY")).map(({ slug, title }) => ({ slug, title })),
);

const policyOrder = [
  "dieu-khoan-su-dung",
  "chinh-sach-bao-mat",
  "chinh-sach-cookie",
  "chinh-sach-thanh-toan",
  "chinh-sach-bao-ve-quyen-loi-khach-hang",
  "chinh-sach-giai-quyet-khieu-nai",
];

export const getPolicyLinks = cache(async () => {
  const pages = (await Promise.all([getPagesByPurpose("LEGAL"), getPagesByPurpose("POLICY")])).flat();
  const order = new Map(policyOrder.map((slug, index) => [slug, index]));
  return pages
    .map(({ slug, title }) => ({ slug, title }))
    .sort((first, second) =>
      (order.get(first.slug) ?? policyOrder.length) - (order.get(second.slug) ?? policyOrder.length),
    );
});

export const getReviewQuotes = cache(async () => {
  const content = await getPageContent("phan-hoi-khach-hang");
  return Array.from(content.matchAll(/<blockquote>([\s\S]*?)<\/blockquote>/g), (match) => match[1]);
});

export type Testimonial = {
  id: string;
  customerName: string;
  rating: number;
  content: string;
};

export async function getTestimonials() {
  const reviews = (await read<Testimonial[]>("testimonials"))?.data ?? [];
  return reviews.filter((review) => review.content && Number.isInteger(review.rating) &&
    review.rating >= 1 && review.rating <= 5);
}

type GalleryCategory = { id: string; name: string; slug: string };
type GalleryPhoto = {
  id: string;
  title: string;
  description: string | null;
  category: GalleryCategory | null;
  images: { imageUrl: string; alt: string | null; caption: string | null }[];
};

export async function getGallery() {
  const gallery = (await read<{ photos: GalleryPhoto[] }>("image-gallery"))?.data;
  const photos = gallery?.photos ?? [];
  const categories = new Map<string, string>();
  const images = photos.flatMap((photo) => photo.images.flatMap((image, index) => {
    const src = httpsUrl(image.imageUrl);
    if (!src) return [];
    const category = photo.category?.slug || photo.id;
    categories.set(category, photo.category?.name || photo.title);
    return [{
      id: `${photo.id}-${index}`,
      src,
      category,
      title: image.alt || photo.title,
      desc: image.caption || photo.description || "",
    }];
  }));
  return { categories: Array.from(categories, ([id, label]) => ({ id, label })), images };
}

export type Gallery = Awaited<ReturnType<typeof getGallery>>;

type CatalogRoute = {
  id: string;
  itemType?: string;
  isFeatured?: boolean;
  slug: string;
  title: string;
  shortDescription: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  description: string | null;
  thumbnailUrl: string | null;
  price: string | number | null;
  priceText: string | null;
  priceUnit: string | null;
  specifications: { label: string; value: string }[];
  category: { name: string; slug: string } | null;
  tags: { name: string }[];
};

function positiveNumber(value?: string) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
}

function routeSpecification(item: CatalogRoute, label: string) {
  return item.specifications?.find((spec) => spec.label.trim() === label)?.value.trim() || undefined;
}

function serviceQuote(item: CatalogRoute) {
  const parsed = item.price == null || String(item.price).trim() === "" ? NaN : Number(item.price);
  const amount = Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
  const unit = amount !== undefined ? item.priceUnit?.trim() || "đ" : undefined;
  const band = routeSpecification(item, "Mốc áp dụng cước");
  const customPrice = item.priceText?.trim();
  const number = amount !== undefined && !customPrice ? amount.toLocaleString("vi-VN") : undefined;
  const label = customPrice || (number ? [number, unit, band && `(${band})`].filter(Boolean).join(" ") : "Liên hệ");
  const time = routeSpecification(item, "Thời gian bay") || routeSpecification(item, "Thời gian dự kiến");
  const notes = routeSpecification(item, "Ghi chú")?.split(/\r?\n/).map((note) => note.trim()).filter(Boolean);
  return {
    amount,
    number,
    unit,
    band,
    label,
    time,
    notes: notes?.length ? [...new Set(notes)] : item.tags.map((tag) => tag.name),
  };
}

export const getRoutePricing = cache(async (category?: string) => {
  const query = new URLSearchParams({ view: "card", include: "category,tags", limit: "50" });
  if (category) query.set("category", category);
  const routes: CatalogRoute[] = [];
  const seenCursors = new Set<string>();
  while (true) {
    const result = await read<CatalogRoute[]>(`v2/catalog?${query}`);
    routes.push(...(result?.data ?? []));
    const cursor = result?.pageInfo?.nextCursor;
    if (!result?.pageInfo?.hasNextPage) break;
    if (!cursor || seenCursors.has(cursor)) throw new Error("Invalid DASHBOARD catalog pagination");
    seenCursors.add(cursor);
    query.set("after", cursor);
  }
  return routes.filter((item) => item.itemType === "SERVICE").map((item) => {
    const quote = serviceQuote(item);
    return {
      slug: item.slug,
      title: item.title,
      isFeatured: Boolean(item.isFeatured),
      country: routeSpecification(item, "Điểm đến") || item.title,
      region: item.category?.name || routeSpecification(item, "Khu vực") || "Quốc tế",
      categorySlug: item.category?.slug,
      image: httpsUrl(item.thumbnailUrl || undefined),
      ratePerKg: quote.number && !quote.band && /^(?:vnđ|vnd|đ|₫)\s*\/\s*kg$/i.test(quote.unit || "") ? quote.amount : undefined,
      priceNumber: quote.amount?.toLocaleString("vi-VN"),
      priceUnit: quote.unit && (/^(?:vnđ|vnd|đ|₫)(?:\s*\/|$)/i.test(quote.unit)
        ? quote.unit
        : "đ/" + quote.unit.replace(/^\/\s*/, "")),
      rateBand: quote.band,
      volumetricDivisor: positiveNumber(routeSpecification(item, "Hệ số quy đổi thể tích")),
      description: item.shortDescription || "",
      time: quote.time,
      price: quote.label,
      features: quote.notes,
    };
  });
});

export type RoutePricing = Awaited<ReturnType<typeof getRoutePricing>>;

export const getServiceCategories = cache(async () => {
  const categories = await read<{
    slug: string;
    name: string;
    description: string | null;
    itemCount: number;
    imageUrl?: string | null;
  }[]>("catalog/categories");
  return categories?.data ?? [];
});

export const getServiceRoute = cache(async (slug: string): Promise<ServiceRoute | undefined> => {
  const item = (await read<CatalogRoute>(`catalog/${encodeURIComponent(slug)}`))?.data;
  if (!item || item.itemType !== "SERVICE") return undefined;

  const quote = serviceQuote(item);
  const specification = (label: string) => routeSpecification(item, label);
  const faqs = (await read<DashboardFaq[]>(`faqs?category=${encodeURIComponent(slug)}`))?.data ?? [];
  return {
    id: item.id,
    slug: item.slug,
    country: specification("Điểm đến") || item.title,
    destination: specification("Điểm đến"),
    category: item.category ?? undefined,
    region: item.category?.name || specification("Khu vực") || "Quốc tế",
    title: item.title,
    seoTitle: item.seoTitle || undefined,
    seoDescription: item.seoDescription || undefined,
    excerpt: item.shortDescription || "",
    description: cleanContent(item.description || ""),
    coverImage: httpsUrl(item.thumbnailUrl || undefined),
    basePrice: quote.label,
    estimatedTime: quote.time || "",
    features: quote.notes,
    allowedItems: specification("Hàng có thể gửi")?.split("\n").filter(Boolean) ?? [],
    restrictedItems: specification("Hàng hạn chế")?.split("\n").filter(Boolean) ?? [],
    faqs,
  };
});

export async function submitQuote(quote: {
  fullName: string;
  phone: string;
  message: string;
  destination: string;
  weight: string;
}, idempotencyKey: string) {
  const config = apiConfig();
  if (!config) return false;
  const { destination, weight, ...contact } = quote;
  const response = await fetch(new URL("/api/public/forms", config.origin), {
    method: "POST",
    headers: { ...config.headers, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      ...contact,
      formType: "QUOTE",
      subject: "Yêu cầu báo giá vận chuyển",
      sourcePage: "lien-he",
      sourceUrl: `${SITE_URL}/lien-he`,
      data: { destination, weight },
    }),
  });
  return response.ok && (await response.json()).success === true;
}

import type { MetadataRoute } from "next";
import { getAllPosts, getPublishedPages, getRoutePricing, getServiceCategories, getSitemapEntries, SITE_URL } from "@/lib/dashboard";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, services, categories, pages, entries] = await Promise.all([
    getAllPosts(),
    getRoutePricing(),
    getServiceCategories(),
    getPublishedPages(),
    getSitemapEntries(),
  ]);
  const paths = new Set([
    "/",
    "/bang-gia",
    "/cau-hoi-thuong-gap",
    "/chuyen-muc",
    "/hinh-anh",
    "/lien-he",
    "/phan-hoi-khach-hang",
    "/tra-cuu-gia",
  ]);
  for (const post of posts) {
    paths.add(`/bai-viet/${encodeURIComponent(post.slug)}`);
    if (post.categorySlug) paths.add(`/chuyen-muc/${encodeURIComponent(post.categorySlug)}`);
  }
  for (const service of services) paths.add(`/dich-vu/${encodeURIComponent(service.slug)}`);
  for (const category of categories) {
    if (category.itemCount > 0) paths.add(`/danh-muc/${encodeURIComponent(category.slug)}`);
  }
  const lastModified = new Map(entries.map((entry) => [entry.loc, entry.lastmod]));
  for (const page of pages) {
    const path = `/${page.slug.split("/").map(encodeURIComponent).join("/")}`;
    if (path === "/blogs") continue;
    paths.add(path);
    lastModified.set(`${SITE_URL}${path}`, page.updatedAt);
  }
  return [...paths].map((path) => {
    const url = `${SITE_URL}${path}`;
    return { url, lastModified: lastModified.get(url) || undefined };
  });
}

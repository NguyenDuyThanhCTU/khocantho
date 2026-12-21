export const DASHBOARD_CACHE_TAG = "dashboard-public";
export const DASHBOARD_REVALIDATE_SECONDS = 60;

export const dashboardTags = {
  site: "site",
  catalog: "catalog",
  catalogCategories: "catalog-categories",
  posts: "posts",
  postCategories: "post-categories",
  pages: "pages",
  faq: "faq",
  gallery: "image-gallery",
  testimonials: "testimonials",
  sitemap: "sitemap",
  shippingRates: "shipping-rates",
} as const;

export function dashboardFetchTags(path: string) {
  const endpoint = path.split("?")[0];
  const group = endpoint.startsWith("v2/catalog") || endpoint.startsWith("catalog/")
    ? (endpoint === "catalog/categories" ? "catalog-categories" : "catalog")
    : endpoint.split("/")[0];
  return [DASHBOARD_CACHE_TAG, ...Object.values(dashboardTags).filter((tag) => tag === group)];
}

import { isRetiredPage } from "./retired-pages";
import { DASHBOARD_CACHE_TAG, dashboardTags } from "./dashboard-cache";

type RecordValue = Record<string, unknown>;
type Topic = keyof typeof dashboardTags;
const limit = 50;
const contractVersion = "frontend-revalidation-v2";

const topics: Record<Topic, { signals: string[]; paths: string[] }> = {
  site: { signals: ["site", "settings", "website", "navigation", "contact", "hotline", "branding", "social"], paths: ["/", "/lien-he"] },
  catalog: { signals: ["catalog", "catalog-item", "service", "products", "product", "catalog-tags", "catalog-tag"], paths: ["/", "/bang-gia", "/lien-he"] },
  catalogCategories: { signals: ["catalog-categories", "catalog-category", "danh-muc"], paths: ["/", "/bang-gia", "/lien-he"] },
  posts: { signals: ["posts", "post", "blog", "content", "post-tag", "post-tags", "bai-viet"], paths: ["/", "/chuyen-muc"] },
  postCategories: { signals: ["post-categories", "post-category", "chuyen-muc"], paths: ["/", "/chuyen-muc"] },
  pages: { signals: ["pages", "page", "policy"], paths: ["/"] },
  faq: { signals: ["faq", "faqs", "cau-hoi-thuong-gap"], paths: [] },
  gallery: { signals: ["gallery", "image-gallery", "hinh-anh"], paths: ["/", "/hinh-anh"] },
  testimonials: { signals: ["testimonials", "testimonial", "reviews", "review", "phan-hoi-khach-hang"], paths: ["/"] },
  shippingRates: {
    signals: ["shipping-rates", "shipping", "shipping-settings"],
    paths: ["/", "/tra-cuu-gia", "/api/shipping-rates", "/dich-vu/gui-hang-di-my"],
  },
  sitemap: { signals: ["sitemap", "sitemap.xml", "sitemap.txt", "robots.txt"], paths: ["/sitemap.xml", "/sitemap.txt"] },
};

const requiredPaths = ["/", "/bang-gia", "/chuyen-muc", "/hinh-anh", "/lien-he", "/tra-cuu-gia", "/robots.txt", "/sitemap.xml", "/sitemap.txt", "/api/shipping-rates"];
const topicEntries = Object.entries(topics) as [Topic, typeof topics[Topic]][];
const allowedSlug = /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/;

function record(value: unknown): RecordValue {
  return value && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : {};
}

function text(value: unknown) {
  return typeof value === "string" && value.trim().length <= 255 ? value.trim() : "";
}

function strings(value: unknown) {
  return Array.isArray(value) ? Array.from(new Set(value.slice(0, limit).map(text).filter(Boolean))) : [];
}

function publicPath(value: string) {
  const path = value.replace(/\/$/, "") || (value === "/" ? "/" : "");
  if (!path.startsWith("/") || isRetiredPage(path) || path === "/faq") return;
  if (requiredPaths.includes(path)) return path;
  if (!allowedSlug.test(path.slice(1)) || /^\/(?:api|admin|dashboard|debug|god|user|_next)(?:\/|$)/.test(path)) return;

  const service = path.match(/^\/(?:products|san-pham)(?:\/(category\/)?([a-z0-9-]+))?$/);
  if (service) return service[2] ? `/${service[1] ? "danh-muc" : "dich-vu"}/${service[2]}` : "/bang-gia";
  const blog = path.match(/^\/blogs?(?:\/(?:category\/)?([a-z0-9-]+))?$/);
  if (blog) return blog[1] ? `/chuyen-muc/${blog[1]}` : "/chuyen-muc";
  return path;
}

export function planDashboardRevalidation(input: unknown) {
  const payload = record(input);
  const meta = record(payload.meta);
  const event = text(payload.event);
  if (!event) return;

  const name = event.toLowerCase();
  const scope = text(meta.revalidateScope).toLowerCase();
  const entity = text(meta.entityType).toLowerCase();
  const tags = strings(payload.tags);
  const requestedPaths = [...new Set([...strings(payload.paths), ...strings(meta.legacyPaths)])];
  const paths = new Set<string>();
  const keys = new Set<Topic>();
  const ignoredPaths: string[] = [];
  const ignoredTags: string[] = [];
  const health = name === "health.check" || scope === "health";

  function collectSignal(signal: string) {
    // The receiver is bound to one tenant by the configured site key.
    const resource = signal.toLowerCase().replace(/^tenant:[^:]+:/, "").split(":")[0];
    const key = topicEntries.find(([, topic]) =>
      topic.signals.some((alias) => resource === alias || resource.startsWith(alias + "."))
    )?.[0];
    if (key) keys.add(key);
    return Boolean(key) || resource === "home" || resource === DASHBOARD_CACHE_TAG;
  }

  const global = scope === "global" || entity === "settings" || /^(?:site|settings|website|navigation|contact|hotline)\./.test(name);
  const manualHome = name === "manual.home.revalidate" || scope === "home";
  const fullSite = scope === "full-site" || /^(?:manual\.)?(?:full[-_]site|site)\.revalidate$/.test(name)
    || tags.includes(DASHBOARD_CACHE_TAG);

  if (!health) {
    for (const signal of [name, scope, entity, text(payload.module), ...strings(meta.affectedScopes)]) collectSignal(signal);
    for (const tag of tags) if (!collectSignal(tag)) ignoredTags.push(tag);
    for (const value of requestedPaths) {
      const path = publicPath(value);
      if (!path) {
        ignoredPaths.push(value);
        continue;
      }
      paths.add(path);
      if (path === "/api/shipping-rates") keys.add("shippingRates");
      else collectSignal(path.slice(1).split("/")[0]);
      if (/^\/(?:products|san-pham)(?:\/|$)/.test(value)) keys.add("catalog");
      if (/^\/blogs?(?:\/|$)/.test(value)) keys.add("posts");
    }
    if (global) keys.add("site");
    if (manualHome) {
      paths.add("/");
      for (const key of ["site", "catalog", "catalogCategories", "posts", "gallery", "testimonials"] as const) keys.add(key);
    }
    if (keys.has("catalogCategories")) keys.add("catalog");
    if (keys.has("postCategories")) keys.add("posts");
    if (["catalog", "posts", "pages", "site"].some((key) => keys.has(key as Topic))) keys.add("sitemap");

    const hasCatalog = keys.has("catalog");
    const hasPosts = keys.has("posts");
    for (const field of ["slug", "oldSlug", "newSlug"]) {
      const slug = text(meta[field]) || text(payload[field]);
      if (!allowedSlug.test(slug)) continue;
      const prefix = keys.has("pages") ? "" : hasCatalog ? entity === "catalog-category" ? "/danh-muc" : "/dich-vu" :
        hasPosts ? entity === "post-category" ? "/chuyen-muc" : "/bai-viet" : undefined;
      if (prefix === undefined) continue;
      const path = publicPath(prefix + "/" + slug);
      if (path) paths.add(path);
    }
    for (const field of ["categorySlug", "oldCategorySlug", "newCategorySlug"]) {
      const slug = text(meta[field]) || text(payload[field]);
      if (/^[a-z0-9-]+$/.test(slug) && (hasCatalog || hasPosts)) {
        paths.add(`${hasCatalog ? "/danh-muc" : "/chuyen-muc"}/${slug}`);
      }
    }
    for (const key of keys) for (const path of topics[key].paths) paths.add(path);
    if (tags.includes("home") || strings(meta.affectedScopes).includes("home")) paths.add("/");
  }

  // Older Dashboard senders may supply only an event name.
  const legacyFullSite = !health && !keys.size && !paths.size && !requestedPaths.length && !tags.length;
  const refreshAll = !health && (fullSite || legacyFullSite);
  return {
    event,
    eventId: text(payload.eventId) || undefined,
    module: text(payload.module) || undefined,
    contractVersion,
    health,
    layoutRevalidated: !health && (refreshAll || global),
    acceptedTags: refreshAll ? [DASHBOARD_CACHE_TAG, ...Object.values(dashboardTags)] : [...keys].map((key) => dashboardTags[key]),
    acceptedPaths: [...new Set([...(refreshAll ? requiredPaths : []), ...paths])].slice(0, limit),
    ignoredTags,
    ignoredPaths,
  };
}

import { SITE_URL, type SiteContact } from "./dashboard";
import type { BlogPost, ServiceRoute } from "./content-types";
import { pageSummary } from "./page-metadata";

export type Breadcrumb = { name: string; path: string };
export const homeBreadcrumb: Breadcrumb = { name: "Trang chủ", path: "/" };

export function schemaUrl(path: string) {
  return new URL(path, SITE_URL).href;
}

function organization(contact: SiteContact) {
  const name = contact.name.trim();
  if (!name) return;
  return {
    "@type": "Organization",
    "@id": schemaUrl("/#organization"),
    name,
    url: contact.website,
    logo: contact.logo,
  };
}

export function articleSchema(post: BlogPost, path: string, contact: SiteContact) {
  const url = schemaUrl(path);
  return {
    "@type": "Article" as const,
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: pageSummary(post.seoDescription, post.excerpt, post.content) || undefined,
    image: post.coverImage ? [post.coverImage] : undefined,
    dateModified: post.updatedAt,
    articleSection: post.categorySlug ? post.category : undefined,
    inLanguage: "vi",
    publisher: organization(contact),
  };
}

export function serviceSchema(route: ServiceRoute, path: string, contact: SiteContact) {
  const url = schemaUrl(path);
  return {
    "@type": "Service" as const,
    "@id": `${url}#service`,
    url,
    name: route.title,
    description: pageSummary(route.seoDescription, route.excerpt, route.description) || undefined,
    image: route.coverImage,
    areaServed: route.destination,
    provider: organization(contact),
  };
}

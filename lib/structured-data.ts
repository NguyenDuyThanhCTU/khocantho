import { SITE_URL, type SiteContact } from "./dashboard";
import { DEFAULT_ARTICLE_AUTHOR, type BlogPost, type ServiceRoute } from "./content-types";
import { pageSummary } from "./page-metadata";

export type Breadcrumb = { name: string; path: string };
export const homeBreadcrumb: Breadcrumb = { name: "Trang chủ", path: "/" };

export function schemaUrl(path: string) {
  return new URL(path, SITE_URL).href;
}

export function organizationSchema(contact: SiteContact) {
  const sameAs = [...new Set([contact.facebook, contact.youtube, contact.zaloOa].filter(Boolean))];
  return {
    "@type": "Organization",
    "@id": schemaUrl("/#organization"),
    name: contact.name.trim() || "An Tâm Express",
    url: contact.website,
    logo: contact.logo,
    telephone: contact.phone.trim() || undefined,
    address: contact.address ? {
      "@type": "PostalAddress",
      streetAddress: contact.address,
      addressCountry: "VN",
    } : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

export function articleSchema(post: BlogPost, path: string, contact: SiteContact) {
  const url = schemaUrl(path);
  const author = post.author ?? DEFAULT_ARTICLE_AUTHOR;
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
    author: {
      "@type": post.author ? "Person" : "Organization",
      name: author.name,
      url: author.profileUrl ? schemaUrl(author.profileUrl) : undefined,
    },
    publisher: organizationSchema(contact),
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
    provider: organizationSchema(contact),
  };
}

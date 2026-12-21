import Link from "next/link";
import { schemaUrl, type Breadcrumb } from "@/lib/structured-data";

export default function DetailStructuredData({
  breadcrumbs,
  entity,
  breadcrumbClassName = "mx-auto max-w-7xl px-5 py-3 sm:px-8",
}: {
  breadcrumbs: [Breadcrumb, Breadcrumb, ...Breadcrumb[]];
  breadcrumbClassName?: string;
  entity?: { "@type": "Article" | "Service" } & Record<string, unknown>;
}) {
  const last = breadcrumbs.length - 1;
  const trail = {
    "@type": "BreadcrumbList",
    "@id": `${schemaUrl(breadcrumbs[last].path)}#breadcrumb`,
    itemListElement: breadcrumbs.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: schemaUrl(path),
    })),
  };
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": entity ? [entity, trail] : [trail],
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      <nav aria-label="Đường dẫn phân cấp" className={breadcrumbClassName}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
          {breadcrumbs.map(({ name, path }, index) => (
            <li key={path} className="flex min-w-0 items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === last ? (
                <span aria-current="page" className="break-words font-medium text-slate-900">{name}</span>
              ) : (
                <Link href={path} className="underline-offset-4 hover:underline">{name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

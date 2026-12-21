type Heading = {
  id: string;
  level: string;
  text: string;
};

// The dashboard sanitizer has already removed attributes from heading tags.
export function buildContentToc(content: string) {
  const headings: Heading[] = [];
  const ids = new Set<string>();
  const html = content.replace(
    /<h([2-4])>([\s\S]*?)<\/h\1>/g,
    (heading: string, level: string, innerHtml: string) => {
      const text = innerHtml
        .replace(/<br\s*\/?>/g, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&(amp|lt|gt);/g, (_, entity: "amp" | "lt" | "gt") => (
          { amp: "&", lt: "<", gt: ">" }[entity]
        ))
        .replace(/\s+/g, " ")
        .trim();

      if (!text) return heading;

      const slug = text.toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const baseId = `noi-dung-trang-${slug || headings.length + 1}`;
      let id = baseId;
      for (let suffix = 2; ids.has(id); suffix += 1) id = `${baseId}-${suffix}`;

      ids.add(id);
      headings.push({ id, level, text });
      return `<h${level} id="${id}">${innerHtml}</h${level}>`;
    },
  );

  return { html, headings };
}

const indent: Record<string, string> = { "2": "pl-3", "3": "pl-6", "4": "pl-9" };
const title = "Mục lục";

export default function ContentToc({ headings, mobile = false, sticky = true, scrollInside = true }: {
  headings: Heading[];
  mobile?: boolean;
  sticky?: boolean;
  scrollInside?: boolean;
}) {
  if (headings.length < 2) return null;
  const links = (
    <ol className="space-y-1">
      {headings.map(({ id, level, text }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            className={`block break-words rounded-md py-2 pr-3 text-sm leading-snug text-slate-700 hover:bg-orange-50 hover:text-slate-950 ${indent[level]}`}
          >
            {text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (mobile) {
    return (
      <details className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-3 lg:hidden">
        <summary className="cursor-pointer rounded-md px-2 py-1 font-bold text-slate-900">
          {title} <span className="ml-1 text-sm font-medium text-slate-600">({headings.length} mục)</span>
        </summary>
        <nav aria-label={title} className="mt-2 max-h-[50dvh] overflow-y-auto border-t border-slate-200 pt-2">
          {links}
        </nav>
      </details>
    );
  }

  return (
    <nav
      aria-label={title}
      className={[
        "hidden flex-col self-start rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex",
        scrollInside ? "max-h-[calc(100dvh-8rem)]" : "",
        sticky ? "sticky top-28" : "",
      ].join(" ")}
    >
      <p className="shrink-0 border-b border-slate-200 px-3 pb-3 font-bold text-slate-900">{title}</p>
      <div className={scrollInside ? "min-h-0 overflow-y-auto pt-2" : "pt-2"}>{links}</div>
    </nav>
  );
}

import sitemap from "../sitemap";

export const revalidate = 60;

export async function GET() {
  const pages = await sitemap();
  return new Response(pages.map(({ url }) => url).join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

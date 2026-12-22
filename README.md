This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

Copy `.env.example` to `.env.local` and set `DASHBOARD_PUBLIC_SITE_KEY`. Set the same variable in the deployment environment. Next.js sends the key from the server to `DASHBOARD_API_URL`.

DASHBOARD supplies store contacts, service categories, routes, published articles and pages, FAQs, gallery photos, partners, and reviews. Quotes are submitted to DASHBOARD as `QUOTE` entries. The shipping calculator uses its original Google Sheets CSV and calculation rules for weight, dimensional weight and price tiers.

## Article bylines and organization profiles

For published posts, the DASHBOARD API can include optional author and reviewedBy objects, each with a name and a profileUrl. Use the real contributor’s name and link to their published profile with their expertise and experience. A profile can be a root-relative path to a published DASHBOARD page or an external HTTPS URL. The article byline and the Article schema use the same author record. Posts without a named author are attributed to An Tâm Express and link to the company profile.

The homepage Organization schema reads Facebook, YouTube and the Zalo Official Account from social.facebook, social.youtube and social.zaloOa in DASHBOARD site settings.

## Listed service prices

The homepage and `/bang-gia` display the listed price and unit configured on each published DASHBOARD service. The shipping calculator uses its separate Google Sheets CSV.

## Content updates and crawl endpoints

Public reads are cached for 60 seconds. For immediate updates, configure the DASHBOARD frontend webhook to POST to `/api/webhooks/revalidate` (or `/api/revalidate`) and set the same `REVALIDATION_SECRET` in the deployment environment. The receiver verifies the public site key and DASHBOARD signature. Keep the revalidation secret server-side. The webhook accepts targeted catalog, article, page, FAQ, gallery, store-settings and full-site invalidation. A signed health check returns an acknowledgement without refreshing the cache. Use the shipping-rates scope to refresh the cached Google Sheets rates shared by the calculators.

The site exposes `/robots.txt` and `/sitemap.xml`. The footer reads published legal and policy pages from DASHBOARD. Each published page is served at its CMS slug.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on LiteSpeed

Run `npm run build` to produce the deployable package in `.next/standalone`. The build copies `public` and `.next/static` into the package. Deploy the entire directory from one build and restart the Node process with `node server.js` from that directory.

Merge the rules from [deploy/litespeed.htaccess](deploy/litespeed.htaccess) at the top of the domain’s active document-root .htaccess before application routing rules. These rules redirect HTTP and www requests to https://khocantho.klatexpress.com and remove X-Powered-By from public responses. The Next.js middleware applies the same canonical redirect when a request reaches the app. If LiteSpeed runs behind a reverse proxy, configure that proxy to forward the original request protocol.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

// app/layout.tsx
import type { Metadata } from "next";
import { getCompanyPageLinks, getPolicyLinks, getRoutePricing, getServiceCategories, getSiteContact, getSiteSeo, getStoreBranches, SITE_URL } from "@/lib/dashboard";
import { SiteContactProvider } from "@/components/Layout/SiteContactProvider";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

import Navbar from "@/components/Layout/navbar";
import Footer from "@/components/Layout/footer";
import FinalCTA from "@/components/Layout/FinalCTA";
import Locations from "@/components/Home/Locations";
import FloatingButtons from "@/components/Layout/FloatingButtons";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
// Tối ưu font loading với CSS Variables
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const interVietnamese = localFont({
  src: "./fonts/inter-vietnamese.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter-vietnamese",
  adjustFontFallback: false,
  declarations: [{
    prop: "unicode-range",
    value: "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB",
  }],
});

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSeo();
  return {
    metadataBase: new URL(SITE_URL),
    viewport: { width: "device-width", initialScale: 1 },
    verification: {
      google: Array.from(new Set(
        ["ZBDrqly06P7btOLUa1MxjsDh0L7EU8-HMPQbafuw3Sw", seo.googleVerification]
          .filter((token): token is string => Boolean(token)),
      )),
      other: {
        "dmca-site-verification": "MXhpZStWSjBmVVJYdDBuTEZ1OS9EcE1CTlZweWJxNzlPcmYydjdrTXFVOD01",
      },
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [contact, seo, branches, routes, categories, policies, companyPages] = await Promise.all([
    getSiteContact(),
    getSiteSeo(),
    getStoreBranches(),
    getRoutePricing(),
    getServiceCategories(),
    getPolicyLinks(),
    getCompanyPageLinks(),
  ]);
  return (
    <html lang="vi" className="scroll-smooth">
      {seo.gtmId ? <GoogleTagManager gtmId={seo.gtmId} /> : seo.ga4Id && <GoogleAnalytics gaId={seo.ga4Id} />}
      <body
        className={`${inter.variable} ${interVietnamese.variable} font-sans bg-brand-light text-slate-800 antialiased selection:bg-brand-orange selection:text-white flex flex-col min-h-screen`}
      >
        {seo.gtmId && <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${seo.gtmId}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>}
        <SiteContactProvider value={contact}>
          <Navbar
            routes={routes.map(({ slug, title, categorySlug }) => ({ slug, title, categorySlug }))}
            categories={categories.filter((category) => category.itemCount > 0).map(({ slug, name }) => ({ slug, name }))}
            companyPages={companyPages}
          />
          <main className="flex-grow pt-20">{children}</main>
          <Locations branches={branches} tel={contact.tel} />
          <FinalCTA />
          <FloatingButtons />
          <Footer contact={contact} branches={branches} policies={policies} routes={routes.filter((route) => route.isFeatured || route.categorySlug === "pho-bien-nhat").slice(0, 5).map(({ slug, title }) => ({ slug, title }))} />
        </SiteContactProvider>
      </body>
    </html>
  );
}

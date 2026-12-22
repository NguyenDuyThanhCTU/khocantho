'use client'
import CmsImage from "@/components/ui/CmsImage";
import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { RoutePricing, SiteContact, StoreBranch } from "@/lib/dashboard";
import { useEffect, useState } from "react";

type Props = {
  contact: SiteContact;
  branches: StoreBranch[];
  routes: Pick<RoutePricing[number], "slug" | "title">[];
  policies: { slug: string; title: string }[];
};

export default function Footer({ contact, branches, routes, policies }: Props) {
  const channels = [
    {
      name: "Facebook",
      href: contact.facebook,
      image: "https://dashboard.dnaagency.com.vn/api/public/media/3bc40335-79e0-4a9d-b375-9ec2aab056c3",
    },
    {
      name: "Zalo",
      href: contact.zalo,
      image: "https://dashboard.dnaagency.com.vn/api/public/media/8557a0f5-452b-4f27-b823-f25693988d93",
    },
    {
      name: "TikTok",
      href: contact.tiktok,
      image: "https://dashboard.dnaagency.com.vn/api/public/media/bc64e51a-0e5c-4986-b4f2-9287c592bc52",
    },
  ].filter(({ href }) => Boolean(href));


    const [dmcaUrl, setDmcaUrl] = useState(
    "https://www.dmca.com/Protection/Status.aspx?ID=7dd35b48-ff2b-4396-9248-30ff209f2131"
  );

  useEffect(() => {
    setDmcaUrl(
      `https://www.dmca.com/Protection/Status.aspx?ID=7dd35b48-ff2b-4396-9248-30ff209f2131&refurl=${encodeURIComponent(
        window.location.origin + window.location.pathname
      )}`
    );
  }, []);

  return (
    <footer className="bg-brand-navy pt-16 pb-6 text-slate-300">
      <div className="container mx-auto px-4 md:px-8">
        <div className="mb-12 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-6">
            <Link href="/" className="block font-bold text-white">
              {contact.logo ? <CmsImage className="h-auto w-40" alt={contact.name} src={contact.logo} width={160} height={48} /> : contact.name}
            </Link>
            <p className="text-sm leading-relaxed text-slate-300">
              Đối tác vận chuyển quốc tế tin cậy của bạn. Chúng tôi chuyên cung cấp giải pháp logistics toàn diện từ Miền Tây đi khắp thế giới với cam kết an toàn, nhanh chóng và tối ưu chi phí.
            </p>
            {channels.length > 0 && (
              <nav aria-label="Kênh truyền thông">
                <ul className="flex flex-wrap gap-2">
                  {channels.map(({ name, href, image }) => (
                    <li key={name}>
                      <a
                        href={href}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <Image src={image} alt={name} aria-hidden="true" width={20} height={20} unoptimized className="h-5 w-5 shrink-0 rounded-full bg-white object-contain" />
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <div className="py-3">
  <a
    target="_blank"
    rel="noopener noreferrer"
    href={dmcaUrl}
    title="DMCA.com Protection Status"
    className="dmca-badge"
  >
    <Image
      unoptimized
      src="https://images.dmca.com/Badges/dmca_protected_sml_120m.png?ID=7dd35b48-ff2b-4396-9248-30ff209f2131"
      alt="DMCA.com Protection Status"
      width={121}
      height={24}
    />
  </a>
</div>
          </div>
          {routes.length > 0 && (
            <div>
              <h2 className="mb-6 text-lg font-semibold text-white">Dịch vụ nổi bật</h2>
              <ul className="space-y-3 text-sm">
                {routes.map(({ slug, title }) => (
                  <li key={slug}><Link href={`/dich-vu/${encodeURIComponent(slug)}`} className="transition-colors hover:text-brand-orange">{title}</Link></li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="mb-6 text-lg font-semibold text-white">Chính sách</h2>
            <ul className="space-y-3 text-sm">
              {policies.map(({ slug, title }) => (
                <li key={slug}><Link href={`/${slug.split("/").map(encodeURIComponent).join("/")}`} className="transition-colors hover:text-brand-orange">{title}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-6 text-lg font-semibold text-white">Liên hệ &amp; kho bãi</h2>
            <ul className="space-y-4 text-sm">
              {branches.map((branch) => (
                <li key={branch.id} className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
                  <span><Link className="font-bold text-white" href={`/#${branch.id}`}>{branch.name}</Link>{" — "}{branch.address}</span>
                </li>
              ))}
              {contact.tel && (
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-brand-orange" />
                  <span>Hotline <Link href={contact.tel}>{contact.phone}</Link></span>
                </li>
              )}
              {contact.email && (
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-brand-orange" />
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-700/50 pt-8 text-xs text-slate-400 md:flex-row">
          <p>© {new Date().getFullYear()} <Link href={contact.website}>{new URL(contact.website).hostname}</Link></p>
          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            <Link href="/#phan-hoi-khach-hang" className="hover:text-white">Phản hồi khách hàng</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

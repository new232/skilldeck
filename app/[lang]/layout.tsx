import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IBM_Plex_Mono, IBM_Plex_Sans_KR, Space_Grotesk } from "next/font/google";
import { LangSwitch } from "@/components/LangSwitch";
import { catalog } from "@/lib/catalog";
import { dict, isLang, LANGS, type Lang } from "@/lib/i18n";
import "../globals.css";

const plexKr = IBM_Plex_Sans_KR({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-plex-kr", display: "swap", preload: false });
const grotesk = Space_Grotesk({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" });

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = dict[isLang(lang) ? lang : "ko"];
  return {
    title: { default: `${t.siteName} · ${t.tagline}`, template: `%s · ${t.siteName}` },
    description: t.heroLede,
    alternates: { languages: { ko: "/ko/", en: "/en/" } },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const t = dict[lang];
  return (
    <html lang={lang} className={`${plexKr.variable} ${grotesk.variable} ${plexMono.variable}`}>
      <body>
        <header className="site-header">
          <div className="wrap">
            <Link href={`/${lang}/`} className="logo">
              <span className="logo-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="var(--accent-ink)" strokeWidth="2.6" strokeLinecap="round">
                  <circle cx="10.5" cy="10.5" r="6" />
                  <path d="m19.5 19.5-4.2-4.2" />
                </svg>
              </span>
              <span className="logo-text">{t.siteName}</span>
            </Link>
            <nav className="nav" aria-label="Main">
              <Link href={`/${lang}/bundles/`}>{t.navBundles}</Link>
              <Link href={`/${lang}/about/`} className="hide-sm">
                {t.navAbout}
              </Link>
              <LangSwitch lang={lang} />
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <p>{t.footerNote}</p>
            <p className="data">{t.footerData(catalog.count, catalog.updatedAt)}</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

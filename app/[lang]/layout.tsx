import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bricolage_Grotesque, Do_Hyeon, IBM_Plex_Mono, IBM_Plex_Sans_KR } from "next/font/google";
import { AuthButton } from "@/components/AuthButton";
import { LangSwitch } from "@/components/LangSwitch";
import { LogoMark } from "@/components/Logo";
import { bt } from "@/lib/board";
import { catalog } from "@/lib/catalog";
import { dict, isLang, LANGS, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import "../globals.css";

const plexKr = IBM_Plex_Sans_KR({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-plex-kr", display: "swap", preload: false });
const bricolage = Bricolage_Grotesque({ weight: ["500", "700", "800"], subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const doHyeon = Do_Hyeon({ weight: "400", subsets: ["latin"], variable: "--font-dohyeon", display: "swap", preload: false });
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eff0f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1018" },
  ],
};

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const l: Lang = isLang(lang) ? lang : "ko";
  const t = dict[l];
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${SITE.name[l]} · ${t.tagline}`, template: `%s · ${SITE.name[l]}` },
    description: t.heroLede,
    alternates: { canonical: `/${l}/`, languages: { ko: "/ko/", en: "/en/" } },
    openGraph: {
      type: "website",
      siteName: SITE.name[l],
      title: `${SITE.name[l]} · ${t.tagline}`,
      description: t.heroLede,
      locale: l === "ko" ? "ko_KR" : "en_US",
      images: [{ url: `/og-${l}.png`, width: 1200, height: 630, alt: `${SITE.name[l]} · ${t.tagline}` }],
    },
    twitter: { card: "summary_large_image", title: SITE.name[l], description: t.heroLede, images: [`/og-${l}.png`] },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const t = dict[lang];
  return (
    <html lang={lang} className={`${plexKr.variable} ${bricolage.variable} ${doHyeon.variable} ${plexMono.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          {lang === "ko" ? "본문으로 건너뛰기" : "Skip to content"}
        </a>
        <header className="site-header">
          <div className="wrap-wide header-inner">
            <Link href={`/${lang}/`} className="logo">
              <LogoMark size={32} />
              <span className="logo-text">{SITE.name[lang]}</span>
            </Link>
            <nav className="nav" aria-label="Main">
              {/* 휴대폰에서는 로고가 같은 곳으로 가니까 숨겨요 */}
              <Link href={`/${lang}/`} className="hide-xs">
                {t.navExplore}
              </Link>
              <Link href={`/${lang}/bundles/`}>{t.navBundles}</Link>
              <Link href={`/${lang}/requests/`}>{lang === "ko" ? "요청" : "Requests"}</Link>
              <Link href={`/${lang}/about/`} className="hide-sm hide-md">
                {t.navAbout}
              </Link>
            </nav>
            <div className="header-actions">
              <LangSwitch lang={lang} />
              <AuthButton lang={lang} />
            </div>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer">
          <div className="wrap-wide footer-inner">
            <div className="footer-brand">
              <span className="logo">
                <LogoMark size={28} />
                {SITE.name[lang]}
              </span>
              <p>{t.footerNote}</p>
              <p className="data">{t.footerData(catalog.count, catalog.updatedAt)}</p>
            </div>
            <nav className="footer-col" aria-label={t.footerAbout}>
              <strong>{t.footerAbout}</strong>
              {/* 휴대폰에서는 로고가 같은 곳으로 가니까 숨겨요 */}
              <Link href={`/${lang}/`} className="hide-xs">
                {t.navExplore}
              </Link>
              <Link href={`/${lang}/bundles/`}>{t.navBundles}</Link>
              <Link href={`/${lang}/requests/`}>{bt[lang].board}</Link>
              <Link href={`/${lang}/about/`}>{t.navAbout}</Link>
            </nav>
            <nav className="footer-col" aria-label={t.footerHelp}>
              <strong>{t.footerHelp}</strong>
              <Link href={`/${lang}/contact/`}>{t.navContact}</Link>
              <Link href={`/${lang}/terms/`}>{t.navTerms}</Link>
              <Link href={`/${lang}/privacy/`}>{lang === "ko" ? "개인정보처리방침" : "Privacy"}</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

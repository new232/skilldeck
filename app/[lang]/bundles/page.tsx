import type { Metadata } from "next";
import Link from "next/link";
import { bundles, bundleSkills } from "@/lib/bundles";
import { dict, isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: dict[isLang(lang) ? lang : "ko"].bundlesTitle };
}

export default async function BundlesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const t = dict[lang];
  return (
    <div className="page">
      <div className="wrap">
        <h1 className="page-title">{t.bundlesTitle}</h1>
        <p className="page-lede">{t.bundlesLede}</p>
        <div className="bundle-grid">
          {bundles.map((b) => (
            <Link key={b.slug} href={`/${lang}/bundles/${b.slug}/`} className="bundle-card">
              <strong>{b[lang].title}</strong>
              <span>{b[lang].sub}</span>
              <em>{t.skillsInBundle(bundleSkills(b).length)} →</em>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

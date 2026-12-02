import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SkillCard } from "@/components/SkillCard";
import { bundleBySlug, bundles, bundleSkills } from "@/lib/bundles";
import { dict, isLang, LANGS, type Lang } from "@/lib/i18n";

type Params = { lang: string; slug: string };

export function generateStaticParams() {
  return LANGS.flatMap((lang) => bundles.map((b) => ({ lang, slug: b.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const b = bundleBySlug(slug);
  if (!b || !isLang(lang)) return {};
  return { title: b[lang].title, description: b[lang].intro };
}

export default async function BundlePage({ params }: { params: Promise<Params> }) {
  const { lang: raw, slug } = await params;
  const b = bundleBySlug(slug);
  if (!b || !isLang(raw)) notFound();
  const lang: Lang = raw;
  const t = dict[lang];
  const list = bundleSkills(b);
  return (
    <div className="page">
      <div className="wrap-wide">
        <Link href={`/${lang}/bundles/`} className="crumb">
          {lang === "ko" ? "꾸러미 목록으로" : "All bundles"}
        </Link>
        <h1 className="page-title">{b[lang].title}</h1>
        <p className="page-lede">{b[lang].intro}</p>
        <div className="results-head">
          <h2>
            {t.skillsInBundle(list.length)}
            <span className="n">{lang === "ko" ? "설치 많은 순" : "most installed first"}</span>
          </h2>
        </div>
        <div className="tiles">
          {list.map((s) => (
            <SkillCard key={s.id} skill={s} lang={lang} />
          ))}
        </div>
      </div>
    </div>
  );
}

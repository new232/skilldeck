import Link from "next/link";
import { Suspense } from "react";
import { SearchExperience } from "@/components/SearchExperience";
import { SkillCover } from "@/components/SkillCover";
import { bundles, bundleSkills } from "@/lib/bundles";
import { catalog } from "@/lib/catalog";
import { dict, isLang, type Lang } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const t = dict[lang];

  const heading = (
    <>
      <p className="eyebrow">{lang === "ko" ? `AI 에이전트 스킬 ${catalog.count}개를 쉬운 말로` : `${catalog.count} AI agent skills, in plain words`}</p>
      <h1>
        {lang === "ko" ? (
          <>
            무엇을 <span className="accent">하고 싶으세요?</span>
          </>
        ) : (
          <>
            What do you <span className="accent">want to do?</span>
          </>
        )}
      </h1>
      <p className="lede">{t.heroLede}</p>
    </>
  );

  return (
    <>
      <Suspense fallback={<div style={{ height: 420 }} />}>
        <SearchExperience lang={lang} heading={heading} />
      </Suspense>

      <section className="section">
        <div className="wrap-wide">
          <div className="section-head">
            <div>
              <h2>{t.bundlesTitle}</h2>
              <p className="section-lede">{t.bundlesLede}</p>
            </div>
            <Link href={`/${lang}/bundles/`} className="text-link">
              {t.seeAll} →
            </Link>
          </div>
          <div className="bundle-grid">
            {bundles.map((b) => {
              const list = bundleSkills(b);
              return (
                <Link key={b.slug} href={`/${lang}/bundles/${b.slug}/`} className="bundle-card">
                  <div className="collage" aria-hidden="true">
                    {list.slice(0, 3).map((s) => (
                      <SkillCover key={s.id} skill={s} />
                    ))}
                  </div>
                  <div className="bundle-text">
                    <strong>{b[lang].title}</strong>
                    <span>{b[lang].sub}</span>
                    <em>{t.skillsInBundle(list.length)}</em>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap-wide">
          <div className="section-head">
            <h2>{t.stepsTitle}</h2>
          </div>
          <div className="steps">
            <div className="intro">
              <h3>{t.whatIsSkill}</h3>
              <p>{t.whatIsSkillBody}</p>
            </div>
            {t.steps.map(([h, p], i) => (
              <div className="step" key={h}>
                <span className="num">{i + 1}</span>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

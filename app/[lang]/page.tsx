import Link from "next/link";
import { Suspense } from "react";
import { HeroDeck } from "@/components/HeroDeck";
import { SearchExperience, SearchFallback } from "@/components/SearchExperience";
import { SkillCover } from "@/components/SkillCover";
import { bundles, bundleSkills } from "@/lib/bundles";
import { dict, isLang, type Lang } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const t = dict[lang];

  const heading = (
    <>
      <h1>{lang === "ko" ? "무엇을 하고 싶으세요?" : "What do you want to do?"}</h1>
      <p className="lede">{t.heroLede}</p>
    </>
  );

  const browse = (
    <>
      <section className="section">
        <div className="wrap-wide">
          <div className="section-head">
            <div>
              <h2>{t.bundlesTitle}</h2>
              <p className="section-lede">{t.bundlesLede}</p>
            </div>
            <Link href={`/${lang}/bundles/`} className="text-link">
              {t.seeAll}
            </Link>
          </div>
          <div className="bundle-grid">
            {bundles.slice(0, 8).map((b) => {
              const list = bundleSkills(b);
              return (
                <Link key={b.slug} href={`/${lang}/bundles/${b.slug}/`} className="bundle-card">
                  <div className="collage" aria-hidden="true">
                    {list.slice(0, 3).map((s) => (
                      <SkillCover key={s.id} skill={s} bare />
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
  const props = { lang, heading, aside: <HeroDeck lang={lang} />, children: browse };

  // 주소의 검색어를 읽는 부분만 브라우저에서 바꿔 그려요. 미리 만든 HTML에는 검색 전 화면이 그대로 들어가요.
  return (
    <Suspense fallback={<SearchFallback {...props} />}>
      <SearchExperience {...props} />
    </Suspense>
  );
}

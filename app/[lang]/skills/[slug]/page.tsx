import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { SkillCard } from "@/components/SkillCard";
import { SkillCover } from "@/components/SkillCover";
import { avatarUrl, installCommand, ownerOf, related, skillBySlug, skills, slugOf } from "@/lib/catalog";
import { compactNum, dict, fmtNum, isLang, LANGS, title, topicName, type Lang } from "@/lib/i18n";
import { flagText, riskLabel } from "@/lib/risk";

type Params = { lang: string; slug: string };

export function generateStaticParams() {
  return LANGS.flatMap((lang) => skills.map((s) => ({ lang, slug: slugOf(s) })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const s = skillBySlug(slug);
  if (!s || !isLang(lang)) return {};
  return { title: title(s, lang), description: `${s.skillId} (${s.source}) — ${lang === "ko" ? s.ko : s.en}` };
}

export default async function SkillPage({ params }: { params: Promise<Params> }) {
  const { lang: raw, slug } = await params;
  const s = skillBySlug(slug);
  if (!s || !isLang(raw)) notFound();
  const lang: Lang = raw;
  const t = dict[lang];
  const cmd = installCommand(s);
  const owner = ownerOf(s);
  const similar = related(s, 4);
  const risk = s.risk ?? { level: "low", flags: [] };
  const riskText = riskLabel(risk.level, lang);

  return (
    <div className="page">
      <div className="wrap-wide">
        <Link href={`/${lang}/`} className="crumb">
          {t.back}
        </Link>

        <div className="detail">
          <div className="detail-main">
            <div className="detail-cover">
              <SkillCover skill={s} large />
            </div>

            <div className="detail-head">
              <div className="owner-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={avatarUrl(owner, 64)} alt="" width={32} height={32} />
                <div>
                  <span className="mono" translate="no">{s.source}</span>
                  <span className="sub mono">{s.skillId}</span>
                </div>
              </div>
              <h1>{title(s, lang)}</h1>
              <div className="badges">
                {s.official && <span className="badge official">{t.official}</span>}
                {riskText && <span className={`badge risk-${risk.level}`}>{riskText}</span>}
                {s.topics.map((tag) => (
                  <Link key={tag} href={`/${lang}/?topic=${encodeURIComponent(tag)}`} className="badge badge-link">
                    {topicName(tag, lang)}
                  </Link>
                ))}
              </div>
            </div>

            <section className="panel">
              <h2>{t.riskTitle}</h2>
              {risk.flags.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  {t.riskNone}
                </p>
              ) : (
                <ul className="risk-list">
                  {risk.flags.map((f) => (
                    <li key={f}>{flagText(f, lang)}</li>
                  ))}
                </ul>
              )}
              <p className="fineprint">{t.riskNote}</p>
            </section>

            {s.desc && (
              <section className="panel">
                <h2>{t.original}</h2>
                <blockquote className="quote" lang="en">
                  {s.desc}
                </blockquote>
                <p className="fineprint">{t.originalNote}</p>
              </section>
            )}
          </div>

          <aside className="detail-side">
            <div className="panel sticky">
              <h2>{t.installTitle}</h2>
              <ol className="install-steps">
                {t.installSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="cmd cmd-lg">
                <code translate="no">{cmd}</code>
                <CopyButton text={cmd} label={t.copy} done={t.copied} />
              </div>

              <div className="stat-row">
                {s.installs > 0 && (
                  <div>
                    <strong>{compactNum(s.installs, lang)}</strong>
                    <span>{lang === "ko" ? "설치" : "installs"}</span>
                  </div>
                )}
                {(s.stars ?? 0) > 0 && (
                  <div>
                    <strong>{compactNum(s.stars ?? 0, lang)}</strong>
                    <span>{t.stars}</span>
                  </div>
                )}
              </div>

              <dl className="facts">
                <dt>{t.owner}</dt>
                <dd className="mono">{owner}</dd>
                {s.installs > 0 && (
                  <>
                    <dt>{lang === "ko" ? "설치 수" : "Installs"}</dt>
                    <dd>
                      {fmtNum(s.installs, lang)} <span className="muted small">({t.collected(s.collectedAt)})</span>
                    </dd>
                  </>
                )}
                {s.tools.length > 0 && (
                  <>
                    <dt>{t.compat}</dt>
                    <dd>{s.tools.join(", ")}</dd>
                  </>
                )}
              </dl>
              <div className="links">
                {s.via !== "github" && (
                  <a href={`https://skills.sh/${s.source}/${s.skillId}`} target="_blank" rel="noopener noreferrer">
                    {t.viewSkills} <Icon name="external" size={14} />
                  </a>
                )}
                <a href={`https://github.com/${s.source}`} target="_blank" rel="noopener noreferrer">
                  {t.viewGithub} <Icon name="external" size={14} />
                </a>
              </div>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="section" style={{ paddingBottom: 0 }}>
            <div className="section-head">
              <h2>{t.relatedTitle}</h2>
            </div>
            <div className="tiles">
              {similar.map((x) => (
                <SkillCard key={x.id} skill={x} lang={lang} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

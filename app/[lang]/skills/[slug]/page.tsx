import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { SkillCard } from "@/components/SkillCard";
import { installCommand, related, skillBySlug, skills, slugOf } from "@/lib/catalog";
import { dict, fmtNum, isLang, LANGS, title, topicName, type Lang } from "@/lib/i18n";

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
  const similar = related(s, 3);

  return (
    <div className="page">
      <div className="wrap">
        <Link href={`/${lang}/`} className="crumb">
          {t.back}
        </Link>
        <div className="detail">
          <div>
            <div className="callno">
              <span>
                {s.source} / {s.skillId}
              </span>
            </div>
            <h1>{title(s, lang)}</h1>
            <div className="badges" style={{ marginBottom: 24 }}>
              {s.official && <span className="badge official">{t.official}</span>}
              {s.scripts && <span className="badge scripts">{t.scripts} · {t.scriptsNote}</span>}
              {s.topics.map((tag) => (
                <Link key={tag} href={`/${lang}/?topic=${encodeURIComponent(tag)}`} className="badge" style={{ textDecoration: "none" }}>
                  {topicName(tag, lang)}
                </Link>
              ))}
            </div>

            <section className="panel">
              <h2>{t.installTitle}</h2>
              <ol>
                {t.installSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="cmd">
                <code>{cmd}</code>
                <CopyButton text={cmd} label={t.copy} done={t.copied} />
              </div>
            </section>

            {s.desc && (
              <section className="panel">
                <h2>{t.original}</h2>
                <blockquote className="quote" lang="en">
                  {s.desc}
                </blockquote>
                <p style={{ margin: "10px 0 0", fontSize: "0.82rem", color: "var(--muted)" }}>{t.originalNote}</p>
              </section>
            )}
          </div>

          <aside className="panel">
            <dl className="facts">
              <dt>{t.source}</dt>
              <dd className="mono">{s.source}</dd>
              <dt>Skill</dt>
              <dd className="mono">{s.skillId}</dd>
              <dt>{lang === "ko" ? "설치 수" : "Installs"}</dt>
              <dd>
                {fmtNum(s.installs, lang)} <span style={{ color: "var(--muted)", fontSize: "0.82rem" }}>({t.collected(s.collectedAt)})</span>
              </dd>
              {s.tools.length > 0 && (
                <>
                  <dt>{t.compat}</dt>
                  <dd>{s.tools.join(", ")}</dd>
                </>
              )}
            </dl>
            <div className="links">
              <a href={`https://skills.sh/${s.source}/${s.skillId}`} target="_blank" rel="noopener noreferrer">
                {t.viewSkills} ↗
              </a>
              <a href={`https://github.com/${s.source}`} target="_blank" rel="noopener noreferrer">
                {t.viewGithub} ↗
              </a>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="section" style={{ paddingBottom: 0 }}>
            <div className="section-head">
              <h2>{t.relatedTitle}</h2>
            </div>
            <div className="grid">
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

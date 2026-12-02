import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { CopyLink } from "@/components/CopyLink";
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

              <div className="mobile-note">
                <strong>{lang === "ko" ? "설치는 컴퓨터에서 해요" : "Install on a computer"}</strong>
                <span>{lang === "ko" ? "휴대폰에서는 설치할 수 없어요. 주소를 복사해 두었다가 컴퓨터에서 열어 주세요." : "Skills can't be installed from a phone. Copy this page's link and open it on your computer."}</span>
                <CopyLink label={lang === "ko" ? "페이지 주소 복사" : "Copy page link"} done={t.copied} />
              </div>

              <details className="help">
                <summary>{lang === "ko" ? "터미널이 처음이라면" : "New to the terminal?"}</summary>
                {lang === "ko" ? (
                  <ol>
                    <li>
                      설치 명령은 <strong>Node.js</strong>가 있어야 돌아가요.{" "}
                      <a href="https://nodejs.org/ko/download" target="_blank" rel="noopener noreferrer">
                        nodejs.org
                      </a>
                      에서 LTS 버전을 내려받아 설치해 주세요. 한 번만 하면 돼요.
                    </li>
                    <li>
                      맥: <kbd>⌘</kbd> + <kbd>Space</kbd>를 누르고 “터미널”을 검색해 열어요. 윈도우: 시작 메뉴에서 “PowerShell”을 검색해 열어요.
                    </li>
                    <li>위의 명령을 복사해서 붙여넣고 Enter를 눌러요. 질문이 나오면 쓰는 에이전트(예: Claude Code)를 골라요.</li>
                    <li>에이전트를 다시 열면 스킬이 적용돼요. 평소처럼 일을 시키면 필요할 때 알아서 써요.</li>
                  </ol>
                ) : (
                  <ol>
                    <li>
                      The install command needs <strong>Node.js</strong>. Download the LTS version from{" "}
                      <a href="https://nodejs.org/en/download" target="_blank" rel="noopener noreferrer">
                        nodejs.org
                      </a>{" "}
                      and install it. You only do this once.
                    </li>
                    <li>
                      Mac: press <kbd>⌘</kbd> + <kbd>Space</kbd> and search for “Terminal”. Windows: search for “PowerShell” in the Start menu.
                    </li>
                    <li>Paste the command above and press Enter. When asked, pick the agent you use (for example, Claude Code).</li>
                    <li>Restart your agent. It uses the skill on its own when a task calls for it.</li>
                  </ol>
                )}
              </details>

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

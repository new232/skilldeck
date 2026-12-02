import Link from "next/link";
import { installCommand, slugOf, type Skill } from "@/lib/catalog";
import { compactNum, dict, title, topicName, type Lang } from "@/lib/i18n";
import type { Reason } from "@/lib/search";
import { CopyButton } from "./CopyButton";

export function SkillCard({ skill, lang, reasons }: { skill: Skill; lang: Lang; reasons?: Reason[] }) {
  const t = dict[lang];
  const href = `/${lang}/skills/${slugOf(skill)}/`;
  return (
    <article className="card">
      <div className="callno">
        <span title={skill.id}>
          {skill.source} / {skill.skillId}
        </span>
        <span className="installs">↓ {compactNum(skill.installs, lang)}</span>
      </div>
      <h3>
        <Link href={href}>{title(skill, lang)}</Link>
      </h3>
      {(skill.official || skill.scripts || skill.topics.length > 0) && (
        <div className="badges">
          {skill.official && <span className="badge official">{t.official}</span>}
          {skill.scripts && (
            <span className="badge scripts" title={t.scriptsNote}>
              {t.scripts}
            </span>
          )}
          {skill.topics.map((tag) => (
            <span key={tag} className="badge">
              {topicName(tag, lang)}
            </span>
          ))}
        </div>
      )}
      {reasons && reasons.length > 0 && (
        <div className="reasons">
          {t.why}:{" "}
          {reasons.slice(0, 3).map((r, i) => (
            <span key={r.kind + r.value}>
              {i > 0 && " · "}
              <mark>
                {r.kind === "topic" ? t.whyTopic(topicName(r.value, lang)) : r.kind === "tool" ? t.whyTool(r.value) : t.whyWord(r.value)}
              </mark>
            </span>
          ))}
        </div>
      )}
      <div className="card-foot">
        <div className="cmd">
          <code>{installCommand(skill)}</code>
          <CopyButton text={installCommand(skill)} label={t.copy} done={t.copied} />
        </div>
        <Link className="more" href={href} aria-label={`${t.details}: ${title(skill, lang)}`}>
          {t.details} →
        </Link>
      </div>
    </article>
  );
}

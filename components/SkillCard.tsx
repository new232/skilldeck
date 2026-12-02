import Link from "next/link";
import { avatarUrl, installCommand, ownerOf, slugOf, type Skill } from "@/lib/catalog";
import { compactNum, dict, title, topicName, type Lang } from "@/lib/i18n";
import { riskLabel } from "@/lib/risk";
import type { Reason } from "@/lib/search";
import { CopyButton } from "./CopyButton";
import { SkillCover } from "./SkillCover";

export function SkillCard({ skill, lang, reasons }: { skill: Skill; lang: Lang; reasons?: Reason[] }) {
  const t = dict[lang];
  const href = `/${lang}/skills/${slugOf(skill)}/`;
  const owner = ownerOf(skill);
  const risk = riskLabel(skill.risk?.level, lang);
  const name = title(skill, lang);
  return (
    <article className="tile">
      <div className="tile-cover">
        <Link href={href} tabIndex={-1} aria-hidden="true">
          <SkillCover skill={skill} />
        </Link>
        <div className="tile-flags">
          {skill.official && <span className="flag official">{t.official}</span>}
          {risk && <span className={`flag risk-${skill.risk?.level}`}>{risk}</span>}
          {skill.via === "github" && <span className="flag">GitHub</span>}
        </div>
        <div className="tile-hover">
          <div className="cmd">
            <code translate="no">{installCommand(skill)}</code>
            <CopyButton text={installCommand(skill)} label={t.copy} done={t.copied} />
          </div>
        </div>
      </div>

      <h3 className="tile-title">
        <Link href={href}>{name}</Link>
      </h3>

      {reasons && reasons.length > 0 && (
        <div className="reasons">
          {reasons.slice(0, 2).map((r) => (
            <mark key={r.kind + r.value}>
              {r.kind === "topic" ? t.whyTopic(topicName(r.value, lang)) : r.kind === "tool" ? t.whyTool(r.value) : t.whyWord(r.value)}
            </mark>
          ))}
        </div>
      )}

      <div className="tile-meta">
        <span className="owner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatarUrl(owner, 40)} alt="" width={20} height={20} loading="lazy" />
          <span translate="no">{owner}</span>
        </span>
        <span className="stats">
          {skill.installs > 0 && (
            <span title={t.installs(String(skill.installs))}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 2v8m0 0 3.5-3.5M8 10 4.5 6.5M3 13h10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {compactNum(skill.installs, lang)}
            </span>
          )}
          {(skill.stars ?? 0) > 0 && (
            <span title="GitHub stars">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="currentColor" />
              </svg>
              {compactNum(skill.stars ?? 0, lang)}
            </span>
          )}
        </span>
      </div>
    </article>
  );
}

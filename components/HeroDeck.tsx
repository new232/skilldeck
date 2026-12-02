import Link from "next/link";
import { skills, slugOf } from "@/lib/catalog";
import { compactNum, title, topicName, type Lang } from "@/lib/i18n";
import { SkillCover } from "./SkillCover";

// 히어로 오른쪽에 펼쳐 놓는 스킬 카드 세 장. 서로 다른 주제에서 골라 "이런 걸 찾을 수 있다"를 보여줘요.
const PICKS = ["juliusbrussee/caveman/caveman", "gamedev-skills/awesome-gamedev-agent-skills/game-feel", "anthropics/skills/frontend-design"];

export function HeroDeck({ lang }: { lang: Lang }) {
  const cards = PICKS.map((id) => skills.find((s) => s.id === id)).filter((s): s is NonNullable<typeof s> => Boolean(s));
  return (
    <div className="deck" aria-label={lang === "ko" ? "스킬 카드 예시" : "Example skill cards"}>
      {cards.map((s, i) => (
        <Link key={s.id} href={`/${lang}/skills/${slugOf(s)}/`} className={`deck-card deck-${i}`}>
          <div className="deck-art">
            <SkillCover skill={s} />
          </div>
          <div className="deck-body">
            <span className="deck-topic">{topicName(s.topics[0], lang)}</span>
            <strong>{title(s, lang)}</strong>
            <span className="deck-stat">
              {lang === "ko" ? `설치 ${compactNum(s.installs, lang)}회` : `${compactNum(s.installs, lang)} installs`}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

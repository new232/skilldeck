import Link from "next/link";
import { slugOf, type Skill } from "@/lib/catalog";
import { editorPicks, newestBatch } from "@/lib/curation";
import { title, topicName, type Lang } from "@/lib/i18n";
import { SkillCover } from "../SkillCover";
import { BoardRail } from "./BoardRail";

function RailCard({ skill, lang, note }: { skill: Skill; lang: Lang; note: string }) {
  return (
    <Link href={`/${lang}/skills/${slugOf(skill)}/`} className="rail-card">
      <SkillCover skill={skill} />
      <span className="rail-card-text">
        <strong>{title(skill, lang)}</strong>
        <span>{note}</span>
      </span>
    </Link>
  );
}

/** 홈 둘러보기: 에디터 추천 → 새로 들어온 스킬 → 요청 게시판. 가로로 넘겨 봐요. */
export function HomeRails({ lang }: { lang: Lang }) {
  const ko = lang === "ko";
  const picks = editorPicks();
  const fresh = newestBatch();
  const freshDate = fresh.at ? new Date(fresh.at).toLocaleDateString(ko ? "ko-KR" : "en-US", { month: "long", day: "numeric" }) : "";

  return (
    <div className="rails">
      {picks.length > 0 && (
        <section className="rail wrap-wide" aria-labelledby="rail-picks">
          <div className="rail-head">
            <h2 id="rail-picks">{ko ? "에디터가 고른 스킬" : "Editor's picks"}</h2>
            <p>{ko ? "설치 수보다 ‘처음 쓰는 사람에게 쓸모 있는지’로 골랐어요." : "Chosen for usefulness to newcomers, not install counts."}</p>
          </div>
          <div className="rail-row">
            {picks.map((p) => (
              <RailCard key={p.skill.id} skill={p.skill} lang={lang} note={ko ? p.ko : p.en} />
            ))}
          </div>
        </section>
      )}

      {fresh.list.length > 0 && (
        <section className="rail wrap-wide" aria-labelledby="rail-new">
          <div className="rail-head">
            <h2 id="rail-new">
              {ko ? "새로 들어온 스킬" : "Just added"} <span className="rail-badge">{fresh.list.length}</span>
            </h2>
            <p>{ko ? `${freshDate} 수집에서 처음 목록에 들어왔어요.` : `First collected on ${freshDate}.`}</p>
          </div>
          <div className="rail-row">
            {fresh.list.slice(0, 12).map((s) => (
              <RailCard key={s.id} skill={s} lang={lang} note={s.topics.slice(0, 2).map((t) => topicName(t, lang)).join(" · ")} />
            ))}
          </div>
        </section>
      )}

      <BoardRail lang={lang} />
    </div>
  );
}

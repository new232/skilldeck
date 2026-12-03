import { skills, type Skill } from "./catalog";

/**
 * 홈의 큐레이션 줄. 설치 수만으로는 안 보이는 "왜 이걸 봐야 하는지"를 한 줄로 붙여요.
 * 에디터 추천은 사람이 고른 목록이라, 스킬이 목록에서 빠지면 자동으로 건너뛰어요.
 */
export const EDITOR_PICKS: { id: string; ko: string; en: string }[] = [
  { id: "vercel-labs/skills/find-skills", ko: "스킬이 처음이라면 이것부터. 말로 물으면 찾아서 깔아 줘요.", en: "Start here: ask in plain words and it finds and installs skills." },
  { id: "juliusbrussee/caveman/caveman", ko: "답이 짧아져서 사용량이 눈에 띄게 줄어요.", en: "Shorter answers, noticeably lower usage." },
  { id: "k-dense-ai/scientific-agent-skills/markitdown", ko: "PDF·워드·엑셀을 AI가 읽기 좋은 글로. 토큰도 아껴요.", en: "PDF, Word and Excel into AI-friendly text, with fewer tokens." },
  { id: "anthropics/skills/frontend-design", ko: "‘AI가 만든 티’ 나는 화면에서 벗어나고 싶을 때.", en: "When your pages look AI-made and you want better." },
  { id: "mattpocock/skills/handoff", ko: "대화가 길어졌을 때 다른 에이전트에게 깔끔하게 넘겨요.", en: "Hand a long session to another agent cleanly." },
  { id: "gamedev-skills/awesome-gamedev-agent-skills/game-feel", ko: "흔들림·히트스톱으로 게임 타격감을 살려요.", en: "Screen shake and hit-stop that make games feel good." },
  { id: "obra/superpowers/systematic-debugging", ko: "버그를 고치기 전에 원인부터 찾게 해요.", en: "Finds the cause before trying fixes." },
  { id: "nomadamas/k-skill/hwp", ko: "한글(HWP) 문서를 AI가 읽고 쓸 수 있게.", en: "Lets AI read and write Hangul (HWP) documents." },
];

export function editorPicks(): { skill: Skill; ko: string; en: string }[] {
  const byId = new Map(skills.map((s) => [s.id, s]));
  return EDITOR_PICKS.flatMap((p) => {
    const skill = byId.get(p.id);
    return skill ? [{ skill, ko: p.ko, en: p.en }] : [];
  });
}

/** 가장 최근 수집 회차에 처음 들어온 스킬. 전부가 새것이면(첫 수집) 보여줄 의미가 없어 빈 목록. */
export function newestBatch(): { at: string; list: Skill[] } {
  const latest = skills.reduce((m, s) => (s.firstSeen && s.firstSeen > m ? s.firstSeen : m), "");
  if (!latest) return { at: "", list: [] };
  const list = skills.filter((s) => s.firstSeen === latest);
  return { at: latest, list: list.length < skills.length ? list : [] };
}

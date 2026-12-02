import type { Skill } from "./catalog";

// 사람들이 쓰는 말(한국어, 영어) → 주제 태그
const SYN: [string[], string][] = [
  [["토큰", "아끼", "절약", "줄이", "비용", "싸게", "짧게", "간결", "압축", "컨텍스트", "token", "tokens", "cheap", "cost", "concise", "shorter", "brief", "compress", "context", "save tokens"], "토큰절약"],
  [["게임", "겜", "레벨", "npc", "game", "games", "gamedev", "level"], "게임"],
  [["이펙트", "효과", "fx", "vfx", "파티클", "불꽃", "폭발", "타격", "흔들", "effect", "effects", "particle", "particles", "juice", "shake", "explosion", "game feel"], "이펙트"],
  [["애니메이션", "움직", "모션", "전환", "animation", "animate", "motion", "transition"], "애니메이션"],
  [["3d", "쓰리디", "three", "블렌더", "blender", "cad", "godot", "고도", "유니티", "unity", "threejs"], "3D"],
  [["pdf", "피디에프", "워드", "docx", "엑셀", "xlsx", "ppt", "피피티", "발표", "슬라이드", "문서", "마크다운", "노트", "옵시디언", "word", "excel", "pptx", "slides", "presentation", "document", "documents", "docs", "markdown", "notes", "obsidian"], "문서"],
  [["웹", "홈페이지", "사이트", "화면", "프론트", "react", "리액트", "next", "web", "website", "site", "homepage", "landing", "frontend"], "웹"],
  [["디자인", "예쁘", "이쁘", "ui", "ux", "배너", "포스터", "design", "pretty", "beautiful", "banner", "poster"], "디자인"],
  [["테스트", "검사", "점검", "test", "testing", "qa"], "테스트"],
  [["버그", "디버그", "디버깅", "에러", "오류", "느려", "bug", "bugs", "debug", "error", "slow", "crash"], "디버깅"],
  [["코드", "리뷰", "개발", "리팩", "git", "깃", "code", "review", "refactor", "coding"], "개발"],
  [["블로그", "글쓰기", "작문", "문장", "카피", "조사", "리서치", "write", "writing", "blog", "copy", "essay", "research", "article"], "글쓰기"],
  [["마케팅", "seo", "검색노출", "광고", "홍보", "marketing", "ads", "promo", "promotion"], "마케팅"],
  [["연동", "연결", "mcp", "api", "azure", "애저", "integrate", "integration", "connect"], "연동"],
  [["처음", "입문", "초보", "시작", "뭐부터", "beginner", "beginners", "start", "starting", "new to", "first time", "getting started"], "입문"],
  [["스킬 만들", "스킬만들", "스킬 제작", "나만의 스킬", "make a skill", "create a skill", "my own skill", "write a skill", "skill creator"], "스킬제작"],
  [["데이터", "데이터베이스", "sql", "supabase", "data", "database", "db", "postgres"], "데이터"],
  [["영상", "비디오", "동영상", "유튜브", "자막", "remotion", "video", "videos", "youtube", "caption", "captions", "subtitle"], "영상"],
  [["이미지", "그림", "사진", "일러스트", "스프라이트", "image", "images", "picture", "photo", "illustration", "sprite"], "이미지"],
  [["브라우저", "크롬", "자동화", "클릭", "browser", "chrome", "automate", "automation", "scrape"], "브라우저"],
  [["기획", "계획", "아이디어", "브레인스토밍", "설계", "plan", "planning", "idea", "ideas", "brainstorm"], "기획"],
  [["앱", "모바일", "react native", "리액트 네이티브", "app", "apps", "mobile", "ios", "android"], "앱"],
  [["오픈 모델", "오픈모델", "로컬", "올라마", "ollama", "라마", "llama", "qwen", "큐웬", "open model", "open models", "local model", "local llm"], "오픈모델"],
];

const MODELS: [string[], string][] = [
  [["헤르메스", "해르매스", "헤르매스", "해르메스", "hermes"], "Hermes"],
  [["클로드", "claude", "소넷", "오퍼스", "하이쿠", "sonnet", "opus", "haiku"], "Claude"],
  [["gpt", "지피티", "codex", "코덱스", "챗gpt", "chatgpt"], "Codex"],
  [["제미나이", "제미니", "gemini"], "Gemini"],
  [["커서", "cursor"], "Cursor"],
  [["큐웬", "qwen"], "Qwen"],
];
const UNKNOWN_MODELS = ["하데스", "hades"];

const STOP = new Set(["skill", "skills", "model", "models", "for", "the", "that", "with", "to", "and", "of", "in", "on", "a", "an", "me", "my", "find", "best", "good", "some", "something", "collection", "want", "need", "help", "how", "make", "build", "do"]);
const STOP_KO = ["스킬", "모델", "있어", "있나", "모아", "놓은", "맞는", "어울리는", "하는", "좋은", "추천", "알려줘", "찾아줘", "관련", "만들"];

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isAscii = (w: string) => /^[\x00-\x7f]+$/.test(w);
function hasWord(t: string, w: string): boolean {
  return isAscii(w) ? new RegExp("(^|[^a-z0-9])" + esc(w) + "(s|es)?([^a-z]|$)").test(t) : t.includes(w);
}

export type Analysis = { topics: string[]; models: string[]; unknownModel: string | null; words: string[] };

export function analyze(q: string): Analysis {
  const t = norm(q);
  const topics = new Set<string>();
  const models = new Set<string>();
  for (const [words, tag] of SYN) if (words.some((w) => hasWord(t, w))) topics.add(tag);
  for (const [words, m] of MODELS) if (words.some((w) => hasWord(t, w))) models.add(m);
  if (models.has("Hermes") || models.has("Qwen")) topics.add("오픈모델");
  const unknownModel = UNKNOWN_MODELS.find((w) => hasWord(t, w)) ?? null;
  const words = t
    .split(" ")
    .map((w) => w.replace(/(에|을|를|이|가|용|으로|로|은|는)$/, ""))
    .filter((w) => w.length > 1 && !STOP.has(w) && !STOP_KO.some((x) => w.startsWith(x)));
  return { topics: [...topics], models: [...models], unknownModel, words };
}

export type Reason = { kind: "topic" | "tool" | "word"; value: string };
export type Hit = { skill: Skill; score: number; reasons: Reason[] };

export function search(all: Skill[], q: string): { analysis: Analysis; hits: Hit[] } {
  const analysis = analyze(q);
  const hits: Hit[] = [];
  for (const skill of all) {
    let score = 0;
    const reasons: Reason[] = [];
    for (const tag of skill.topics) {
      if (analysis.topics.includes(tag)) {
        score += 3;
        reasons.push({ kind: "topic", value: tag });
      }
    }
    for (const m of skill.tools) {
      if (analysis.models.includes(m)) {
        score += 4;
        reasons.push({ kind: "tool", value: m });
      }
    }
    const hay = norm([skill.ko, skill.en, skill.desc, skill.name, skill.source].join(" "));
    for (const w of analysis.words) {
      if (hasWord(hay, w)) {
        score += 1;
        if (!reasons.some((r) => r.kind === "topic") && reasons.filter((r) => r.kind === "word").length < 2) reasons.push({ kind: "word", value: w });
      }
    }
    if (score > 0) hits.push({ skill, score, reasons });
  }
  hits.sort((a, b) => b.score - a.score || b.skill.installs - a.skill.installs);
  return { analysis, hits };
}

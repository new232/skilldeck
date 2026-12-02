import { skills as ALL, type Skill } from "./catalog";
import { TOPICS } from "./i18n";
import { bigrams, STOP_STEMS, tokenize } from "./korean";

// 사람들이 쓰는 말(한국어 줄기·영어) → 주제 태그. 형태소 분석 후의 줄기와도 맞춰 봐요.
const SYN: [string[], string][] = [
  [["토큰", "아끼", "절약", "줄이", "비용", "싸게", "짧게", "짧", "간결", "압축", "컨텍스트", "token", "cheap", "cost", "concise", "shorter", "brief", "compress", "context", "save tokens"], "토큰절약"],
  [["게임", "겜", "레벨", "npc", "game", "gamedev", "level"], "게임"],
  [["이펙트", "효과", "fx", "vfx", "파티클", "불꽃", "폭발", "타격", "타격감", "흔들", "effect", "particle", "juice", "shake", "explosion", "game feel"], "이펙트"],
  [["애니메이션", "움직", "모션", "전환", "animation", "animate", "motion", "transition"], "애니메이션"],
  [["3d", "쓰리디", "three", "블렌더", "blender", "cad", "godot", "고도", "유니티", "unity", "threejs"], "3D"],
  [["pdf", "피디에프", "워드", "docx", "엑셀", "xlsx", "ppt", "피피티", "발표", "발표자료", "슬라이드", "문서", "보고서", "마크다운", "노트", "옵시디언", "회의록", "word", "excel", "pptx", "slide", "presentation", "document", "doc", "markdown", "note", "obsidian", "report"], "문서"],
  [["변환", "바꿔", "바꾸", "바꿀", "마크다운으로", "텍스트로", "글로", "받아적", "받아 적", "추출", "hwp", "hwpx", "한글 문서", "한글파일", "한글 파일", "아래아한글", "음성", "녹음", "convert", "conversion", "to markdown", "to text", "transcribe", "transcript", "extract", "markitdown", "speech"], "변환"],
  [["연결", "연동해", "같이 쓰", "함께 쓰", "협업", "넘겨", "넘기", "검토", "두 번째 의견", "세컨드", "검토받", "병렬", "동시에", "여러 에이전트", "에이전트끼리", "하위 에이전트", "서브에이전트", "오케스트", "handoff", "second opinion", "delegate", "parallel", "subagent", "multi agent", "orchestrat", "pair", "worktree"], "에이전트연결"],
  [["기억", "메모리", "기록해", "저장해", "잊지", "이어서", "인수인계", "넘겨받", "claude.md", "클로드md", "memory", "remember", "context", "notes"], "기억"],
  [["웹", "홈페이지", "사이트", "웹사이트", "화면", "프론트", "react", "리액트", "next", "web", "website", "site", "homepage", "landing", "frontend"], "웹"],
  [["디자인", "예쁘", "이쁘", "ui", "ux", "배너", "포스터", "design", "pretty", "beautiful", "banner", "poster"], "디자인"],
  [["테스트", "검사", "점검", "test", "testing", "qa"], "테스트"],
  [["버그", "디버그", "디버깅", "에러", "오류", "느려", "느리", "bug", "debug", "error", "slow", "crash"], "디버깅"],
  [["코드", "리뷰", "개발", "리팩", "리팩토링", "git", "깃", "code", "review", "refactor", "coding"], "개발"],
  [["글", "블로그", "글쓰기", "작문", "문장", "카피", "조사", "리서치", "요약", "번역", "write", "writing", "blog", "copy", "essay", "research", "article", "summary", "summarize", "translate"], "글쓰기"],
  [["마케팅", "seo", "검색노출", "광고", "홍보", "marketing", "ads", "promo", "promotion"], "마케팅"],
  [["연동", "연결", "mcp", "api", "azure", "애저", "integrate", "integration", "connect"], "연동"],
  [["처음", "입문", "초보", "시작", "뭐부터", "beginner", "start", "new to", "first time", "getting started"], "입문"],
  [["스킬 만들", "스킬만들", "스킬 제작", "나만의 스킬", "make a skill", "create a skill", "my own skill", "write a skill", "skill creator"], "스킬제작"],
  [["데이터", "데이터베이스", "sql", "supabase", "data", "database", "db", "postgres", "분석", "analysis", "analytic"], "데이터"],
  [["영상", "비디오", "동영상", "유튜브", "자막", "remotion", "video", "youtube", "caption", "subtitle"], "영상"],
  [["이미지", "그림", "사진", "일러스트", "스프라이트", "image", "picture", "photo", "illustration", "sprite"], "이미지"],
  [["브라우저", "크롬", "자동화", "클릭", "browser", "chrome", "automate", "automation", "scrape"], "브라우저"],
  [["기획", "계획", "아이디어", "브레인스토밍", "설계", "plan", "planning", "idea", "brainstorm"], "기획"],
  [["앱", "모바일", "react native", "리액트 네이티브", "app", "mobile", "ios", "android"], "앱"],
  [["오픈 모델", "오픈모델", "로컬", "올라마", "ollama", "라마", "llama", "qwen", "큐웬", "open model", "local model", "local llm"], "오픈모델"],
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

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isAscii = (w: string) => /^[\x00-\x7f]+$/.test(w);
function hasWord(t: string, w: string): boolean {
  return isAscii(w) ? new RegExp("(^|[^a-z0-9])" + esc(w) + "(s|es)?([^a-z]|$)").test(t) : t.includes(w);
}

// ---------- 스킬 색인 (처음 한 번 만들어요) ----------
type Doc = { stems: Map<string, number>; grams: Set<string> };
const docCache = new WeakMap<Skill, Doc>();
let df: Map<string, number> | null = null;
let dfFor: Skill[] | null = null;

function docOf(s: Skill): Doc {
  let d = docCache.get(s);
  if (d) return d;
  const stems = new Map<string, number>();
  const grams = new Set<string>();
  const add = (text: string, weight: number) => {
    for (const tok of tokenize(text)) {
      for (const st of tok.stems) {
        if (STOP_STEMS.has(st)) continue;
        stems.set(st, Math.max(stems.get(st) ?? 0, weight));
        for (const g of bigrams(st)) grams.add(g);
      }
    }
  };
  add(s.ko, 3); // 쉬운 한국어 설명이 가장 중요
  add(s.en, 2);
  add(s.topics.map((t) => `${t} ${TOPICS[t]?.ko ?? ""} ${TOPICS[t]?.en ?? ""}`).join(" "), 2);
  add(`${s.skillId.replace(/[-_]/g, " ")} ${s.source.replace(/[/_-]/g, " ")}`, 2);
  add(s.desc, 1);
  d = { stems, grams };
  docCache.set(s, d);
  return d;
}

function docFreq(all: Skill[]): Map<string, number> {
  if (df && dfFor === all) return df;
  df = new Map();
  for (const s of all) for (const st of docOf(s).stems.keys()) df.set(st, (df.get(st) ?? 0) + 1);
  dfFor = all;
  return df;
}

// 전체 목록 기준 줄기 빈도 (핵심어 고르기용)
function corpusFreq(): Map<string, number> {
  return docFreq(ALL);
}

// ---------- 질문 분석 ----------
export type Analysis = { topics: string[]; models: string[]; unknownModel: string | null; words: string[]; keywords: string[] };

export function analyze(q: string): Analysis {
  const t = norm(q);
  const toks = tokenize(t);
  const stems = toks.flatMap((x) => x.stems);
  const topics = new Set<string>();
  const models = new Set<string>();
  // 원문 포함 검사 + 형태소 줄기 검사를 함께 해서 "요약해주는"·"줄여주는" 같은 활용형도 잡아요
  for (const [words, tag] of SYN) if (words.some((w) => hasWord(t, w) || stems.includes(w))) topics.add(tag);
  for (const [words, m] of MODELS) if (words.some((w) => hasWord(t, w))) models.add(m);
  if (models.has("Hermes") || models.has("Qwen")) topics.add("오픈모델");
  const unknownModel = UNKNOWN_MODELS.find((w) => hasWord(t, w)) ?? null;

  // 핵심어: 어절마다 줄기 후보 중 스킬 설명에 실제로 나오는 것을 골라요 (토큰 → 토크 같은 오분석 방지)
  const keywords: string[] = [];
  const known = corpusFreq();
  for (const tok of toks) {
    if (STOP_STEMS.has(tok.surface) || tok.stems.some((s) => STOP_STEMS.has(s))) continue;
    let main: string;
    if (tok.lang === "en") main = tok.surface;
    else {
      const seen = tok.stems.filter((s) => s.length >= 2 && known.has(s));
      main = seen.sort((a, b) => (known.get(b) ?? 0) - (known.get(a) ?? 0))[0] ?? tok.stems[0];
    }
    if (!main || main.length < 2 || keywords.includes(main)) continue;
    keywords.push(main);
  }
  return { topics: [...topics], models: [...models], unknownModel, words: keywords, keywords };
}

export type Reason = { kind: "topic" | "tool" | "word"; value: string };
export type Hit = { skill: Skill; score: number; reasons: Reason[] };

export function search(all: Skill[], q: string): { analysis: Analysis; hits: Hit[] } {
  const analysis = analyze(q);
  const freq = docFreq(all);
  const N = all.length;
  const idf = (st: string) => Math.log(1 + (N - (freq.get(st) ?? 0) + 0.5) / ((freq.get(st) ?? 0) + 0.5));
  const qTokens = tokenize(q).filter((t) => !STOP_STEMS.has(t.surface) && !t.stems.some((s) => STOP_STEMS.has(s)));

  const hits: Hit[] = [];
  for (const skill of all) {
    const doc = docOf(skill);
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
    // 단어 일치: 줄기가 같으면 크게, 두 글자 조각만 겹치면 작게
    for (const tok of qTokens) {
      let best = 0;
      let matched = "";
      for (const st of tok.stems) {
        if (st.length < 2) continue;
        const w = doc.stems.get(st);
        if (w) {
          const v = idf(st) * (0.6 + 0.2 * w);
          if (v > best) {
            best = v;
            matched = st;
          }
        } else if (tok.lang === "ko") {
          const gs = bigrams(st);
          const overlap = gs.filter((g) => doc.grams.has(g)).length;
          if (gs.length && overlap / gs.length >= 0.5) {
            const v = 0.45 * idf(st) * (overlap / gs.length);
            if (v > best) {
              best = v;
              matched = st;
            }
          }
        }
      }
      if (best > 0) {
        score += best;
        if (matched && reasons.filter((r) => r.kind === "word").length < 2 && !reasons.some((r) => r.kind === "word" && r.value === matched)) {
          reasons.push({ kind: "word", value: matched });
        }
      }
    }
    if (score > 0.5) hits.push({ skill, score, reasons });
  }
  hits.sort((a, b) => b.score - a.score || b.skill.installs - a.skill.installs);
  return { analysis, hits };
}

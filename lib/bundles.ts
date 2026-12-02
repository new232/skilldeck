import { skills, type Skill } from "./catalog";
import type { Lang } from "./i18n";

export type Bundle = {
  slug: string;
  ko: { title: string; sub: string; intro: string };
  en: { title: string; sub: string; intro: string };
  /** 이 주제 중 하나라도 있으면 포함 */
  topics: string[];
  /** 주제와 상관없이 꼭 넣을 스킬 id */
  include?: string[];
  limit?: number;
};

export const bundles: Bundle[] = [
  {
    slug: "save-tokens",
    ko: { title: "토큰 아끼기", sub: "짧게 답하기, 메모 압축", intro: "AI 사용료가 부담되거나 대화가 금방 길어진다면, 답을 짧게 만들고 매번 들어가는 내용을 줄이는 스킬부터 써 보세요." },
    en: { title: "Save tokens", sub: "Shorter answers, compressed notes", intro: "If AI costs add up or conversations fill up fast, start with skills that shorten answers and trim what goes in every time." },
    topics: ["토큰절약"],
  },
  {
    slug: "start-here",
    ko: { title: "처음 시작하는 사람", sub: "스킬 찾기, 기획, 나만의 스킬", intro: "에이전트를 막 쓰기 시작했다면, 스킬을 찾아주는 스킬과 일을 시작하기 전에 생각을 정리해 주는 스킬이 가장 쓸모 있어요." },
    en: { title: "Just getting started", sub: "Find skills, plan, make your own", intro: "New to agents? Skills that find other skills and help you think before you build are the most useful place to start." },
    topics: ["입문", "스킬제작"],
  },
  {
    slug: "game-effects",
    ko: { title: "게임·화면 이펙트", sub: "타격감, 파티클, 애니메이션", intro: "때리는 느낌, 반짝이는 효과, 부드러운 움직임처럼 화면을 살아 있게 만드는 스킬을 모았어요." },
    en: { title: "Game & UI effects", sub: "Game feel, particles, animation", intro: "Skills that make a screen feel alive: impact, sparkle, and smooth motion." },
    topics: ["이펙트", "애니메이션"],
  },
  {
    slug: "make-games",
    ko: { title: "게임 만들기", sub: "레벨, 카메라, 저장, 적 AI", intro: "Godot·Unity·브라우저 게임을 만들 때 필요한 레벨 설계, 카메라, 저장, 적 AI 스킬이에요." },
    en: { title: "Make a game", sub: "Levels, cameras, saving, enemy AI", intro: "Level design, cameras, save systems and enemy AI for Godot, Unity and browser games." },
    topics: ["게임"],
  },
  {
    slug: "agent-team",
    ko: { title: "에이전트 함께 쓰기", sub: "Claude ↔ Codex, 인수인계, 병렬 작업", intro: "Claude가 Codex에게 두 번째 의견을 묻거나, 지금 작업을 다른 에이전트에게 넘기거나, 여러 에이전트에게 일을 나눠 맡길 때 쓰는 스킬이에요. 대화가 길어져 맥락이 끊길 때 쓰는 기억·인수인계 스킬도 함께 모았어요." },
    en: { title: "Agents working together", sub: "Claude ↔ Codex, handoffs, parallel work", intro: "Skills for having Claude ask Codex for a second opinion, handing work to another agent, or splitting work across several agents. Memory and handoff skills for long conversations are here too." },
    topics: ["에이전트연결", "기억"],
  },
  {
    slug: "convert",
    ko: { title: "파일 변환", sub: "PDF·워드·한글·웹 → 마크다운, 음성 ↔ 글", intro: "AI는 마크다운 같은 텍스트를 가장 잘 읽어요. PDF·워드·한글 문서·웹페이지를 텍스트로 바꾸면 결과가 좋아지고 토큰도 아껴요. 녹음을 글로, 글을 음성으로 바꾸는 스킬도 모았어요." },
    en: { title: "File conversion", sub: "PDF, Word, HWP, web → Markdown, speech ↔ text", intro: "AI reads plain text like Markdown best. Converting PDFs, Word and HWP files and web pages to text gives better results and saves tokens. Speech-to-text and text-to-speech skills are here too." },
    topics: ["변환"],
  },
  {
    slug: "video",
    ko: { title: "영상 만들기", sub: "홍보 영상, 자막, AI 영상", intro: "코드나 AI로 홍보 영상, 설명 영상, 자막을 만드는 스킬이에요." },
    en: { title: "Make videos", sub: "Promos, captions, AI video", intro: "Make promo videos, explainers and captions with code or AI." },
    topics: ["영상"],
  },
  {
    slug: "documents",
    ko: { title: "문서 작업", sub: "PDF, 워드, 엑셀, 발표자료", intro: "PDF 합치기, 워드 보고서, 엑셀 분석, 발표자료 만들기처럼 매일 하는 문서 일을 맡겨 보세요." },
    en: { title: "Documents", sub: "PDF, Word, Excel, slides", intro: "Hand off everyday document work: merging PDFs, Word reports, Excel analysis and slide decks." },
    topics: ["문서"],
  },
  {
    slug: "web-design",
    ko: { title: "예쁜 웹 화면", sub: "AI 티 안 나는 디자인", intro: "AI가 만든 티가 나지 않는, 완성도 있는 웹 화면을 만들도록 도와주는 스킬이에요." },
    en: { title: "Beautiful web pages", sub: "Design that doesn't look AI-made", intro: "Skills that help your agent build polished pages that don't look AI-generated." },
    topics: ["디자인"],
    limit: 12,
  },
  {
    slug: "many-agents",
    ko: { title: "Hermes·여러 에이전트", sub: "한 스킬을 여러 에이전트에", intro: "Claude Code만이 아니라 Codex, Hermes Agent 같은 여러 에이전트에서 스킬을 함께 쓰고 싶을 때 보는 꾸러미예요." },
    en: { title: "Hermes & many agents", sub: "One skill, many agents", intro: "For using skills across several agents, not just Claude Code: Codex, Hermes Agent and others." },
    topics: ["오픈모델"],
  },
];

export function bundleSkills(b: Bundle): Skill[] {
  const list = skills.filter((s) => s.topics.some((t) => b.topics.includes(t)) || b.include?.includes(s.id));
  return b.limit ? list.slice(0, b.limit) : list;
}

export function bundleBySlug(slug: string): Bundle | undefined {
  return bundles.find((b) => b.slug === slug);
}

export function bundleText(b: Bundle, lang: Lang) {
  return b[lang];
}

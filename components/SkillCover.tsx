import type { CSSProperties } from "react";
import type { Skill } from "@/lib/catalog";
import { TopicArt } from "./TopicArt";

/**
 * 스킬 카드 표지: 주제 색 바탕 + 주제 그림(오른쪽 위) + 스킬 이름(왼쪽 아래).
 * 그림만 봐도 "영상 스킬", "문서 스킬"을 알 수 있게 했어요.
 * 색은 CSS 변수로 넘겨서 다크 모드에서는 어두운 표지로 바뀌어요 (globals.css의 .cover).
 * 표지는 장식이라 화면 낭독기에는 숨기고, 카드 제목이 내용을 전해요.
 */
const PALETTE: Record<string, [string, string]> = {
  // [바탕, 진한 색]
  토큰절약: ["#dff3e6", "#1f8a4c"],
  게임: ["#ffe9da", "#e2561b"],
  이펙트: ["#fff3c4", "#c98a00"],
  애니메이션: ["#efe4ff", "#7c4ddb"],
  "3D": ["#ddefff", "#1c6fc0"],
  문서: ["#e9eef5", "#46586d"],
  변환: ["#dcf3fa", "#0e7490"],
  에이전트연결: ["#e8e6ff", "#4f46e5"],
  기억: ["#fdeee0", "#b45309"],
  웹: ["#e2e8ff", "#2b44e8"],
  디자인: ["#ffe1ea", "#d23a6c"],
  테스트: ["#dcf7f2", "#0f8f80"],
  디버깅: ["#ffe3e3", "#d23f45"],
  개발: ["#e6e9ef", "#2a2f3a"],
  글쓰기: ["#fbecd9", "#a85f20"],
  마케팅: ["#ffe6f1", "#c42c63"],
  연동: ["#dff3ff", "#0b7fd4"],
  입문: ["#fff6cf", "#b88700"],
  스킬제작: ["#ebe4ff", "#5b38c9"],
  데이터: ["#ddf5ea", "#0a8152"],
  영상: ["#ffe4dc", "#de4a16"],
  이미지: ["#ece8ff", "#6342d6"],
  브라우저: ["#e2eeff", "#2f72e0"],
  기획: ["#e4f4e0", "#45892a"],
  앱: ["#e5ecff", "#3a5ad6"],
  오픈모델: ["#eef1df", "#5f7f1f"],
};
const FALLBACK: [string, string] = ["#e6e9ef", "#2a2f3a"];

function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// 바탕의 잔잔한 무늬 세 가지. 그림을 가리지 않을 만큼만 옅게.
function Texture({ kind, H }: { kind: number; H: number }) {
  if (kind === 0)
    return (
      <g fill="var(--cv-fg)" opacity="0.14">
        {Array.from({ length: 12 }, (_, i) => Array.from({ length: 8 }, (_, j) => <circle key={`${i}-${j}`} cx={16 + i * 34} cy={14 + j * 34} r="2.2" />))}
      </g>
    );
  if (kind === 1)
    return (
      <g stroke="var(--cv-fg)" opacity="0.12" strokeWidth="2">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${-100 + i * 40} ${H} L${i * 40 + 60} 0`} />
        ))}
      </g>
    );
  return (
    <g fill="none" stroke="var(--cv-fg)" opacity="0.13" strokeWidth="2">
      {[60, 110, 160, 210].map((r) => (
        <circle key={r} cx="330" cy="70" r={r} />
      ))}
    </g>
  );
}

export function SkillCover({ skill, className, large = false, bare = false }: { skill: Skill; className?: string; large?: boolean; bare?: boolean }) {
  const [bg, fg] = PALETTE[skill.topics[0]] ?? FALLBACK;
  const seed = hash(skill.id);
  const H = large ? 225 : 300; // 상세 페이지는 16:9
  const vars = {
    "--cv-bg": bg,
    "--cv-fg": fg,
    "--cv-ink": mix(fg, "#000000", 0.45),
    "--cv-soft": mix(bg, "#ffffff", 0.6),
    "--cv-bg-d": mix(fg, "#0f1018", 0.78),
    "--cv-fg-d": mix(fg, "#ffffff", 0.35),
    "--cv-ink-d": "#f1f2f8",
    "--cv-soft-d": mix(fg, "#0f1018", 0.62),
  } as CSSProperties;

  const name = skill.skillId.replace(/[-_]+/g, " ");
  const big = name.length <= 14;
  const lines: string[] = [];
  for (const w of name.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last + " " + w).length <= (big ? 14 : 20)) lines[lines.length - 1] = last + " " + w;
    else lines.push(w);
  }
  const shown = lines.slice(0, 2);
  if (lines.length > 2) shown[1] = shown[1].slice(0, 16) + "…";
  const fs = large ? (big ? 34 : 26) : big ? 38 : 29;
  const artSize = large ? 150 : 150;

  return (
    <svg
      className={`cover${className ? " " + className : ""}`}
      viewBox={`0 0 400 ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={vars}
    >
      <rect width="400" height={H} fill="var(--cv-bg)" />
      <Texture kind={seed % 3} H={H} />
      <TopicArt topic={skill.topics[0]} fg="var(--cv-fg)" soft="var(--cv-soft)" x={400 - artSize - 26} y={large ? 18 : 24} size={artSize} />
      {skill.topics[1] && (
        <TopicArt topic={skill.topics[1]} fg="var(--cv-fg)" soft="var(--cv-soft)" x={400 - artSize - 70} y={large ? 120 : 130} size={54} />
      )}
      {!bare &&
        shown.map((l, i) => (
        <text
          key={i}
          x="22"
          y={H - 24 - (shown.length - 1 - i) * (fs + 4)}
          fontFamily="var(--f-display)"
          fontWeight="800"
          fontSize={fs}
          letterSpacing="-1"
          fill="var(--cv-ink)"
        >
          {l}
        </text>
        ))}
    </svg>
  );
}

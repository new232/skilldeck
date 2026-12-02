import type { Skill } from "@/lib/catalog";

/**
 * 스킬마다 이미지가 없어서, 주제 색 + 기하 패턴 + 스킬 이름으로 표지를 만들어요.
 * 같은 스킬은 항상 같은 표지가 나와요 (id 해시 기반).
 */
const PALETTE: Record<string, [string, string, string]> = {
  // [바탕, 패턴, 글자]
  토큰절약: ["#dff3e6", "#2e9e5b", "#0d3b22"],
  게임: ["#ffe9da", "#ff6b2c", "#4a1a04"],
  이펙트: ["#fff3c4", "#f2a900", "#3d2b00"],
  애니메이션: ["#efe4ff", "#8b5cf6", "#2b1260"],
  "3D": ["#ddefff", "#1c7ed6", "#0a2e52"],
  문서: ["#e9eef5", "#4b5d73", "#18222f"],
  웹: ["#e2e8ff", "#2b44e8", "#0f1a63"],
  디자인: ["#ffe1ea", "#e8457a", "#561127"],
  테스트: ["#dcf7f2", "#12a594", "#063f38"],
  디버깅: ["#ffe3e3", "#e5484d", "#55100f"],
  개발: ["#e8ebf0", "#11151b", "#11151b"],
  글쓰기: ["#fbecd9", "#b86e2b", "#40230a"],
  마케팅: ["#ffe6f1", "#d6336c", "#4d0d26"],
  연동: ["#dff3ff", "#0c8ce9", "#05304f"],
  입문: ["#fff6cf", "#e0a800", "#3d2e00"],
  스킬제작: ["#ebe4ff", "#6741d9", "#22125c"],
  데이터: ["#ddf5ea", "#0b8f5a", "#05331f"],
  영상: ["#ffe4dc", "#f0541e", "#4d1704"],
  이미지: ["#ece8ff", "#7048e8", "#22125c"],
  브라우저: ["#e2eeff", "#3b82f6", "#0d2a57"],
  기획: ["#e4f4e0", "#4c9a2a", "#17330b"],
  앱: ["#e5ecff", "#4263eb", "#111f5c"],
  오픈모델: ["#eef1df", "#6b8e23", "#252f0b"],
};
const FALLBACK: [string, string, string] = ["#e8ebf0", "#11151b", "#11151b"];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function Pattern({ kind, color, seed }: { kind: number; color: string; seed: number }) {
  const r = (n: number) => ((seed >> n) & 0xff) / 255;
  switch (kind) {
    case 0: // 동심원
      return (
        <g fill="none" stroke={color} strokeWidth="10" opacity="0.9">
          {[40, 80, 120, 160, 200].map((rad) => (
            <circle key={rad} cx={260 + r(1) * 100} cy={60 + r(5) * 80} r={rad} />
          ))}
        </g>
      );
    case 1: // 점 격자
      return (
        <g fill={color}>
          {Array.from({ length: 7 }, (_, i) =>
            Array.from({ length: 6 }, (_, j) => <circle key={`${i}-${j}`} cx={170 + i * 34} cy={24 + j * 34} r={4 + ((i + j + Math.round(r(3) * 4)) % 4) * 3} />),
          )}
        </g>
      );
    case 2: // 사선 띠
      return (
        <g fill={color} opacity="0.95">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={150 + i * 70} y={-80} width="34" height="420" transform={`rotate(${28 + r(2) * 20} 280 150)`} />
          ))}
        </g>
      );
    default: // 겹친 도형
      return (
        <g>
          <circle cx={300 + r(4) * 40} cy={90} r={92} fill={color} />
          <rect x={190 + r(6) * 30} y={40 + r(2) * 30} width="120" height="120" rx="18" fill={color} opacity="0.55" transform={`rotate(${r(1) * 40 - 20} 250 100)`} />
          <circle cx={210} cy={210} r={26} fill="none" stroke={color} strokeWidth="10" />
        </g>
      );
  }
}

export function SkillCover({ skill, className, large = false }: { skill: Skill; className?: string; large?: boolean }) {
  const [bg, fg, ink] = PALETTE[skill.topics[0]] ?? FALLBACK;
  const seed = hash(skill.id);
  const kind = seed % 4;
  const name = skill.skillId.replace(/[-_]+/g, " ");
  const big = name.length <= 14;
  const words = name.split(" ");
  // 긴 이름은 두 줄로
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last + " " + w).length <= (big ? 14 : 20)) lines[lines.length - 1] = last + " " + w;
    else lines.push(w);
  }
  const shown = lines.slice(0, 2);
  if (lines.length > 2) shown[1] = shown[1].slice(0, 16) + "…";
  const fs = large ? (big ? 34 : 26) : big ? 40 : 30;
  const H = large ? 225 : 300; // 상세 페이지는 16:9
  return (
    <svg className={className} viewBox={`0 0 400 ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={skill.skillId}>
      <rect width="400" height={H} fill={bg} />
      <Pattern kind={kind} color={fg} seed={seed} />
      <rect x="0" y={H - 130} width="400" height="130" fill={bg} opacity="0.72" />
      {shown.map((l, i) => (
        <text key={i} x="22" y={H - 24 - (shown.length - 1 - i) * (fs + 4)} fontFamily="var(--f-display)" fontWeight="700" fontSize={fs} letterSpacing="-1" fill={ink}>
          {l}
        </text>
      ))}
    </svg>
  );
}

/**
 * 주제별 선 그림 23개. 모두 64×64 칸, 선 두께 3, 둥근 끝으로 맞췄어요.
 * stroke = 주제의 진한 색, fill = 옅은 면. 표지(SkillCover) 오른쪽 위에 크게 들어가요.
 */
import type { ReactNode } from "react";

type Draw = (fg: string, soft: string) => ReactNode;

const ART: Record<string, Draw> = {
  // 동전 더미 + 아래로 줄어드는 화살표
  토큰절약: (fg, soft) => (
    <>
      <ellipse cx="26" cy="44" rx="14" ry="5" fill={soft} />
      <path d="M12 44v-6c0 2.8 6.3 5 14 5s14-2.2 14-5v6c0 2.8-6.3 5-14 5s-14-2.2-14-5z" fill={soft} />
      <ellipse cx="26" cy="38" rx="14" ry="5" fill={soft} />
      <path d="M12 38v-6c0 2.8 6.3 5 14 5s14-2.2 14-5v6" />
      <ellipse cx="26" cy="32" rx="14" ry="5" fill={soft} />
      <path d="M50 12v22m-7-7 7 7 7-7" stroke={fg} />
    </>
  ),
  // 게임 패드
  게임: (_fg, soft) => (
    <>
      <path d="M18 20h28c6 0 10 5 11 12l2 12c1 6-6 9-10 4l-5-6H20l-5 6c-4 5-11 2-10-4l2-12c1-7 5-12 11-12z" fill={soft} />
      <path d="M20 28v10M15 33h10" />
      <circle cx="42" cy="30" r="2.5" fill="currentColor" />
      <circle cx="48" cy="36" r="2.5" fill="currentColor" />
    </>
  ),
  // 반짝이는 별 폭발
  이펙트: (_fg, soft) => (
    <>
      <path d="M32 8l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill={soft} />
      <path d="M50 44l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM14 42l1.5 4 4 1.5-4 1.5L14 53l-1.5-4-4-1.5 4-1.5z" />
    </>
  ),
  // 튀는 공의 궤적
  애니메이션: (_fg, soft) => (
    <>
      <path d="M6 52c6-30 14-30 20 0 4-18 10-18 14 0 2.5-9 5-9 7 0" strokeDasharray="2 6" />
      <circle cx="50" cy="44" r="8" fill={soft} />
      <path d="M4 56h56" />
    </>
  ),
  // 정육면체
  "3D": (_fg, soft) => (
    <>
      <path d="M32 8l22 12v24L32 56 10 44V20z" fill={soft} />
      <path d="M10 20l22 12 22-12M32 32v24" />
    </>
  ),
  // 문서
  문서: (_fg, soft) => (
    <>
      <path d="M16 6h22l12 12v40H16z" fill={soft} />
      <path d="M38 6v12h12M23 30h20M23 38h20M23 46h12" />
    </>
  ),
  // 문서 → 화살표 → 문서 (파일 변환)
  변환: (_fg, soft) => (
    <>
      <path d="M6 12h16l6 6v24H6z" fill={soft} />
      <path d="M22 12v6h6M11 26h11M11 32h8" />
      <path d="M36 22h22v30H36z" fill={soft} />
      <path d="M41 31h12M41 37h12M41 43h7" />
      <path d="M24 50c6 6 14 6 18 0m0 0-5 0m5 0 0-5" />
    </>
  ),
  // 말풍선 두 개가 화살표로 이어짐 (에이전트끼리 주고받기)
  에이전트연결: (_fg, soft) => (
    <>
      <rect x="4" y="8" width="26" height="20" rx="6" fill={soft} />
      <path d="M11 28l-3 6 8-6" />
      <rect x="34" y="34" width="26" height="20" rx="6" fill={soft} />
      <path d="M53 54l3 6-8-6" />
      <path d="M11 18h12M41 44h12M34 14c12 0 18 6 18 14m0 0-4-4m4 4 4-4M30 50c-12 0-18-6-18-14m0 0-4 4m4-4 4 4" />
    </>
  ),
  // 책갈피가 꽂힌 공책 (기억·인수인계)
  기억: (_fg, soft) => (
    <>
      <rect x="12" y="6" width="40" height="52" rx="5" fill={soft} />
      <path d="M12 16h-4M12 28h-4M12 40h-4M12 52h-4M22 20h20M22 28h20M22 36h12" />
      <path d="M40 6v20l5-4 5 4V6" />
    </>
  ),
  // 브라우저 창
  웹: (_fg, soft) => (
    <>
      <rect x="6" y="10" width="52" height="42" rx="6" fill={soft} />
      <path d="M6 22h52" />
      <circle cx="13" cy="16" r="1.5" fill="currentColor" />
      <circle cx="19" cy="16" r="1.5" fill="currentColor" />
      <path d="M14 30h16v14H14zM36 30h14M36 37h14M36 44h8" />
    </>
  ),
  // 펜촉
  디자인: (_fg, soft) => (
    <>
      <path d="M32 6l14 26-14 26-14-26z" fill={soft} />
      <path d="M32 6v24" />
      <circle cx="32" cy="34" r="4" fill="currentColor" />
      <path d="M10 58h44" />
    </>
  ),
  // 체크리스트
  테스트: (_fg, soft) => (
    <>
      <rect x="10" y="8" width="44" height="50" rx="6" fill={soft} />
      <path d="M18 22l4 4 7-8M18 38l4 4 7-8M36 23h10M36 39h10" />
    </>
  ),
  // 벌레
  디버깅: (_fg, soft) => (
    <>
      <ellipse cx="32" cy="36" rx="12" ry="16" fill={soft} />
      <path d="M32 20v32M20 30H8M20 40H8M44 30h12M44 40h12M24 16l-5-6M40 16l5-6M22 50l-6 6M42 50l6 6" />
      <circle cx="32" cy="18" r="6" fill={soft} />
    </>
  ),
  // 코드 괄호
  개발: (_fg, soft) => (
    <>
      <rect x="6" y="10" width="52" height="44" rx="8" fill={soft} />
      <path d="M24 22l-10 10 10 10M40 22l10 10-10 10M35 18l-6 28" />
    </>
  ),
  // 연필과 줄
  글쓰기: (_fg, soft) => (
    <>
      <path d="M40 8l14 14-28 28H12V36z" fill={soft} />
      <path d="M34 14l14 14M12 50l8-8M10 58h44" />
    </>
  ),
  // 확성기
  마케팅: (_fg, soft) => (
    <>
      <path d="M8 26h10l26-14v40L18 38H8z" fill={soft} />
      <path d="M18 38l4 16h8l-4-16M52 24c3 3 3 13 0 16M56 18c6 6 6 22 0 28" />
    </>
  ),
  // 플러그
  연동: (_fg, soft) => (
    <>
      <path d="M20 18h24v14a12 12 0 0 1-24 0z" fill={soft} />
      <path d="M26 6v12M38 6v12M32 44v14" />
    </>
  ),
  // 깃발
  입문: (_fg, soft) => (
    <>
      <path d="M14 8v50" />
      <path d="M14 10h34l-8 10 8 10H14z" fill={soft} />
      <path d="M6 58h20" />
    </>
  ),
  // 렌치 + 카드
  스킬제작: (_fg, soft) => (
    <>
      <rect x="8" y="14" width="30" height="40" rx="5" fill={soft} />
      <path d="M54 12a9 9 0 0 1-12 12L30 36l-4-4 12-12a9 9 0 0 1 12-12l-6 6 2 4 4 2z" />
    </>
  ),
  // 막대 그래프
  데이터: (_fg, soft) => (
    <>
      <rect x="10" y="34" width="10" height="20" rx="2" fill={soft} />
      <rect x="27" y="20" width="10" height="34" rx="2" fill={soft} />
      <rect x="44" y="10" width="10" height="44" rx="2" fill={soft} />
      <path d="M6 58h52" />
    </>
  ),
  // 재생 버튼이 있는 화면
  영상: (_fg, soft) => (
    <>
      <rect x="6" y="12" width="52" height="38" rx="7" fill={soft} />
      <path d="M27 23v16l13-8z" fill="currentColor" />
      <path d="M20 58h24" />
    </>
  ),
  // 사진 (산과 해)
  이미지: (_fg, soft) => (
    <>
      <rect x="6" y="10" width="52" height="44" rx="7" fill={soft} />
      <path d="M6 46l16-16 12 12 8-8 16 16" />
      <circle cx="44" cy="22" r="5" />
    </>
  ),
  // 커서 클릭
  브라우저: (_fg, soft) => (
    <>
      <path d="M16 10l30 16-13 4-6 13z" fill={soft} />
      <path d="M33 30l14 14M10 44l-4 4M18 52l-2 6M6 34l-4-2" />
    </>
  ),
  // 전구
  기획: (_fg, soft) => (
    <>
      <path d="M32 6a18 18 0 0 1 10 33v7H22v-7A18 18 0 0 1 32 6z" fill={soft} />
      <path d="M24 52h16M27 58h10M32 46V32l-5-5M32 32l5-5" />
    </>
  ),
  // 휴대폰
  앱: (_fg, soft) => (
    <>
      <rect x="18" y="4" width="28" height="56" rx="6" fill={soft} />
      <path d="M28 10h8M24 20h7v7h-7zM33 20h7v7h-7zM24 29h7v7h-7z" />
      <circle cx="32" cy="52" r="2" fill="currentColor" />
    </>
  ),
  // 열린 상자 (오픈 모델)
  오픈모델: (_fg, soft) => (
    <>
      <path d="M10 26l22 10 22-10v24L32 60 10 50z" fill={soft} />
      <path d="M32 36v24M10 26l8-12 22 8-8 14M54 26l-8-12" />
    </>
  ),
};

export function TopicArt({ topic, fg, soft, x, y, size }: { topic: string; fg: string; soft: string; x: number; y: number; size: number }) {
  const draw = ART[topic] ?? ART["개발"];
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / 64})`}
      fill="none"
      stroke={fg}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ color: fg }}
    >
      {draw(fg, soft)}
    </g>
  );
}

export const TOPIC_ART_KEYS = Object.keys(ART);

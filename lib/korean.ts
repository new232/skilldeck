/**
 * 브라우저에서 바로 도는 가벼운 한국어 형태소 분석기.
 *
 * 서버용 분석기(mecab 등)처럼 품사를 정확히 붙이지는 않지만, 검색에 필요한 일은 해요.
 *  1. 어절에서 조사를 떼요:        회의록을 → 회의록, 사이트에서 → 사이트
 *  2. 어미를 떼서 줄기를 남겨요:    요약해주는 → 요약, 줄이는 → 줄이, 합치기 → 합치
 *  3. 받침 어미를 풀어요:          예쁜 → 예쁘, 만든 → 만들/만드
 *  4. 두 글자 조각을 만들어요:      회의록요약 → 회의 의록 록요 요약 (붙여 쓴 말도 이어지게)
 * 영어는 간단한 어간 처리(merges → merge, testing → test)를 해요.
 */

const PARTICLES = [
  "에서부터", "으로부터", "이라도", "에게서", "한테서", "까지도", "에서는", "에서도", "으로는", "으로도", "이라는", "라는",
  "에서", "에게", "한테", "으로", "처럼", "보다", "부터", "까지", "마다", "이나", "이랑", "하고", "라도", "조차", "밖에", "이며", "같은", "같이", "용으로", "용",
  "은", "는", "이", "가", "을", "를", "에", "의", "도", "만", "로", "와", "과", "랑", "나", "요",
].sort((a, b) => b.length - a.length);

// 동사·형용사 뒤에 붙는 말. 긴 것부터 떼요.
const ENDINGS = [
  "하고싶어요", "하고싶은", "하고싶어", "해주세요", "해주는거", "해주는", "해줄수", "해줘요", "해주기", "해주면", "해줄", "해줘",
  "시켜주는", "시키는", "시켜줘", "되는", "되게", "되면", "됐으면",
  "하는거", "하는법", "하는", "하기", "하게", "해서", "했던", "하면", "할때", "할", "한", "해", "함",
  "어주는", "아주는", "여주는", "어줘", "아줘", "주는", "줘",
  "시켜주", "해주", "어주", "아주", "여주", "시켜",
  "고싶은", "고싶어", "려고", "려는", "는거", "는법", "는", "기", "게", "고", "던", "면", "음",
].sort((a, b) => b.length - a.length);

const HANGUL = /[가-힣]/;
const isHangul = (s: string) => HANGUL.test(s);

function stripEnd(word: string, list: string[], minLeft: number): string {
  for (const e of list) {
    if (word.length - e.length >= minLeft && word.endsWith(e)) return word.slice(0, -e.length);
  }
  return word;
}

// 받침 분해: 가 = 0xAC00 + (초성*21 + 중성)*28 + 종성
function dropFinal(ch: string, finals: number[]): string | null {
  const code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return null;
  const jong = code % 28;
  if (!finals.includes(jong)) return null;
  return String.fromCharCode(ch.charCodeAt(0) - jong);
}

/** 한 어절 → 가능한 줄기들 (가장 그럴듯한 것이 먼저) */
export function koStems(word: string): string[] {
  const out: string[] = [];
  const push = (x: string) => {
    if (x && !out.includes(x)) out.push(x);
  };
  const noParticle = stripEnd(word, PARTICLES, 1);
  push(noParticle);
  // 조사를 뗀 형태와 원래 형태 모두에서 어미를 떼 봐요 (요약해주는 → 요약해주 → 요약)
  for (const base of [word, noParticle]) {
    let stem = base;
    for (let i = 0; i < 3; i++) {
      const next = stripEnd(stem, ENDINGS, 1);
      if (next === stem) break;
      stem = next;
    }
    if (stem.length >= 3 && /[하되]$/.test(stem)) stem = stem.slice(0, -1);
    push(stem);
    // 받침 어미(ㄴ, ㄹ, ㅁ)를 푼 형태: 예쁜 → 예쁘, 만든 → 만드(→만들), 할 → 하
    const last = stem.slice(-1);
    const opened = dropFinal(last, [4, 8, 16]);
    if (opened && stem.length >= 2) {
      push(stem.slice(0, -1) + opened);
      if (dropFinal(last, [4])) push(stem.slice(0, -1) + String.fromCharCode(opened.charCodeAt(0) + 8));
    }
  }
  return out;
}

/** 영어 단어 간단 어간 */
export function enStem(w: string): string {
  if (w.length <= 3) return w;
  return w
    .replace(/(ies)$/, "y")
    .replace(/(sses)$/, "ss")
    .replace(/([^s])s$/, "$1")
    .replace(/(ing|ed)$/, (m) => (w.length - m.length >= 3 ? "" : m))
    .replace(/e$/, "");
}

export type Token = { surface: string; stems: string[]; lang: "ko" | "en" };

/** 문장 → 토큰 목록 */
export function tokenize(text: string): Token[] {
  const words = text.toLowerCase().match(/[가-힣]+|[a-z0-9][a-z0-9+#.-]*[a-z0-9+#]|[a-z0-9]/g) ?? [];
  return words.map((w) => (isHangul(w) ? { surface: w, stems: koStems(w), lang: "ko" as const } : { surface: w, stems: [enStem(w)], lang: "en" as const }));
}

/** 한글 두 글자 조각 */
export function bigrams(s: string): string[] {
  if (!isHangul(s) || s.length < 2) return [];
  const out: string[] = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  return out;
}

/** 검색에서 뜻이 없는 말 (줄기 기준) */
export const STOP_STEMS = new Set([
  "스킬", "모델", "거", "것", "좀", "수", "있", "없", "원하", "싶", "필요", "찾", "추천", "알려주", "알려", "주", "어떤", "무슨", "뭐", "그", "이런", "저런",
  "모아", "모아놓", "놓", "놓은", "맞", "어울리", "좋", "제일", "가장", "정말", "진짜", "자동", "도와주", "도움", "해주", "만", "등", "용",
  "skill", "model", "for", "the", "that", "with", "to", "and", "of", "in", "on", "a", "an", "me", "my", "find", "best", "good", "some", "something",
  "collection", "want", "need", "help", "how", "make", "build", "do", "can", "is", "it", "use", "using", "your", "you", "i",
]);

export const LANGS = ["ko", "en"] as const;
export type Lang = (typeof LANGS)[number];

export function isLang(x: string): x is Lang {
  return (LANGS as readonly string[]).includes(x);
}

/** 주제 태그(데이터에는 한국어로 저장) → 화면 이름 */
export const TOPICS: Record<string, { ko: string; en: string }> = {
  토큰절약: { ko: "토큰 절약", en: "Saving tokens" },
  입문: { ko: "입문", en: "Beginners" },
  웹: { ko: "웹", en: "Web" },
  디자인: { ko: "디자인", en: "Design" },
  영상: { ko: "영상", en: "Video" },
  이미지: { ko: "이미지", en: "Images" },
  애니메이션: { ko: "애니메이션", en: "Animation" },
  이펙트: { ko: "이펙트", en: "Effects" },
  게임: { ko: "게임", en: "Games" },
  "3D": { ko: "3D", en: "3D" },
  문서: { ko: "문서", en: "Documents" },
  글쓰기: { ko: "글쓰기", en: "Writing" },
  마케팅: { ko: "마케팅", en: "Marketing" },
  기획: { ko: "기획", en: "Planning" },
  개발: { ko: "코딩", en: "Coding" },
  테스트: { ko: "테스트", en: "Testing" },
  디버깅: { ko: "디버깅", en: "Debugging" },
  데이터: { ko: "데이터", en: "Data" },
  연동: { ko: "연동", en: "Integrations" },
  브라우저: { ko: "브라우저", en: "Browser" },
  앱: { ko: "앱", en: "Apps" },
  스킬제작: { ko: "스킬 만들기", en: "Making skills" },
  오픈모델: { ko: "오픈 모델", en: "Open models" },
};

export function topicName(tag: string, lang: Lang): string {
  return TOPICS[tag]?.[lang] ?? tag;
}

export const dict = {
  ko: {
    siteName: "스킬 찾기",
    tagline: "AI 에이전트 스킬, 쉬운 말로 찾기",
    navBundles: "꾸러미",
    navAbout: "선정 기준",
    navAll: "전체 스킬",
    heroTitle: "무엇을 하고 싶으세요?",
    heroLede: "스킬 이름이나 개발 용어를 몰라도 괜찮아요. 하고 싶은 일을 평소 말로 적어 보세요.",
    placeholder: "예: 토큰 줄이는 스킬, 게임 이펙트 모아 놓은 거",
    search: "찾기",
    clear: "지우기",
    tryThese: "이렇게 물어보세요",
    examples: ["토큰 줄이는 스킬", "게임 이펙트 모아 놓은 거", "헤르메스 모델에 맞는 스킬", "PDF 합치기", "유튜브 영상 만들기", "예쁜 홈페이지"],
    stepsTitle: "스킬은 이렇게 써요",
    steps: [
      ["찾기", "하고 싶은 일을 적으면 맞는 스킬을 보여드려요."],
      ["복사", "카드의 설치 명령을 복사해요."],
      ["붙여넣기", "터미널에 붙여넣으면 에이전트가 스킬을 쓸 수 있어요."],
    ],
    whatIsSkill: "스킬이 뭔가요?",
    whatIsSkillBody: "AI 에이전트(Claude Code, Codex, Cursor 등)에게 특정 일을 잘하는 방법을 알려주는 설명서예요. SKILL.md라는 파일 하나로 되어 있어서, 대부분의 에이전트에서 그대로 쓸 수 있어요.",
    popular: "가장 많이 설치된 스킬",
    bundlesTitle: "주제별 꾸러미",
    bundlesLede: "무엇부터 볼지 모르겠다면, 목적에 맞게 묶어 둔 꾸러미에서 시작해 보세요.",
    seeAll: "모두 보기",
    results: (n: number) => `${n}개`,
    resultsFor: (q: string) => `“${q}” 검색 결과`,
    allSkills: "전체 스킬",
    noResults: "맞는 스킬을 못 찾았어요",
    noResultsHint: "다른 말로 적어 보거나, 아래 주제를 눌러 보세요.",
    topicsFilter: "주제",
    allTopics: "전체",
    sortBy: "정렬",
    sortRelevance: "관련도순",
    sortInstalls: "설치 많은 순",
    sortStars: "GitHub 별 많은 순",
    loadMore: "더 보기",
    navExplore: "탐색",
    navContact: "문의",
    navTerms: "이용약관",
    footerAbout: "서비스",
    footerHelp: "도움말",
    riskTitle: "설치 전에 확인하세요",
    riskNone: "자동 검사에서 특별히 확인할 점을 찾지 못했어요.",
    riskNote: "파일 내용을 자동으로 검사한 참고 정보예요. 설치 전에 원래 저장소를 직접 확인하세요.",
    stars: "GitHub 별",
    owner: "만든 곳",
    understood: "이렇게 이해했어요",
    official: "공식",
    scripts: "스크립트 포함",
    scriptsNote: "설치 전에 내용을 한번 확인하세요",
    installs: (n: string) => `설치 ${n}회`,
    copy: "복사",
    copied: "복사됨",
    details: "자세히",
    why: "추천 이유",
    whyTopic: (t: string) => `${t} 관련`,
    whyTool: (t: string) => `${t} 지원`,
    whyWord: (w: string) => `“${w}” 포함`,
    hintHermes: "‘Hermes’라는 이름은 두 가지예요. Nous Research의 Hermes 모델·Hermes Agent, 그리고 React Native 앱의 Hermes 자바스크립트 엔진이요. Hermes Agent에서 쓸 수 있는 스킬을 먼저 보여드려요.",
    hintGeneral: (m: string) => `스킬은 SKILL.md라는 공통 형식이라, 대부분 ${m}를 포함한 여러 에이전트에서 그대로 쓸 수 있어요.`,
    hintUnknown: (w: string) => `‘${w}’라는 모델은 찾지 못했어요. 혹시 Hermes를 말씀하신 건가요?`,
    // 상세
    back: "검색으로 돌아가기",
    installTitle: "설치하기",
    installSteps: ["터미널(맥: 터미널 앱, 윈도우: PowerShell)을 열어요.", "아래 명령을 붙여넣고 Enter를 눌러요.", "어떤 에이전트에 설치할지 물어보면 쓰는 에이전트를 골라요."],
    original: "원문 설명",
    originalNote: "스킬 제작자가 쓴 영어 설명이에요.",
    source: "출처",
    viewSkills: "skills.sh에서 보기",
    viewGithub: "GitHub 저장소",
    relatedTitle: "비슷한 스킬",
    compat: "설명에 적힌 지원 에이전트",
    topicsLabel: "주제",
    collected: (d: string) => `${d} 기준`,
    // 꾸러미
    skillsInBundle: (n: number) => `스킬 ${n}개`,
    // 푸터
    footerData: (n: number, d: string) => `skills.sh와 GitHub에서 모은 스킬 ${n}개. ${d}에 수집했고 매주 월요일에 갱신해요.`,
    footerNote: "이 사이트는 skills.sh와 GitHub의 공개 정보를 모아 쉬운 말로 다시 정리해요. 스킬 자체는 각 제작자의 것이에요.",
  },
  en: {
    siteName: "Skill Finder",
    tagline: "Find AI agent skills in plain words",
    navBundles: "Bundles",
    navAbout: "How we pick",
    navAll: "All skills",
    heroTitle: "What do you want to do?",
    heroLede: "No need to know skill names or developer jargon. Just describe what you want to get done.",
    placeholder: "e.g. skills that save tokens, game effects collection",
    search: "Search",
    clear: "Clear",
    tryThese: "Try asking",
    examples: ["skills that save tokens", "game effects collection", "skills for the Hermes model", "merge PDFs", "make a YouTube video", "beautiful website"],
    stepsTitle: "How to use a skill",
    steps: [
      ["Find", "Describe what you want, and we show matching skills."],
      ["Copy", "Copy the install command from the card."],
      ["Paste", "Paste it into your terminal, and your agent can use the skill."],
    ],
    whatIsSkill: "What's a skill?",
    whatIsSkillBody: "A set of instructions that teaches an AI agent (Claude Code, Codex, Cursor and others) how to do a specific job well. It's a single SKILL.md file, so most agents can use it as-is.",
    popular: "Most installed skills",
    bundlesTitle: "Skill bundles",
    bundlesLede: "Not sure where to start? Begin with a bundle put together for a goal.",
    seeAll: "See all",
    results: (n: number) => `${n}`,
    resultsFor: (q: string) => `Results for “${q}”`,
    allSkills: "All skills",
    noResults: "No matching skills",
    noResultsHint: "Try other words, or pick a topic below.",
    topicsFilter: "Topic",
    allTopics: "All",
    sortBy: "Sort",
    sortRelevance: "Best match",
    sortInstalls: "Most installed",
    sortStars: "Most GitHub stars",
    loadMore: "Load more",
    navExplore: "Explore",
    navContact: "Contact",
    navTerms: "Terms",
    footerAbout: "Service",
    footerHelp: "Help",
    riskTitle: "Check before installing",
    riskNone: "The automatic scan found nothing in particular to check.",
    riskNote: "This comes from an automatic scan of the skill's files. Look over the original repository before installing.",
    stars: "GitHub stars",
    owner: "Made by",
    understood: "We read this as",
    official: "Official",
    scripts: "Includes scripts",
    scriptsNote: "Look it over before installing",
    installs: (n: string) => `${n} installs`,
    copy: "Copy",
    copied: "Copied",
    details: "Details",
    why: "Why",
    whyTopic: (t: string) => `about ${t.toLowerCase()}`,
    whyTool: (t: string) => `supports ${t}`,
    whyWord: (w: string) => `mentions “${w}”`,
    hintHermes: "There are two things called ‘Hermes’: Nous Research's Hermes models and Hermes Agent, and the Hermes JavaScript engine in React Native apps. Skills that work with Hermes Agent come first.",
    hintGeneral: (m: string) => `Skills use a shared SKILL.md format, so most work as-is in many agents, including ${m}.`,
    hintUnknown: (w: string) => `We couldn't find a model called ‘${w}’. Did you mean Hermes?`,
    back: "Back to search",
    installTitle: "Install",
    installSteps: ["Open a terminal (Mac: Terminal, Windows: PowerShell).", "Paste the command below and press Enter.", "When asked which agent to install it for, pick the one you use."],
    original: "Original description",
    originalNote: "Written by the skill's author.",
    source: "Source",
    viewSkills: "View on skills.sh",
    viewGithub: "GitHub repository",
    relatedTitle: "Similar skills",
    compat: "Agents named in its description",
    topicsLabel: "Topics",
    collected: (d: string) => `as of ${d}`,
    skillsInBundle: (n: number) => `${n} skills`,
    footerData: (n: number, d: string) => `${n} skills gathered from skills.sh and GitHub. Collected ${d}, refreshed every Monday.`,
    footerNote: "This site gathers public information from skills.sh and GitHub and rewrites it in plain words. Each skill belongs to its author.",
  },
} as const;

export type Dict = (typeof dict)["ko"] | (typeof dict)["en"];

export function fmtNum(n: number, lang: Lang): string {
  return n.toLocaleString(lang === "ko" ? "ko-KR" : "en-US");
}

/** 120000 → "12만" / "120K" */
export function compactNum(n: number, lang: Lang): string {
  if (lang === "ko") {
    if (n >= 10000) return `${(n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, "")}만`;
    return fmtNum(n, lang);
  }
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function title(s: { ko: string; en: string; name: string }, lang: Lang): string {
  return (lang === "en" ? s.en || s.ko : s.ko || s.en) || s.name;
}

import type { Lang } from "./i18n";

export type RequestRow = {
  id: number;
  author_id: string;
  title: string;
  body: string;
  topics: string[];
  agents: string[];
  lang: Lang;
  status: "open" | "solved";
  accepted_answer_id: number | null;
  hidden: boolean;
  created_at: string;
  updated_at: string;
  author_name: string;
  author_avatar: string | null;
  answer_count: number;
  metoo_count: number;
};

export type AnswerRow = {
  id: number;
  request_id: number;
  author_id: string;
  kind: "existing" | "build" | "comment";
  skill_id: string | null;
  repo_url: string | null;
  body: string;
  created_at: string;
  profiles: { username: string; avatar_url: string | null } | null;
};

export const AGENTS = ["Claude Code", "Codex", "Cursor", "Gemini CLI", "Hermes Agent", "기타"] as const;

export const bt = {
  ko: {
    board: "요청 게시판",
    boardLede: "찾는 스킬이 없나요? 필요한 걸 올리면, 아는 사람이 기존 스킬을 알려주거나 만들 수 있는 사람이 답해요.",
    newRequest: "요청 올리기",
    notReady: "게시판을 준비하고 있어요. 곧 열릴 예정이에요.",
    loading: "불러오는 중…",
    loadFailed: "목록을 불러오지 못했어요. 새로고침해 주세요.",
    empty: "아직 요청이 없어요. 첫 요청을 올려 보세요.",
    filterAll: "전체",
    filterOpen: "답을 기다려요",
    filterSolved: "해결됨",
    sortNew: "최신순",
    sortMetoo: "필요한 사람 많은 순",
    open: "답을 기다려요",
    solved: "해결됨",
    answers: (n: number) => `답변 ${n}`,
    metoo: "나도 필요해요",
    metooCount: (n: number) => `${n}명이 필요해요`,
    // 작성
    titleLabel: "어떤 스킬이 필요해요?",
    titlePh: "예: 회의록을 자동으로 요약해 주는 스킬",
    bodyLabel: "자세히 알려 주세요 (선택)",
    bodyPh: "어떤 상황에서 쓰고 싶은지, 지금은 어떻게 하고 있는지 적어 주면 답하기 쉬워요.",
    topicsLabel: "주제 (최대 3개)",
    agentsLabel: "쓰는 에이전트",
    similar: "혹시 이 스킬은 어떠세요?",
    similarLede: "이미 있는 스킬일 수도 있어요. 맞는 게 없으면 그대로 올려 주세요.",
    post: "요청 올리기",
    posting: "올리는 중…",
    signInToPost: "요청을 올리려면 로그인해 주세요.",
    signInToAnswer: "답하려면 로그인해 주세요.",
    // 상세
    backToBoard: "요청 게시판으로",
    notFound: "요청을 찾을 수 없어요. 지워졌거나 주소가 잘못됐어요.",
    answerTitle: "답하기",
    kindExisting: "기존 스킬 알려주기",
    kindBuild: "제가 만들게요",
    kindComment: "댓글",
    pickSkill: "스킬 검색",
    pickSkillPh: "스킬 이름이나 하는 일을 적어 보세요",
    picked: "선택한 스킬",
    repoLabel: "GitHub 저장소 주소 (선택)",
    repoPh: "https://github.com/내아이디/저장소",
    notePh: "왜 이 스킬이 맞는지, 또는 어떻게 만들 계획인지 적어 주세요.",
    commentPh: "궁금한 점이나 도움이 될 정보를 남겨 주세요.",
    send: "답변 올리기",
    accept: "이 답으로 해결",
    accepted: "채택된 답",
    reopen: "다시 열기",
    delete: "삭제",
    confirmDelete: "정말 삭제할까요? 되돌릴 수 없어요.",
    report: "신고",
    reportPh: "신고 이유를 적어 주세요 (스팸, 위험한 링크 등)",
    reportSend: "신고하기",
    reported: "신고를 받았어요. 운영자가 확인할게요.",
    cancel: "취소",
    buildBadge: "제작 중",
    existingBadge: "기존 스킬",
    noAnswers: "아직 답이 없어요. 아는 스킬이 있다면 알려 주세요.",
    ask: (q: string) => `“${q}” 스킬을 요청하기`,
    summary: (open: number, solved: number) => `답을 기다리는 요청 ${open}개, 해결된 요청 ${solved}개`,
    howTitle: "요청은 이렇게 해결돼요",
    how: [
      ["요청 올리기", "필요한 스킬을 평소 말로 적어요."],
      ["답 받기", "아는 사람이 기존 스킬을 알려주거나, 만들 수 있는 사람이 손을 들어요."],
      ["해결", "맞는 답을 고르면 해결로 바뀌고, 같은 걸 찾던 사람도 바로 쓸 수 있어요."],
    ],
    tipsTitle: "답을 빨리 받는 요청",
    tips: ["무엇을 하고 싶은지 한 문장으로 적어요.", "지금은 어떻게 하고 있는지 알려 주세요.", "쓰는 에이전트(Claude Code, Codex 등)를 골라 주세요."],
    emptyTitle: "아직 요청이 없어요",
    emptyLede: "첫 요청을 올려 보세요. 예를 들면 이런 것들이요.",
    emptyExamples: ["회의록을 요약해 주는 스킬", "엑셀 표를 그래프로 바꿔 주는 스킬", "블로그 글을 SEO에 맞게 다듬는 스킬"],
    needIt: "필요해요",
    askLede: "찾는 스킬이 없다면 요청을 올려 보세요. 아는 사람이 알려주거나 만들 수 있는 사람이 답해요.",
  },
  en: {
    board: "Request board",
    boardLede: "Can't find the skill you need? Post what you're looking for, and people who know a skill, or can build one, will answer.",
    newRequest: "Post a request",
    notReady: "The board is getting ready and will open soon.",
    loading: "Loading…",
    loadFailed: "Couldn't load requests. Please refresh.",
    empty: "No requests yet. Post the first one.",
    filterAll: "All",
    filterOpen: "Waiting for answers",
    filterSolved: "Solved",
    sortNew: "Newest",
    sortMetoo: "Most needed",
    open: "Waiting for answers",
    solved: "Solved",
    answers: (n: number) => `${n} answers`,
    metoo: "I need this too",
    metooCount: (n: number) => `${n} need this`,
    titleLabel: "What skill do you need?",
    titlePh: "e.g. A skill that summarizes meeting notes automatically",
    bodyLabel: "Tell us more (optional)",
    bodyPh: "Where you'd use it and how you do it today makes it easier to answer.",
    topicsLabel: "Topics (up to 3)",
    agentsLabel: "Agents you use",
    similar: "Would one of these work?",
    similarLede: "It might already exist. If none fit, go ahead and post.",
    post: "Post request",
    posting: "Posting…",
    signInToPost: "Sign in to post a request.",
    signInToAnswer: "Sign in to answer.",
    backToBoard: "Back to the board",
    notFound: "We couldn't find this request. It was removed or the link is wrong.",
    answerTitle: "Answer",
    kindExisting: "Suggest a skill",
    kindBuild: "I'll build it",
    kindComment: "Comment",
    pickSkill: "Find a skill",
    pickSkillPh: "Type a skill name or what it does",
    picked: "Selected skill",
    repoLabel: "GitHub repository (optional)",
    repoPh: "https://github.com/you/repo",
    notePh: "Say why this skill fits, or how you plan to build it.",
    commentPh: "Ask a question or share something useful.",
    send: "Post answer",
    accept: "Mark as solution",
    accepted: "Accepted answer",
    reopen: "Reopen",
    delete: "Delete",
    confirmDelete: "Delete this? It can't be undone.",
    report: "Report",
    reportPh: "Why are you reporting this? (spam, harmful link, etc.)",
    reportSend: "Send report",
    reported: "Thanks. A moderator will review it.",
    cancel: "Cancel",
    buildBadge: "Building",
    existingBadge: "Existing skill",
    noAnswers: "No answers yet. If you know a skill, share it.",
    ask: (q: string) => `Request a skill for “${q}”`,
    summary: (open: number, solved: number) => `${open} waiting for answers, ${solved} solved`,
    howTitle: "How requests get solved",
    how: [
      ["Post", "Describe the skill you need in plain words."],
      ["Get answers", "Someone points to an existing skill, or offers to build one."],
      ["Solved", "Pick the answer that works. Others looking for the same thing can use it right away."],
    ],
    tipsTitle: "Requests that get answered fast",
    tips: ["Say what you want to do in one sentence.", "Mention how you do it today.", "Pick the agents you use (Claude Code, Codex and so on)."],
    emptyTitle: "No requests yet",
    emptyLede: "Post the first one. For example:",
    emptyExamples: ["A skill that summarizes meeting notes", "A skill that turns spreadsheets into charts", "A skill that polishes blog posts for SEO"],
    needIt: "need it",
    askLede: "If you can't find it, post a request. Someone who knows a skill, or can build one, will answer.",
  },
} as const;

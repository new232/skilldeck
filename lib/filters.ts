import type { Skill } from "./catalog";

/** 주소(?topic=게임,이펙트&agent=Codex&official=1&safe=1&popular=1)에 담는 검색 필터 */
export type Filters = {
  topics: string[];
  agents: string[];
  official: boolean;
  safe: boolean;
  popular: boolean;
};

export const AGENT_FILTERS = ["Claude", "Codex", "Cursor", "Gemini", "Hermes", "Qwen"] as const;
export const POPULAR_MIN = 10_000;

const list = (v: string | null) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);

export function readFilters(p: URLSearchParams): Filters {
  return {
    topics: list(p.get("topic")),
    agents: list(p.get("agent")),
    official: p.get("official") === "1",
    safe: p.get("safe") === "1",
    popular: p.get("popular") === "1",
  };
}

export function writeFilters(p: URLSearchParams, f: Filters) {
  const set = (k: string, v: string | null) => (v ? p.set(k, v) : p.delete(k));
  set("topic", f.topics.join(",") || null);
  set("agent", f.agents.join(",") || null);
  set("official", f.official ? "1" : null);
  set("safe", f.safe ? "1" : null);
  set("popular", f.popular ? "1" : null);
}

/** 주제 칩을 제외한, 패널에서 고르는 필터 개수 (필터 버튼에 숫자로 보여줘요) */
export function panelCount(f: Filters): number {
  return f.agents.length + Number(f.official) + Number(f.safe) + Number(f.popular) + f.topics.length;
}

export function matches(s: Skill, f: Filters, opts: { ignoreTopics?: boolean } = {}): boolean {
  if (!opts.ignoreTopics && f.topics.length && !f.topics.some((t) => s.topics.includes(t))) return false;
  if (f.agents.length && !f.agents.some((a) => s.tools.includes(a))) return false;
  if (f.official && !s.official) return false;
  if (f.safe && s.risk && s.risk.level !== "low") return false;
  if (f.popular && s.installs < POPULAR_MIN) return false;
  return true;
}

export const EMPTY_FILTERS: Filters = { topics: [], agents: [], official: false, safe: false, popular: false };

// ---------- 최근 검색어 (이 브라우저에만 저장) ----------
const KEY = "recent-searches";
export function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}
export function pushRecent(q: string) {
  const t = q.trim();
  if (!t) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([t, ...readRecent().filter((x) => x !== t)].slice(0, 6)));
  } catch {}
}
export function clearRecent() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

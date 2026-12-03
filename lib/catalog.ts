import raw from "@/data/skills.json";

export type Skill = {
  id: string; // owner/repo/skillId
  name: string;
  source: string; // owner/repo
  skillId: string;
  installs: number;
  ko: string;
  en: string;
  desc: string;
  topics: string[];
  tools: string[];
  official: boolean;
  scripts: boolean;
  collectedAt: string;
  /** 처음 목록에 들어온 시각 (같은 수집 회차는 같은 값) */
  firstSeen?: string;
  /** 저장소 GitHub 별 수 */
  stars?: number;
  /** 자동 보안 검사 결과 */
  risk?: { level: "low" | "medium" | "high"; flags: string[] };
  /** 어디서 찾았는지 */
  via?: "skills.sh" | "github";
};

export type Catalog = {
  updatedAt: string;
  source: string;
  count: number;
  items: Skill[];
};

export const catalog = raw as Catalog;

export const skills: Skill[] = [...catalog.items].sort((a, b) => b.installs - a.installs);

/** owner/repo/skillId → owner--repo--skillId (URL에 쓰는 주소) */
export function slugOf(s: Pick<Skill, "id">): string {
  return s.id.toLowerCase().replace(/[^a-z0-9._-]+/g, "--");
}

const bySlug = new Map(skills.map((s) => [slugOf(s), s]));
export function skillBySlug(slug: string): Skill | undefined {
  return bySlug.get(slug);
}

export function ownerOf(s: Pick<Skill, "source">): string {
  return s.source.split("/")[0];
}

export function avatarUrl(owner: string, size = 64): string {
  return `https://github.com/${encodeURIComponent(owner)}.png?size=${size}`;
}

export function installCommand(s: Skill): string {
  return `npx skills add ${s.source} --skill ${s.skillId}`;
}

export function related(s: Skill, n = 4): Skill[] {
  return skills
    .filter((x) => x.id !== s.id)
    .map((x) => ({ x, score: x.topics.filter((t) => s.topics.includes(t)).length }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || b.x.installs - a.x.installs)
    .slice(0, n)
    .map((r) => r.x);
}

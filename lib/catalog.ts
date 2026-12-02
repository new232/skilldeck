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

import type { Metadata } from "next";
import { catalog } from "@/lib/catalog";
import { dict, isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: dict[isLang(lang) ? lang : "ko"].navAbout };
}

const copy = {
  ko: {
    title: "스킬은 이렇게 골라요",
    lede: (n: number, d: string) => `지금 목록에는 skills.sh에서 인기 있는 스킬 ${n}개가 있어요 (${d} 기준). 매주 월요일에 다시 모아서 갱신해요.`,
    sourcesTitle: "어디서 가져오나요",
    sources: [
      ["스킬 목록과 설치 수", "skills.sh 검색. Vercel이 운영하고, npx skills add로 설치된 횟수를 집계해요."],
      ["원문 설명", "각 스킬의 GitHub 저장소에 있는 SKILL.md. 없으면 skills.sh 스킬 페이지의 설명을 써요."],
      ["한국어·영어 한 줄 설명과 주제", "원문을 읽고 입문자가 이해할 수 있는 말로 다시 써요."],
    ],
    colWhat: "항목",
    colWhere: "출처",
    howTitle: "어떻게 고르나요",
    how: [
      "주제 20개(토큰 절약, 게임, 이펙트, 3D, 문서, 파일 변환, 웹, 디자인, 테스트, 코딩, 글쓰기, 마케팅, 연동, 입문, 오픈 모델, 데이터, 영상, 이미지, 에이전트 연결, 기억·인수인계)마다 검색어 2~7개로 skills.sh를 검색하고, GitHub에서 별이 많은 스킬 저장소도 함께 찾아요.",
      "이름이 같은 스킬은 설치 수가 가장 많은 하나만 남겨요. 남의 저장소에 그대로 복사한 스킬이 많아서예요.",
      "주제마다 설치 수 상위 11개를 골라요. 그래서 설치 수가 적은 분야(예: 게임)도 빠지지 않아요.",
      "설명을 확인할 수 없거나, 은퇴했거나, 입문자에게 너무 특수한 스킬(클라우드 관리 도구, 연구용 등)은 빼요.",
    ],
    limitsTitle: "알아두세요",
    limits: [
      "기준은 사실상 인기예요. 설치 수가 많다고 품질이나 안전이 검증된 건 아니에요.",
      "‘공식’은 Anthropic, Vercel, Supabase처럼 도구를 만든 곳의 저장소라는 뜻이에요.",
      "‘스크립트 포함’ 스킬은 컴퓨터에서 명령을 실행할 수 있어요. 설치 전에 GitHub에서 내용을 한번 확인하세요.",
      "정한 검색어로 찾은 스킬만 들어가서, 좋은 스킬이 빠져 있을 수 있어요.",
    ],
  },
  en: {
    title: "How we pick skills",
    lede: (n: number, d: string) => `The list has ${n} popular skills from skills.sh (as of ${d}). It's collected again every Monday.`,
    sourcesTitle: "Where the data comes from",
    sources: [
      ["Skill list and install counts", "skills.sh search. Run by Vercel, it counts installs made with npx skills add."],
      ["Original description", "The SKILL.md in each skill's GitHub repository, or the skills.sh page if that isn't found."],
      ["Plain one-liners and topics", "Written from the original so beginners can follow, in Korean and English."],
    ],
    colWhat: "What",
    colWhere: "Source",
    howTitle: "How we choose",
    how: [
      "For 20 topics (saving tokens, games, effects, 3D, documents, file conversion, web, design, testing, coding, writing, marketing, integrations, beginners, open models, data, video, images, agent teamwork, memory and handoff) we search skills.sh with 2–7 queries each, and also look for well-starred skill repositories on GitHub.",
      "Skills with the same name are merged, keeping the most installed one, because many are straight copies in other repositories.",
      "We keep the 11 most installed per topic, so smaller areas such as games still make the list.",
      "We drop skills whose description can't be checked, retired skills, and ones too specialized for beginners (cloud admin tools, research tooling).",
    ],
    limitsTitle: "Good to know",
    limits: [
      "The main signal is popularity. A high install count doesn't prove quality or safety.",
      "‘Official’ means the repository belongs to the tool's maker, such as Anthropic, Vercel or Supabase.",
      "Skills marked ‘Includes scripts’ can run commands on your computer. Look them over on GitHub before installing.",
      "Only skills found by our queries are included, so good ones may be missing.",
    ],
  },
};

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const c = copy[lang];
  return (
    <div className="page">
      <div className="wrap prose">
        <h1 className="page-title">{c.title}</h1>
        <p className="page-lede">{c.lede(catalog.count, catalog.updatedAt)}</p>

        <h2>{c.sourcesTitle}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{c.colWhat}</th>
                <th>{c.colWhere}</th>
              </tr>
            </thead>
            <tbody>
              {c.sources.map(([a, b]) => (
                <tr key={a}>
                  <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>{c.howTitle}</h2>
        <ol>
          {c.how.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>

        <h2>{c.limitsTitle}</h2>
        <ul>
          {c.limits.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

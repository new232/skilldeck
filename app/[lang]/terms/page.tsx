import type { Metadata } from "next";
import Link from "next/link";
import { isLang, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const copy = {
  ko: {
    title: "이용약관 및 면책",
    lede: (d: string) => `${d}부터 적용돼요. 사이트를 이용하면 아래 내용에 동의한 것으로 봐요.`,
    sections: [
      ["서비스 소개", ["이 사이트는 공개된 AI 에이전트 스킬 정보를 모아, 입문자가 이해하기 쉬운 말로 다시 정리해 보여주는 검색·안내 서비스예요.", "스킬을 직접 만들거나 보관하거나 배포하지 않아요. 설치 명령은 각 스킬의 원래 저장소(GitHub)에서 스킬을 받아와요."]],
      ["정보의 출처와 정확성", ["스킬 목록과 설치 수는 skills.sh, 원문 설명과 저장소 정보는 GitHub에서 가져와요. 한 줄 설명은 원문을 바탕으로 다시 쓴 요약이에요.", "정보는 수집 시점 기준이라 실제와 다를 수 있어요. 정확성이나 최신성을 보장하지 않아요."]],
      ["스킬 설치와 사용에 대한 책임", ["스킬은 각 제작자의 것이고, 이 사이트는 스킬의 품질·안전·동작을 보증하지 않아요.", "스킬은 내 컴퓨터에서 명령을 실행하거나 파일을 바꿀 수 있어요. 설치 전에 원래 저장소에서 내용을 확인하고, 본인 판단과 책임으로 사용해 주세요.", "스킬 설치나 사용으로 생긴 손해에 대해 이 사이트는 법이 허용하는 범위에서 책임지지 않아요."]],
      ["보안 표시의 한계", ["‘설치 전 확인’ 표시는 스킬 파일에서 특정 패턴(외부 다운로드, API 키 사용, 전역 설치 등)을 자동으로 찾아 붙인 참고 정보예요.", "표시가 없다고 안전하다는 뜻은 아니고, 표시가 있다고 위험하다는 뜻도 아니에요."]],
      ["지식재산권과 상표", ["각 스킬의 저작권과 라이선스는 원래 저장소의 라이선스를 따라요.", "이 사이트는 Anthropic, Vercel, GitHub, OpenAI 등 언급된 회사와 관계가 없으며, 제품 이름은 각 회사의 상표예요."]],
      ["요청 게시판 이용 규칙", ["요청과 답변은 누구나 볼 수 있어요. 개인정보, 비밀 키, 남을 해치는 내용을 올리지 마세요.", "스팸, 광고, 악성 링크, 저작권을 침해하는 내용은 알림 없이 숨기거나 지울 수 있어요. 반복되면 이용을 제한해요.", "게시판에 연결된 스킬과 저장소도 각 제작자의 것이에요. 설치 전에 직접 확인해 주세요.", "내가 쓴 글의 책임은 작성자에게 있고, 운영자는 사이트에 보여주는 데 필요한 범위에서만 그 글을 써요."]],
      ["삭제·수정 요청", ["스킬 제작자는 언제든 목록에서 빼거나 설명을 고쳐 달라고 요청할 수 있어요. 확인되면 다음 갱신 전에 반영해요."]],
      ["약관 변경", ["약관은 바뀔 수 있고, 바뀌면 이 페이지에 시행일과 함께 알려요."]],
    ] as [string, string[]][],
    contact: "문의·삭제 요청 방법 보기",
  },
  en: {
    title: "Terms and disclaimer",
    lede: (d: string) => `Effective ${d}. By using this site you agree to the terms below.`,
    sections: [
      ["About the service", ["This site gathers public information about AI agent skills and rewrites it in plain words so beginners can find what they need.", "We don't make, host or distribute skills. Install commands fetch each skill from its original repository on GitHub."]],
      ["Sources and accuracy", ["Skill lists and install counts come from skills.sh; original descriptions and repository details come from GitHub. One-line summaries are rewritten from the originals.", "Information reflects the time it was collected and may be out of date. We don't guarantee it's accurate or current."]],
      ["Your responsibility for installing skills", ["Skills belong to their authors. We don't guarantee their quality, safety or behavior.", "Skills can run commands or change files on your computer. Review the original repository before installing, and use skills at your own judgment and risk.", "To the extent the law allows, we aren't liable for any loss caused by installing or using a skill."]],
      ["Limits of the safety labels", ["‘Check before installing’ labels come from an automatic scan for certain patterns (downloads, API keys, global installs and so on) in a skill's files.", "No label doesn't mean safe, and a label doesn't mean harmful."]],
      ["Intellectual property and trademarks", ["Each skill's copyright and license follow its original repository.", "This site isn't affiliated with Anthropic, Vercel, GitHub, OpenAI or any company mentioned. Product names are trademarks of their owners."]],
      ["Request board rules", ["Requests and answers are public. Don't post personal information, secret keys or anything meant to harm others.", "Spam, ads, malicious links and copyright-infringing content may be hidden or removed without notice. Repeat offenders may be restricted.", "Skills and repositories linked on the board belong to their authors. Check them yourself before installing.", "You're responsible for what you post. We use your posts only as needed to show them on the site."]],
      ["Removal and correction requests", ["Skill authors can ask us to remove a skill or fix its description at any time. Once confirmed, we apply it before the next refresh."]],
      ["Changes", ["These terms may change. We'll post updates here with a new effective date."]],
    ] as [string, string[]][],
    contact: "How to contact us or request removal",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: copy[isLang(lang) ? lang : "ko"].title };
}

export default async function TermsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const c = copy[lang];
  return (
    <div className="page">
      <div className="wrap prose">
        <h1 className="page-title">{c.title}</h1>
        <p className="page-lede">{c.lede(SITE.termsEffective)}</p>
        {c.sections.map(([h, ps]) => (
          <section key={h}>
            <h2>{h}</h2>
            {ps.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        <p style={{ marginTop: 32 }}>
          <Link href={`/${lang}/contact/`} className="text-link">
            {c.contact}
          </Link>
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { CopyButton } from "@/components/CopyButton";
import { isLang, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const copy = {
  ko: {
    title: "문의와 삭제 요청",
    lede: "스킬 제작자라면 목록에서 빼거나 설명을 고쳐 달라고 요청할 수 있어요. 잘못된 정보나 위험해 보이는 스킬 신고도 여기로 보내 주세요.",
    kinds: [
      ["삭제 요청", "내 스킬을 목록에서 빼 주세요."],
      ["수정 요청", "설명, 주제, 호환 에이전트 정보가 틀렸어요."],
      ["위험 신고", "이 스킬이 위험한 동작을 하는 것 같아요."],
      ["그 밖의 문의", "제휴, 제안, 오류 제보 등"],
    ],
    include: "보낼 때 함께 적어 주세요",
    includeList: ["요청 종류 (삭제 / 수정 / 신고 / 문의)", "스킬 주소 (예: owner/repo/skill-name 또는 이 사이트의 상세 페이지 링크)", "삭제·수정 요청이면 제작자임을 확인할 수 있는 정보 (해당 GitHub 저장소 계정 등)", "고칠 내용이나 신고 이유"],
    email: "이메일",
    issue: "GitHub 이슈로 보내기",
    copy: "복사",
    copied: "복사됨",
    none: "문의 창구를 준비하고 있어요. 그동안 각 스킬의 GitHub 저장소로 연락해 주세요.",
    sla: "보통 영업일 기준 7일 안에 답하고, 확인된 삭제 요청은 다음 주간 갱신 전에 반영해요.",
  },
  en: {
    title: "Contact and removal requests",
    lede: "If you made a skill, you can ask us to remove it or fix its description. Please also report wrong information or skills that look harmful here.",
    kinds: [
      ["Removal", "Take my skill off the list."],
      ["Correction", "The description, topics or supported agents are wrong."],
      ["Safety report", "This skill seems to do something harmful."],
      ["Other", "Partnerships, suggestions, bug reports"],
    ],
    include: "Please include",
    includeList: ["Request type (removal / correction / report / other)", "The skill (e.g. owner/repo/skill-name, or the link to its page on this site)", "For removal or correction, something that shows you're the author (such as the GitHub account that owns the repository)", "What to change, or why you're reporting it"],
    email: "Email",
    issue: "Open a GitHub issue",
    copy: "Copy",
    copied: "Copied",
    none: "We're setting up a contact channel. In the meantime, please reach out through each skill's GitHub repository.",
    sla: "We usually reply within 7 business days, and apply confirmed removals before the next weekly refresh.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: copy[isLang(lang) ? lang : "ko"].title };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const c = copy[lang];
  const issueUrl = SITE.repoUrl ? `${SITE.repoUrl.replace(/\/$/, "")}/issues/new?labels=request&title=${encodeURIComponent(lang === "ko" ? "[요청] " : "[Request] ")}` : "";
  return (
    <div className="page">
      <div className="wrap prose">
        <h1 className="page-title">{c.title}</h1>
        <p className="page-lede">{c.lede}</p>

        <div className="kind-grid">
          {c.kinds.map(([h, p]) => (
            <div key={h} className="kind">
              <strong>{h}</strong>
              <span>{p}</span>
            </div>
          ))}
        </div>

        <h2>{c.include}</h2>
        <ul>
          {c.includeList.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>

        <div className="panel" style={{ marginTop: 28 }}>
          {SITE.contactEmail || issueUrl ? (
            <div className="contact-actions">
              {SITE.contactEmail && (
                <div>
                  <div className="label">{c.email}</div>
                  <div className="cmd">
                    <code>{SITE.contactEmail}</code>
                    <CopyButton text={SITE.contactEmail} label={c.copy} done={c.copied} />
                  </div>
                </div>
              )}
              {issueUrl && (
                <a className="btn" href={issueUrl} target="_blank" rel="noopener noreferrer">
                  {c.issue} <Icon name="external" size={15} />
                </a>
              )}
            </div>
          ) : (
            <p style={{ margin: 0 }}>{c.none}</p>
          )}
          <p style={{ margin: "14px 0 0", fontSize: "0.88rem", color: "var(--muted)" }}>{c.sla}</p>
        </div>
      </div>
    </div>
  );
}

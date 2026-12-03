import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const copy = {
  ko: {
    title: "개인정보처리방침",
    lede: (d: string) => `${d}부터 적용돼요. 스킬 검색은 로그인 없이 쓸 수 있어요. 검색어는 누가 찾았는지 모르게 집계하고, 개인 정보는 요청 게시판을 쓸 때만 처리해요.`,
    sections: [
      ["모으는 정보", ["Google 또는 GitHub로 로그인하면 계정 이름(Google 계정 이름 또는 GitHub 아이디), 프로필 사진 주소, 이메일 주소를 받아요. 비밀번호는 받지 않아요.", "게시판에 쓴 요청, 답변, ‘나도 필요해요’, 신고 내용과 작성 시각을 저장해요.", "검색창에 입력한 검색어를 언어(한국어·영어), 시각과 함께 저장해요. 누가 검색했는지(계정, IP 주소 등)는 함께 저장하지 않고, 이메일·주소·긴 숫자처럼 보이는 검색어는 저장하지 않아요. 90일이 지나면 지워요."]],
      ["쓰는 목적", ["게시판에 작성자를 표시하고, 내가 쓴 글을 고치거나 지울 수 있게 하는 데 써요.", "스팸과 악용을 막기 위해 하루 작성 개수를 세고 신고를 검토해요.", "검색어는 최근 2주 동안 3번 이상 나온 것만 ‘요즘 많이 찾는’ 목록으로 홈에 보여줘요.", "광고나 마케팅에 쓰지 않고, 다른 곳에 팔지 않아요."]],
      ["공개되는 정보", ["계정 이름, 프로필 사진, 내가 쓴 요청과 답변은 누구나 볼 수 있어요. Google로 로그인하면 Google 계정에 적힌 이름이 그대로 보이니, 원하지 않으면 GitHub로 로그인하거나 Google 계정 이름을 바꿔 주세요. 이메일 주소는 공개하지 않아요."]],
      ["보관과 삭제", ["계정이 있는 동안 보관해요. 글은 언제든 직접 지울 수 있어요.", "계정과 모든 글을 지우고 싶다면 문의 페이지로 요청해 주세요. 확인 후 지체 없이 지워요."]],
      ["처리를 맡기는 곳", ["데이터베이스와 로그인은 Supabase, 로그인 인증은 Google과 GitHub, 사이트 호스팅은 Cloudflare가 맡아요. 이 과정에서 정보가 해외 서버에 저장될 수 있어요."]],
      ["쿠키와 저장소", ["로그인 상태, 선택한 언어, 최근 검색어(최대 6개)를 이 브라우저 저장소에만 보관해요. 광고나 추적용 쿠키는 쓰지 않아요."]],
      ["개인정보 보호책임자", [SITE.privacyOfficer || "운영자 (문의 페이지로 연락해 주세요)"]],
      ["문의", ["개인정보에 관한 문의와 열람·정정·삭제 요청은 문의 페이지로 보내 주세요."]],
    ] as [string, string[]][],
  },
  en: {
    title: "Privacy policy",
    lede: (d: string) => `Effective ${d}. You can search skills without signing in. Search terms are counted anonymously, and personal information is only processed when you use the request board.`,
    sections: [
      ["What we collect", ["When you sign in with Google or GitHub, we receive your account name (Google account name or GitHub username), avatar URL and email address. We never receive your password.", "We store the requests, answers, ‘I need this too’ marks and reports you post, with their times.", "We store what you type in the search box, with its language and time. We don't store who searched (no account or IP address), we skip terms that look like emails, addresses or long numbers, and we delete them after 90 days."]],
      ["Why", ["To show who posted, and to let you edit or delete your own posts.", "To count daily posts and review reports, which limits spam and abuse.", "Search terms that appear at least 3 times in the last two weeks are shown on the home page as trending.", "We don't use it for ads or marketing, and we don't sell it."]],
      ["What's public", ["Your account name, avatar, and the requests and answers you post are visible to everyone. With Google sign-in, the name on your Google account is shown, so sign in with GitHub or change that name if you prefer. Your email isn't shown."]],
      ["Retention and deletion", ["We keep it while your account exists. You can delete your posts at any time.", "To delete your account and all posts, contact us through the contact page and we'll remove them promptly."]],
      ["Service providers", ["Supabase runs the database and sign-in, Google and GitHub handle authentication, and Cloudflare hosts the site. Your data may be stored on servers outside your country."]],
      ["Cookies and storage", ["We keep your sign-in state, language choice and up to 6 recent searches in this browser's storage only. We don't use advertising or tracking cookies."]],
      ["Privacy officer", [SITE.privacyOfficer || "The operator (reach us through the contact page)"]],
      ["Contact", ["Send privacy questions, or requests to see, correct or delete your data, through the contact page."]],
    ] as [string, string[]][],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: copy[isLang(lang) ? lang : "ko"].title };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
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
      </div>
    </div>
  );
}

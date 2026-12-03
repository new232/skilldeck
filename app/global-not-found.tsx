import type { Metadata } from "next";
import { LogoMark } from "@/components/Logo";
import { BASE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = { title: "페이지를 찾을 수 없어요 · Page not found" };

// 없는 주소로 왔을 때. 언어를 모르니 한국어·영어를 함께 보여주고, 바로 검색할 수 있게 해요.
export default function GlobalNotFound() {
  return (
    <html lang="ko">
      <body>
        <main className="nf">
          <a href={`${BASE}/ko/`} className="logo" aria-label="스킬덱 홈">
            <LogoMark size={40} />
          </a>
          <p className="nf-code">404</p>
          <h1>찾는 카드가 이 덱에 없어요</h1>
          <p className="nf-lede">
            주소가 바뀌었거나 목록에서 빠진 스킬일 수 있어요. 하고 싶은 일로 다시 찾아보세요.
            <br />
            <span lang="en">This page isn’t in the deck. Try searching for what you want to do.</span>
          </p>
          <form action={`${BASE}/ko/`} method="get" className="searchbar nf-search" role="search">
            <input type="search" name="q" placeholder="예: 토큰 줄이는 스킬…" aria-label="스킬 검색" autoComplete="off" />
            <button type="submit" className="btn">
              찾기
            </button>
          </form>
          <p className="nf-links">
            <a href={`${BASE}/ko/`}>한국어 홈</a>
            <a href={`${BASE}/en/`} lang="en">
              English home
            </a>
            <a href={`${BASE}/ko/requests/`}>요청 게시판</a>
          </p>
        </main>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { RequestView } from "@/components/board/RequestView";
import { bt } from "@/lib/board";
import { isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: bt[isLang(lang) ? lang : "ko"].board };
}

// 정적 사이트라서 요청 번호는 주소의 ?id= 로 받아요
export default async function RequestViewPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  return (
    <div className="page">
      <div className="wrap board">
        <Suspense fallback={<p className="board-note">{bt[lang].loading}</p>}>
          <RequestView lang={lang} />
        </Suspense>
      </div>
    </div>
  );
}

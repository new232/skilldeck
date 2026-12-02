import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RequestList } from "@/components/board/RequestList";
import { bt } from "@/lib/board";
import { isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = bt[isLang(lang) ? lang : "ko"];
  return { title: t.board, description: t.boardLede };
}

export default async function RequestsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const t = bt[lang];
  return (
    <div className="page">
      <div className="wrap-wide board-wide">
        <div className="board-head">
          <div>
            <h1 className="page-title">{t.board}</h1>
            <p className="page-lede">{t.boardLede}</p>
          </div>
          <Link href={`/${lang}/requests/new/`} className="btn">
            {t.newRequest}
          </Link>
        </div>
        <Suspense fallback={<p className="board-note">{t.loading}</p>}>
          <RequestList lang={lang} />
        </Suspense>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NewRequest } from "@/components/board/NewRequest";
import { bt } from "@/lib/board";
import { isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: bt[isLang(lang) ? lang : "ko"].newRequest };
}

export default async function NewRequestPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "ko";
  const t = bt[lang];
  return (
    <div className="page">
      <div className="wrap board">
        <Link href={`/${lang}/requests/`} className="crumb">
          {t.backToBoard}
        </Link>
        <h1 className="page-title">{t.newRequest}</h1>
        <Suspense fallback={<p className="board-note">{t.loading}</p>}>
          <NewRequest lang={lang} />
        </Suspense>
      </div>
    </div>
  );
}

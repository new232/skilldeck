"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bt, type RequestRow } from "@/lib/board";
import type { Lang } from "@/lib/i18n";
import { supabase, timeAgo } from "@/lib/supabase";

/** 요청 게시판의 최근 글. 사람들이 지금 무엇을 찾는지 보여줘요. 글이 없으면 작성 안내만. */
export function BoardRail({ lang }: { lang: Lang }) {
  const ko = lang === "ko";
  const [rows, setRows] = useState<RequestRow[] | null>(null);
  useEffect(() => {
    const sb = supabase();
    if (!sb) return setRows([]);
    sb.from("request_feed")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(6)
      .then(({ data, error }) => setRows(error ? [] : ((data as RequestRow[]) ?? [])));
  }, []);

  return (
    <section className="rail wrap-wide" aria-labelledby="rail-board">
      <div className="rail-head">
        <h2 id="rail-board">{ko ? "사람들이 찾고 있어요" : "People are looking for"}</h2>
        <p>{ko ? "없는 스킬은 요청 게시판에 올리면 다른 사람이 찾아 주거나 만들어 줘요." : "Can't find it? Ask on the board and others will point you to one or build it."}</p>
        <Link href={`/${lang}/requests/`} className="text-link">
          {ko ? "게시판 보기" : "Open the board"}
        </Link>
      </div>
      {rows && rows.length > 0 ? (
        <ul className="rail-row board-rail">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/${lang}/requests/view/?id=${r.id}`} className={`ask-card ask-${r.status}`}>
                <span className="ask-status">{r.status === "solved" ? (ko ? "해결됨" : "Solved") : ko ? "찾는 중" : "Open"}</span>
                <strong>{r.title}</strong>
                <span className="ask-meta">
                  {ko ? `답변 ${r.answer_count} · 나도 필요 ${r.metoo_count}` : `${r.answer_count} answers · ${r.metoo_count} me too`} · {timeAgo(r.created_at, lang)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        rows && (
          <Link href={`/${lang}/requests/new/`} className="ask-empty">
            <strong>{ko ? "첫 번째 요청을 올려 보세요" : "Be the first to ask"}</strong>
            <span>{bt[lang].askLede}</span>
          </Link>
        )
      )}
    </section>
  );
}

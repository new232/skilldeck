"use client";

import { Icon } from "@/components/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { bt, type RequestRow } from "@/lib/board";
import { topicName, type Lang } from "@/lib/i18n";
import { supabase, timeAgo } from "@/lib/supabase";

type Filter = "all" | "open" | "solved";
type Sort = "new" | "metoo";

export function RequestList({ lang }: { lang: Lang }) {
  const t = bt[lang];
  const sb = supabase();
  const [rows, setRows] = useState<RequestRow[] | null>(null);
  const [counts, setCounts] = useState<{ open: number; solved: number } | null>(null);
  const [failed, setFailed] = useState(false);
  // 필터·정렬은 주소(?status=&sort=)에 담아서 새로고침·공유해도 그대로예요
  const router = useRouter();
  const params = useSearchParams();
  const pStatus = params.get("status");
  const filter: Filter = pStatus === "open" || pStatus === "solved" ? pStatus : "all";
  const sort: Sort = params.get("sort") === "metoo" ? "metoo" : "new";
  const setParam = (k: string, v: string, def: string) => {
    const sp = new URLSearchParams(params.toString());
    if (v === def) sp.delete(k);
    else sp.set(k, v);
    const qs = sp.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
  };
  const setFilter = (f: Filter) => setParam("status", f, "all");
  const setSort = (s: Sort) => setParam("sort", s, "new");

  useEffect(() => {
    if (!sb) return;
    Promise.all([
      sb.from("requests").select("id", { count: "exact", head: true }).eq("status", "open"),
      sb.from("requests").select("id", { count: "exact", head: true }).eq("status", "solved"),
    ]).then(([o, s]) => setCounts({ open: o.count ?? 0, solved: s.count ?? 0 }));
  }, [sb]);

  useEffect(() => {
    if (!sb) return;
    setRows(null);
    let q = sb.from("request_feed").select("*").limit(100);
    if (filter !== "all") q = q.eq("status", filter);
    q = sort === "new" ? q.order("created_at", { ascending: false }) : q.order("metoo_count", { ascending: false }).order("created_at", { ascending: false });
    q.then(({ data, error }) => {
      if (error) setFailed(true);
      else setRows(data as RequestRow[]);
    });
  }, [sb, filter, sort]);

  if (!sb) return <p className="board-note">{t.notReady}</p>;

  const total = counts ? counts.open + counts.solved : null;

  return (
    <div className="board-layout">
      <div className="board-main">
        <div className="board-toolbar">
          <div className="seg" role="group" aria-label={lang === "ko" ? "상태" : "Status"}>
            {(["all", "open", "solved"] as Filter[]).map((f) => (
              <button key={f} type="button" className="pill" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === "all" ? t.filterAll : f === "open" ? t.filterOpen : t.filterSolved}
                {counts && <span className="count">{f === "all" ? total : f === "open" ? counts.open : counts.solved}</span>}
              </button>
            ))}
          </div>
          <label className="sort-select">
            <span className="sr-only">{lang === "ko" ? "정렬" : "Sort"}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="new">{t.sortNew}</option>
              <option value="metoo">{t.sortMetoo}</option>
            </select>
          </label>
        </div>

        {failed ? (
          <p className="board-note">{t.loadFailed}</p>
        ) : rows === null ? (
          <ul className="quests" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <li key={i} className="quest skeleton" />
            ))}
          </ul>
        ) : rows.length === 0 ? (
          <div className="board-empty">
            <strong>{t.emptyTitle}</strong>
            <p>{t.emptyLede}</p>
            <div className="board-empty-examples">
              {t.emptyExamples.map((ex) => (
                <Link key={ex} href={`/${lang}/requests/new/?q=${encodeURIComponent(ex)}`} className="chip">
                  {ex}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <ul className="quests">
            {rows.map((r) => (
              <li key={r.id} className={`quest quest-${r.status}`}>
                <div className="quest-body">
                  <Link href={`/${lang}/requests/view/?id=${r.id}`} className="quest-title">
                    {r.title}
                  </Link>
                  <div className="quest-meta">
                    {r.status === "solved" && (
                      <span className="status status-solved">
                        <Icon name="check" size={13} />
                        {t.solved}
                      </span>
                    )}
                    {r.topics.map((tag) => (
                      <span key={tag} className="badge">
                        {topicName(tag, lang)}
                      </span>
                    ))}
                    <span className="meta-item">
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                      </svg>
                      {r.answer_count}
                    </span>
                    <span className="meta-item">
                      {r.author_avatar && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.author_avatar} alt="" width={18} height={18} referrerPolicy="no-referrer" />
                      )}
                      {r.author_name}
                    </span>
                    <span className="meta-item muted">{timeAgo(r.created_at, lang)}</span>
                  </div>
                </div>
                <div className={`need${r.metoo_count > 0 ? " has" : ""}`} aria-label={t.metooCount(r.metoo_count)}>
                  <strong>{r.metoo_count}</strong>
                  <span>{t.needIt}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="board-side">
        <section className="side-card">
          <h2>{t.howTitle}</h2>
          <ol className="how">
            {t.how.map(([h, p]) => (
              <li key={h}>
                <strong>{h}</strong>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="side-card quiet">
          <h2>{t.tipsTitle}</h2>
          <ul className="tips">
            {t.tips.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}

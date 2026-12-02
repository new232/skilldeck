"use client";

import { Icon } from "./Icon";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { skills } from "@/lib/catalog";
import { dict, topicName, TOPICS, type Lang } from "@/lib/i18n";
import { search, type Hit } from "@/lib/search";
import { bt } from "@/lib/board";
import Link from "next/link";
import { SkillCard } from "./SkillCard";

type Sort = "relevance" | "installs" | "stars";
const PAGE = 24;

export function SearchExperience({ lang, heading, aside }: { lang: Lang; heading: React.ReactNode; aside?: React.ReactNode }) {
  const t = dict[lang];
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const urlTopic = params.get("topic") ?? "";

  const [draft, setDraft] = useState(urlQ);
  const pSort = params.get("sort");
  const sort: Sort = pSort === "installs" || pSort === "stars" ? pSort : "relevance";
  const setSort = (s: Sort) => {
    const sp = new URLSearchParams(params.toString());
    if (s === "relevance") sp.delete("sort");
    else sp.set("sort", s);
    const qs = sp.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
  };
  const [limit, setLimit] = useState(PAGE);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => setDraft(urlQ), [urlQ]);
  useEffect(() => setLimit(PAGE), [urlQ, urlTopic]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName ?? "")) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (q: string, topic = "", scroll = true) => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (topic) sp.set("topic", topic);
    const qs = sp.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
    if (scroll && (q.trim() || topic)) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const { analysis, hits } = useMemo(() => {
    if (!urlQ.trim()) return { analysis: null, hits: skills.map<Hit>((skill) => ({ skill, score: 0, reasons: [] })) };
    return search(skills, urlQ);
  }, [urlQ]);

  const topicCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const h of hits) for (const tag of h.skill.topics) m.set(tag, (m.get(tag) ?? 0) + 1);
    return Object.keys(TOPICS)
      .filter((k) => m.has(k))
      .map((k) => [k, m.get(k)!] as const);
  }, [hits]);

  const searching = Boolean(urlQ.trim());
  const effectiveSort: Sort = !searching && sort === "relevance" ? "installs" : sort;

  const shown = useMemo(() => {
    let list = urlTopic ? hits.filter((h) => h.skill.topics.includes(urlTopic)) : hits;
    if (effectiveSort === "installs") list = [...list].sort((a, b) => b.skill.installs - a.skill.installs || (b.skill.stars ?? 0) - (a.skill.stars ?? 0));
    if (effectiveSort === "stars") list = [...list].sort((a, b) => (b.skill.stars ?? 0) - (a.skill.stars ?? 0));
    return list;
  }, [hits, urlTopic, effectiveSort]);

  const notices: string[] = [];
  if (analysis?.models.includes("Hermes")) notices.push(t.hintHermes);
  const others = analysis?.models.filter((m) => m !== "Hermes") ?? [];
  if (others.length) notices.push(t.hintGeneral(others.join(", ")));
  if (analysis?.unknownModel) notices.push(t.hintUnknown(analysis.unknownModel));

  const title = searching ? t.resultsFor(urlQ) : urlTopic ? topicName(urlTopic, lang) : t.popular;

  return (
    <>
      <section className="hero">
        <div className="wrap-wide hero-inner">
          <div className="hero-copy">
          {heading}
          <form
            className="searchbar"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              go(draft, "");
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={inputRef}
              id="q"
              type="search"
              name="q"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
              autoComplete="off"
              enterKeyHint="search"
            />
            {draft && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setDraft("");
                  go("", "", false);
                  inputRef.current?.focus();
                }}
                aria-label={t.clear}
              >
                <Icon name="close" size={18} />
              </button>
            )}
            <button type="submit" className="btn">
              {t.search}
            </button>
          </form>
          <div className="examples">
            <span className="examples-label">{t.tryThese}</span>
            {t.examples.map((ex) => (
              <button
                key={ex}
                type="button"
                className="chip"
                onClick={() => {
                  setDraft(ex);
                  go(ex, "");
                }}
              >
                {ex}
              </button>
            ))}
          </div>
          </div>
          {aside && <div className="hero-aside">{aside}</div>}
        </div>
      </section>

      <div className="filterbar">
        <div className="wrap-wide filterbar-inner">
          <div className="topic-row" role="group" aria-label={t.topicsFilter}>
            <button type="button" className="pill" aria-pressed={!urlTopic} onClick={() => go(urlQ, "", false)}>
              {t.allTopics} <span className="count">{hits.length}</span>
            </button>
            {topicCounts.map(([tag, n]) => (
              <button key={tag} type="button" className="pill" aria-pressed={urlTopic === tag} onClick={() => go(urlQ, urlTopic === tag ? "" : tag, false)}>
                {topicName(tag, lang)} <span className="count">{n}</span>
              </button>
            ))}
          </div>
          <label className="sort-select">
            <span className="sr-only">{t.sortBy}</span>
            <select value={effectiveSort} onChange={(e) => setSort(e.target.value as Sort)}>
              {searching && <option value="relevance">{t.sortRelevance}</option>}
              <option value="installs">{t.sortInstalls}</option>
              <option value="stars">{t.sortStars}</option>
            </select>
          </label>
        </div>
      </div>

      <section className="wrap-wide gallery" ref={resultsRef}>
        <div className="results-head" aria-live="polite">
          <h2>
            {title}
            <span className="n">{t.results(shown.length)}</span>
          </h2>
          {analysis && (analysis.topics.length > 0 || analysis.models.length > 0 || analysis.keywords.length > 0) && (
            <div className="understood">
              <span>{t.understood}</span>
              {analysis.topics.map((tag) => (
                <mark key={tag}>{topicName(tag, lang)}</mark>
              ))}
              {analysis.models.map((m) => (
                <mark key={m}>{m}</mark>
              ))}
              {analysis.keywords.length > 0 && (
                <span className="keywords" title={lang === "ko" ? "형태소 분석으로 뽑은 핵심어" : "Keywords from the analysis"}>
                  {analysis.keywords.map((k) => (
                    <span key={k} className="kw">
                      {k}
                    </span>
                  ))}
                </span>
              )}
            </div>
          )}
        </div>

        {notices.length > 0 && (
          <div className="notice" role="note">
            {notices.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
        )}

        {shown.length === 0 ? (
          <div className="empty">
            <strong>{t.noResults}</strong>
            <p>{t.noResultsHint}</p>
          </div>
        ) : (
          <div className="tiles">
            {shown.slice(0, limit).map((h) => (
              <SkillCard key={h.skill.id} skill={h.skill} lang={lang} reasons={searching ? h.reasons : undefined} />
            ))}
          </div>
        )}

        {searching && (
          <div className="ask-cta">
            <div>
              <strong>{bt[lang].ask(urlQ)}</strong>
              <p>{bt[lang].askLede}</p>
            </div>
            <Link href={`/${lang}/requests/new/?q=${encodeURIComponent(urlQ)}`} className="btn">
              {bt[lang].newRequest}
            </Link>
          </div>
        )}

        {shown.length > limit && (
          <div className="load-more">
            <button type="button" className="btn-outline" onClick={() => setLimit((n) => n + PAGE)}>
              {t.loadMore} ({shown.length - limit})
            </button>
          </div>
        )}
      </section>
    </>
  );
}

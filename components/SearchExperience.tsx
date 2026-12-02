"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { skills } from "@/lib/catalog";
import { dict, topicName, TOPICS, type Lang } from "@/lib/i18n";
import { search, type Hit } from "@/lib/search";
import { SkillCard } from "./SkillCard";

type Sort = "relevance" | "installs";

export function SearchExperience({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const urlTopic = params.get("topic") ?? "";

  const [draft, setDraft] = useState(urlQ);
  const [sort, setSort] = useState<Sort>("relevance");
  const [showAll, setShowAll] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => setDraft(urlQ), [urlQ]);

  // "/" 키로 검색창에 바로 들어가기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (q: string, topic = "") => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (topic) sp.set("topic", topic);
    const qs = sp.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
    setShowAll(false);
    if (q.trim() || topic) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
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

  const shown = useMemo(() => {
    let list = urlTopic ? hits.filter((h) => h.skill.topics.includes(urlTopic)) : hits;
    if (sort === "installs" || !urlQ) list = [...list].sort((a, b) => b.skill.installs - a.skill.installs);
    return list;
  }, [hits, urlTopic, sort, urlQ]);

  const searching = Boolean(urlQ.trim());
  const filtering = searching || Boolean(urlTopic);
  const limit = filtering || showAll ? shown.length : 9;

  const notices: string[] = [];
  if (analysis?.models.includes("Hermes")) notices.push(t.hintHermes);
  const others = analysis?.models.filter((m) => m !== "Hermes") ?? [];
  if (others.length) notices.push(t.hintGeneral(others.join(", ")));
  if (analysis?.unknownModel) notices.push(t.hintUnknown(analysis.unknownModel));

  const heading = searching ? t.resultsFor(urlQ) : urlTopic ? topicName(urlTopic, lang) : t.popular;

  return (
    <>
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
              go("", "");
              inputRef.current?.focus();
            }}
            aria-label={t.clear}
          >
            ✕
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

      <div ref={resultsRef} style={{ scrollMarginTop: 80, paddingTop: 44 }}>
        <div className="results-head">
          <h2>
            {heading}
            {filtering && <span className="n">{t.results(shown.length)}</span>}
          </h2>
          {searching && shown.length > 1 && (
            <div className="sort" role="group" aria-label={t.sortBy}>
              <button type="button" aria-pressed={sort === "relevance"} onClick={() => setSort("relevance")}>
                {t.sortRelevance}
              </button>
              <button type="button" aria-pressed={sort === "installs"} onClick={() => setSort("installs")}>
                {t.sortInstalls}
              </button>
            </div>
          )}
        </div>

        {analysis && (analysis.topics.length > 0 || analysis.models.length > 0) && (
          <div className="understood">
            <span>{t.understood}</span>
            {analysis.topics.map((tag) => (
              <mark key={tag}>{topicName(tag, lang)}</mark>
            ))}
            {analysis.models.map((m) => (
              <mark key={m}>{m}</mark>
            ))}
          </div>
        )}

        {notices.length > 0 && (
          <div className="notice" role="note">
            {notices.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
        )}

        {topicCounts.length > 0 && (
          <div className="topic-row" role="group" aria-label={t.topicsFilter}>
            <button type="button" className="chip" aria-pressed={!urlTopic} onClick={() => go(urlQ, "")}>
              {t.allTopics} <span className="count">{hits.length}</span>
            </button>
            {topicCounts.map(([tag, n]) => (
              <button key={tag} type="button" className="chip" aria-pressed={urlTopic === tag} onClick={() => go(urlQ, urlTopic === tag ? "" : tag)}>
                {topicName(tag, lang)} <span className="count">{n}</span>
              </button>
            ))}
          </div>
        )}

        {shown.length === 0 ? (
          <div className="empty">
            <strong>{t.noResults}</strong>
            <p>{t.noResultsHint}</p>
          </div>
        ) : (
          <div className="grid">
            {shown.slice(0, limit).map((h) => (
              <SkillCard key={h.skill.id} skill={h.skill} lang={lang} reasons={searching ? h.reasons : undefined} />
            ))}
          </div>
        )}

        {!filtering && !showAll && shown.length > limit && (
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <button type="button" className="chip" onClick={() => setShowAll(true)}>
              {t.navAll} {shown.length} →
            </button>
          </div>
        )}
      </div>
    </>
  );
}

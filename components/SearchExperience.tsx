"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { bt } from "@/lib/board";
import { skills } from "@/lib/catalog";
import { AGENT_FILTERS, EMPTY_FILTERS, matches, panelCount, pushRecent, readFilters, writeFilters, type Filters } from "@/lib/filters";
import { dict, topicName, TOPICS, type Lang } from "@/lib/i18n";
import { search, type Hit } from "@/lib/search";
import { FilterPanel, type FilterPanelHandle } from "./search/FilterPanel";
import { SearchBox, type Scope, type SearchBoxHandle } from "./search/SearchBox";
import { SkillCard } from "./SkillCard";

type Sort = "relevance" | "installs" | "stars";
const PAGE = 24;
const HOME_PREVIEW = 8; // 검색 전 홈에서는 두 줄만 보여주고 꾸러미·사용법이 바로 보이게 (Figma 시안 A)

/**
 * 비핸스 홈처럼: 히어로 바로 아래 고정 검색 바
 * [필터] [검색 대상 ▾ | 검색창 + 제안] [정렬]  /  아래 줄에 주제 칩
 */
export function SearchExperience({ lang, heading, aside }: { lang: Lang; heading: React.ReactNode; aside?: React.ReactNode }) {
  const t = dict[lang];
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const filters = readFilters(params);
  const pSort = params.get("sort");
  const sort: Sort = pSort === "installs" || pSort === "stars" ? pSort : "relevance";

  const [draft, setDraft] = useState(urlQ);
  const searching = Boolean(urlQ.trim());
  const filtering = panelCount(filters) > 0;
  const browsing = !searching && !filtering;
  const [limit, setLimit] = useState(browsing ? HOME_PREVIEW : PAGE);
  const boxRef = useRef<SearchBoxHandle>(null);
  const panelRef = useRef<FilterPanelHandle>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => setDraft(urlQ), [urlQ]);
  const filterKey = params.toString();
  useEffect(() => setLimit(browsing ? HOME_PREVIEW : PAGE), [filterKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // "/" 키로 검색창에 바로 들어가기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName ?? "")) {
        e.preventDefault();
        boxRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const replace = (mut: (sp: URLSearchParams) => void, scroll = false) => {
    const sp = new URLSearchParams(params.toString());
    mut(sp);
    const qs = sp.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
    if (scroll) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const setFilters = (f: Filters) => replace((sp) => writeFilters(sp, f));
  const setSort = (s: Sort) => replace((sp) => (s === "relevance" ? sp.delete("sort") : sp.set("sort", s)));
  const submit = (q: string, scope: Scope) => {
    pushRecent(q);
    if (scope === "requests") {
      router.push(`/${lang}/requests/${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
      return;
    }
    replace((sp) => (q.trim() ? sp.set("q", q.trim()) : sp.delete("q")), Boolean(q.trim()));
  };

  const { analysis, hits } = useMemo(() => {
    if (!urlQ.trim()) return { analysis: null, hits: skills.map<Hit>((skill) => ({ skill, score: 0, reasons: [] })) };
    return search(skills, urlQ);
  }, [urlQ]);

  // 패널·칩에 보일 개수: 주제를 뺀 나머지 필터를 적용한 결과 기준
  const base = useMemo(() => hits.filter((h) => matches(h.skill, filters, { ignoreTopics: true })), [hits, filterKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const topicCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const h of base) for (const tag of h.skill.topics) m.set(tag, (m.get(tag) ?? 0) + 1);
    return m;
  }, [base]);
  const agentCounts = useMemo(() => {
    const m = new Map<string, number>();
    const pool = hits.filter((h) => matches(h.skill, { ...filters, agents: [] }));
    for (const h of pool) for (const a of h.skill.tools) if ((AGENT_FILTERS as readonly string[]).includes(a)) m.set(a, (m.get(a) ?? 0) + 1);
    return m;
  }, [hits, filterKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const effectiveSort: Sort = !searching && sort === "relevance" ? "installs" : sort;
  const shown = useMemo(() => {
    let list = base.filter((h) => !filters.topics.length || filters.topics.some((tg) => h.skill.topics.includes(tg)));
    if (effectiveSort === "installs") list = [...list].sort((a, b) => b.skill.installs - a.skill.installs || (b.skill.stars ?? 0) - (a.skill.stars ?? 0));
    if (effectiveSort === "stars") list = [...list].sort((a, b) => (b.skill.stars ?? 0) - (a.skill.stars ?? 0));
    return list;
  }, [base, filterKey, effectiveSort]); // eslint-disable-line react-hooks/exhaustive-deps

  const notices: string[] = [];
  if (analysis?.models.includes("Hermes")) notices.push(t.hintHermes);
  const others = analysis?.models.filter((m) => m !== "Hermes") ?? [];
  if (others.length) notices.push(t.hintGeneral(others.join(", ")));
  if (analysis?.unknownModel) notices.push(t.hintUnknown(analysis.unknownModel));

  const title = searching ? t.resultsFor(urlQ) : filters.topics.length === 1 && !filtering ? topicName(filters.topics[0], lang) : filtering ? (lang === "ko" ? "필터 결과" : "Filtered") : t.popular;
  const nPanel = panelCount(filters);
  const chipTopics = Object.keys(TOPICS).filter((k) => (topicCounts.get(k) ?? 0) > 0 || filters.topics.includes(k));

  // 적용된 필터를 한눈에 (비핸스의 '선택한 필터' 칩)
  const applied: { label: string; clear: () => void }[] = [
    ...filters.agents.map((a) => ({ label: a, clear: () => setFilters({ ...filters, agents: filters.agents.filter((x) => x !== a) }) })),
    ...(filters.official ? [{ label: lang === "ko" ? "공식만" : "Official", clear: () => setFilters({ ...filters, official: false }) }] : []),
    ...(filters.safe ? [{ label: lang === "ko" ? "확인 표시 없음" : "No ‘Check first’", clear: () => setFilters({ ...filters, safe: false }) }] : []),
    ...(filters.popular ? [{ label: lang === "ko" ? "설치 1만+" : "10K+ installs", clear: () => setFilters({ ...filters, popular: false }) }] : []),
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap-wide hero-inner">
          <div className="hero-copy">
            {heading}
            <div className="examples">
              <span className="examples-label">{t.tryThese}</span>
              {t.examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  className="chip"
                  onClick={() => {
                    setDraft(ex);
                    submit(ex, "skills");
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
        <div className="wrap-wide">
          <div className="filterbar-main">
            <button type="button" className={`filter-btn${nPanel ? " on" : ""}`} onClick={() => panelRef.current?.open()} aria-haspopup="dialog">
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                <path d="M3 5h14M6 10h8M8.5 15h3" />
              </svg>
              <span>{lang === "ko" ? "필터" : "Filters"}</span>
              {nPanel > 0 && <span className="filter-count">{nPanel}</span>}
            </button>
            <SearchBox ref={boxRef} lang={lang} value={draft} onChange={setDraft} onSubmit={submit} onPickTopic={(tag) => setFilters({ ...filters, topics: [tag] })} />
            <label className="sort-select">
              <span className="sr-only">{t.sortBy}</span>
              <select id="sort" value={effectiveSort} onChange={(e) => setSort(e.target.value as Sort)}>
                {searching && <option value="relevance">{t.sortRelevance}</option>}
                <option value="installs">{t.sortInstalls}</option>
                <option value="stars">{t.sortStars}</option>
              </select>
            </label>
          </div>
          <div className="topic-row" role="group" aria-label={t.topicsFilter}>
            <button type="button" className="pill" aria-pressed={!filters.topics.length} onClick={() => setFilters({ ...filters, topics: [] })}>
              {t.allTopics} <span className="count">{base.length}</span>
            </button>
            {chipTopics.map((tag) => (
              <button
                key={tag}
                type="button"
                className="pill"
                aria-pressed={filters.topics.includes(tag)}
                onClick={() => setFilters({ ...filters, topics: filters.topics.includes(tag) ? filters.topics.filter((x) => x !== tag) : [...filters.topics, tag] })}
              >
                {topicName(tag, lang)} <span className="count">{topicCounts.get(tag) ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <FilterPanel ref={panelRef} lang={lang} filters={filters} onChange={setFilters} topicCounts={topicCounts} agentCounts={agentCounts} resultCount={shown.length} />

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

        {applied.length > 0 && (
          <div className="applied">
            {applied.map((a) => (
              <button key={a.label} type="button" className="applied-chip" onClick={a.clear} aria-label={`${a.label} ${lang === "ko" ? "필터 해제" : "remove filter"}`}>
                {a.label}
                <svg viewBox="0 0 20 20" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            ))}
            <button type="button" className="btn-ghost small" onClick={() => setFilters({ ...EMPTY_FILTERS, topics: filters.topics })}>
              {lang === "ko" ? "모두 지우기" : "Clear all"}
            </button>
          </div>
        )}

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
            <p>{filtering ? (lang === "ko" ? "필터를 줄이거나 다른 말로 적어 보세요." : "Remove some filters or try other words.") : t.noResultsHint}</p>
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
            <button type="button" className="btn-outline" onClick={() => setLimit((n) => (n < PAGE ? PAGE : n + PAGE))}>
              {browsing && limit === HOME_PREVIEW ? (lang === "ko" ? `스킬 ${shown.length}개 모두 보기` : `See all ${shown.length} skills`) : `${t.loadMore} (${shown.length - limit})`}
            </button>
          </div>
        )}
      </section>
    </>
  );
}

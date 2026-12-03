"use client";

import { useRouter } from "next/navigation";
import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { skills, slugOf } from "@/lib/catalog";
import { clearRecent, readRecent } from "@/lib/filters";
import { dict, title, topicName, TOPICS, type Lang } from "@/lib/i18n";
import { search } from "@/lib/search";
import { Icon } from "../Icon";
import { SkillCover } from "../SkillCover";

export type Scope = "skills" | "requests";

type Option =
  | { kind: "recent"; label: string }
  | { kind: "trend"; label: string }
  | { kind: "query"; label: string }
  | { kind: "topic"; tag: string; count: number }
  | { kind: "skill"; id: string; slug: string; label: string; sub: string };

export type SearchBoxHandle = { focus: () => void };

/**
 * 비핸스처럼 검색 대상 선택 + 입력 + 펼쳐지는 제안(최근 검색, 주제, 스킬 바로가기).
 * 키보드: ↑↓로 이동, Enter로 선택, Esc로 닫기 (ARIA combobox 패턴).
 */
export const SearchBox = forwardRef<SearchBoxHandle, {
  lang: Lang;
  /** 많이 찾는 검색어 (빈 검색창을 눌렀을 때 보여줘요) */
  trends?: string[];
  value: string;
  onChange: (v: string) => void;
  onSubmit: (q: string, scope: Scope) => void;
  onPickTopic: (tag: string) => void;
}>(function SearchBox({ lang, trends = [], value, onChange, onSubmit, onPickTopic }, ref) {
  const t = dict[lang];
  const router = useRouter();
  const [scope, setScope] = useState<Scope>("skills");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }));
  useEffect(() => setRecent(readRecent()), [open]);

  // 바깥을 누르면 닫혀요
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const options = useMemo<Option[]>(() => {
    const q = value.trim();
    if (!q) {
      const rs = recent.map((label) => ({ kind: "recent" as const, label }));
      const ts = trends.filter((x) => !recent.includes(x)).slice(0, 6).map((label) => ({ kind: "trend" as const, label }));
      return [...rs, ...ts];
    }
    const { analysis, hits } = search(skills, q);
    const lower = q.toLowerCase();
    const topicSet = new Set(analysis.topics);
    for (const [k, v] of Object.entries(TOPICS)) if (v.ko.includes(q) || v.en.toLowerCase().includes(lower)) topicSet.add(k);
    const topics = [...topicSet].slice(0, 3).map((tag) => ({ kind: "topic" as const, tag, count: skills.filter((s) => s.topics.includes(tag)).length }));
    const sk = scope === "skills" ? hits.slice(0, 4).map((h) => ({ kind: "skill" as const, id: h.skill.id, slug: slugOf(h.skill), label: title(h.skill, lang), sub: `${h.skill.source}/${h.skill.skillId}` })) : [];
    return [{ kind: "query" as const, label: q }, ...topics, ...sk];
  }, [value, recent, scope, lang, trends]);

  useEffect(() => setActive(-1), [value, open]);

  const choose = (o: Option) => {
    setOpen(false);
    if (o.kind === "recent" || o.kind === "trend" || o.kind === "query") {
      onChange(o.label);
      onSubmit(o.label, scope);
    } else if (o.kind === "topic") onPickTopic(o.tag);
    else router.push(`/${lang}/skills/${o.slug}/`);
  };

  const showList = open && options.length > 0;
  const optId = (i: number) => `${listId}-opt-${i}`;
  const groupLabel: Record<Option["kind"], string> = {
    recent: lang === "ko" ? "최근 검색" : "Recent",
    trend: lang === "ko" ? "요즘 많이 찾는" : "Trending",
    query: lang === "ko" ? "검색" : "Search",
    topic: lang === "ko" ? "주제" : "Topics",
    skill: lang === "ko" ? "스킬 바로가기" : "Go to skill",
  };

  return (
    <div className="sbox" ref={boxRef}>
      <form
        className="sbox-form"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (showList && active >= 0) return choose(options[active]);
          setOpen(false);
          onSubmit(value, scope);
        }}
      >
        <label className="sr-only" htmlFor="scope">
          {lang === "ko" ? "검색 대상" : "Search in"}
        </label>
        <select id="scope" className="sbox-scope" value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
          <option value="skills">{lang === "ko" ? "스킬" : "Skills"}</option>
          <option value="requests">{lang === "ko" ? "요청 게시판" : "Requests"}</option>
        </select>
        <svg className="sbox-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          id="q"
          type="search"
          name="q"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? optId(active) : undefined}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((i) => Math.min(options.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => Math.max(-1, i - 1));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={scope === "skills" ? t.placeholder : lang === "ko" ? "요청 제목으로 찾기…" : "Search request titles…"}
          aria-label={t.placeholder}
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
        />
        {value && (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              onChange("");
              onSubmit("", scope);
              inputRef.current?.focus();
            }}
            aria-label={t.clear}
          >
            <Icon name="close" size={18} />
          </button>
        )}
        <button type="submit" className="btn sbox-go">
          {t.search}
        </button>
      </form>

      {showList && (
        <ul className="sbox-list" id={listId} role="listbox" aria-label={lang === "ko" ? "검색 제안" : "Suggestions"}>
          {options.map((o, i) => {
            const first = i === 0 || options[i - 1].kind !== o.kind;
            return (
              <li key={i} role="presentation">
                {first && o.kind !== "query" && (
                  <div className="sbox-group" aria-hidden="true">
                    {groupLabel[o.kind]}
                    {o.kind === "recent" && (
                      <button
                        type="button"
                        className="sbox-clear"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          clearRecent();
                          setRecent([]);
                        }}
                      >
                        {lang === "ko" ? "지우기" : "Clear"}
                      </button>
                    )}
                  </div>
                )}
                <div
                  id={optId(i)}
                  role="option"
                  aria-selected={active === i}
                  className={`sbox-opt sbox-${o.kind}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(o);
                  }}
                >
                  {o.kind === "recent" && (
                    <>
                      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                        <circle cx="10" cy="10" r="7" />
                        <path d="M10 6v4l3 2" />
                      </svg>
                      <span>{o.label}</span>
                    </>
                  )}
                  {o.kind === "trend" && (
                    <>
                      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 14l5-5 3 3 6-6M12 6h5v5" />
                      </svg>
                      <span>{o.label}</span>
                    </>
                  )}
                  {o.kind === "query" && (
                    <>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                      </svg>
                      <span>
                        <strong>{o.label}</strong> {scope === "skills" ? (lang === "ko" ? "스킬 검색" : "in skills") : lang === "ko" ? "요청 게시판에서 찾기" : "in requests"}
                      </span>
                    </>
                  )}
                  {o.kind === "topic" && (
                    <>
                      <span className="sbox-tag">#</span>
                      <span>{topicName(o.tag, lang)}</span>
                      <span className="sbox-count">{o.count}</span>
                    </>
                  )}
                  {o.kind === "skill" && (
                    <>
                      <span className="sbox-thumb">
                        <SkillCover skill={skills.find((s) => s.id === o.id)!} bare />
                      </span>
                      <span className="sbox-skill-text">
                        <strong>{o.label}</strong>
                        <span translate="no">{o.sub}</span>
                      </span>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
});

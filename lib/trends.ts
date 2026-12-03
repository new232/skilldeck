"use client";

import { useEffect, useState } from "react";
import { skills } from "./catalog";
import type { Lang } from "./i18n";
import { search } from "./search";
import { supabase } from "./supabase";

/** 검색어를 익명으로 남겨요 (누가 찾았는지는 저장하지 않아요). 실패해도 조용히 넘어가요. */
export function logSearch(q: string, lang: Lang) {
  const sb = supabase();
  const t = q.trim();
  if (!sb || t.length < 2 || t.length > 40) return;
  sb.rpc("log_search", { p_q: t, p_lang: lang }).then(
    () => {},
    () => {},
  );
}

export type Trend = { q: string; n: number };

/**
 * 많이 찾는 검색어. 스킬이 하나도 안 걸리는 검색어는 빼요 (엉뚱한 글자가 홈에 뜨지 않게).
 * undefined = 불러오는 중, [] = 아직 모인 게 없음
 */
export function useTrends(lang: Lang): Trend[] | undefined {
  const [list, setList] = useState<Trend[] | undefined>(undefined);
  useEffect(() => {
    const sb = supabase();
    if (!sb) {
      setList([]);
      return;
    }
    let alive = true;
    sb.rpc("top_searches", { p_lang: lang, p_days: 14, p_limit: 12 }).then(({ data, error }) => {
      if (!alive) return;
      if (error || !Array.isArray(data)) return setList([]);
      const ok = (data as Trend[]).filter((r) => {
        const { analysis, hits } = search(skills, r.q);
        return analysis.topics.length > 0 || (hits[0]?.score ?? 0) > 2;
      });
      setList(ok.slice(0, 8));
    });
    return () => {
      alive = false;
    };
  }, [lang]);
  return list;
}

/** 많이 찾는 검색어에서 뽑은 모델 이름 (예: Hermes, Qwen) */
export function trendModels(list: Trend[]): { name: string; n: number }[] {
  const m = new Map<string, number>();
  for (const r of list) for (const name of search(skills, r.q).analysis.models) m.set(name, (m.get(name) ?? 0) + Number(r.n));
  return [...m].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n).slice(0, 4);
}

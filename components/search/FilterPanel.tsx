"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { AGENT_FILTERS, EMPTY_FILTERS, type Filters } from "@/lib/filters";
import { topicName, TOPICS, type Lang } from "@/lib/i18n";
import { Icon } from "../Icon";

export type FilterPanelHandle = { open: () => void };

/** 왼쪽에서 열리는 필터 패널. 고르는 즉시 결과에 반영되고 주소에도 남아요. */
export const FilterPanel = forwardRef<FilterPanelHandle, {
  lang: Lang;
  filters: Filters;
  onChange: (f: Filters) => void;
  topicCounts: Map<string, number>;
  agentCounts: Map<string, number>;
  resultCount: number;
}>(function FilterPanel({ lang, filters, onChange, topicCounts, agentCounts, resultCount }, ref) {
  const dlg = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => ({ open: () => dlg.current?.showModal() }));
  const ko = lang === "ko";
  const toggle = (key: "topics" | "agents", v: string) => {
    const cur = filters[key];
    onChange({ ...filters, [key]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] });
  };

  return (
    <dialog
      ref={dlg}
      className="fpanel"
      aria-labelledby="fpanel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dlg.current?.close();
      }}
    >
      <div className="fpanel-body">
        <header className="fpanel-head">
          <h2 id="fpanel-title">{ko ? "필터" : "Filters"}</h2>
          <button type="button" className="btn-ghost" aria-label={ko ? "닫기" : "Close"} onClick={() => dlg.current?.close()}>
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="fpanel-scroll">
          <fieldset className="fgroup">
            <legend>{ko ? "믿을 수 있는 것만" : "Trust"}</legend>
            <label className="fcheck">
              <input type="checkbox" checked={filters.official} onChange={(e) => onChange({ ...filters, official: e.target.checked })} />
              <span>{ko ? "공식 스킬만" : "Official skills only"}</span>
              <span className="fhint">{ko ? "도구를 만든 회사의 저장소" : "From the tool's maker"}</span>
            </label>
            <label className="fcheck">
              <input type="checkbox" checked={filters.safe} onChange={(e) => onChange({ ...filters, safe: e.target.checked })} />
              <span>{ko ? "‘설치 전 확인’ 표시 없는 것만" : "Hide ‘Check first’ skills"}</span>
              <span className="fhint">{ko ? "API 키·전역 설치·스크립트 실행이 없는 스킬" : "No API keys, global installs or bundled scripts"}</span>
            </label>
            <label className="fcheck">
              <input type="checkbox" checked={filters.popular} onChange={(e) => onChange({ ...filters, popular: e.target.checked })} />
              <span>{ko ? "설치 1만 회 이상" : "10K+ installs"}</span>
            </label>
          </fieldset>

          <fieldset className="fgroup">
            <legend>{ko ? "설명에 적힌 지원 에이전트" : "Agents named in the description"}</legend>
            <div className="fchips">
              {AGENT_FILTERS.map((a) => (
                <button key={a} type="button" className="pill" aria-pressed={filters.agents.includes(a)} onClick={() => toggle("agents", a)} translate="no">
                  {a} <span className="count">{agentCounts.get(a) ?? 0}</span>
                </button>
              ))}
            </div>
            <p className="fnote">{ko ? "대부분의 스킬은 공통 형식이라 여기 없는 에이전트에서도 돌아가요." : "Most skills use a shared format and work in other agents too."}</p>
          </fieldset>

          <fieldset className="fgroup">
            <legend>{ko ? "주제 (여러 개 고를 수 있어요)" : "Topics (pick several)"}</legend>
            <div className="fchips">
              {Object.keys(TOPICS).map((tag) => {
                const n = topicCounts.get(tag) ?? 0;
                return (
                  <button key={tag} type="button" className="pill" aria-pressed={filters.topics.includes(tag)} disabled={n === 0 && !filters.topics.includes(tag)} onClick={() => toggle("topics", tag)}>
                    {topicName(tag, lang)} <span className="count">{n}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <footer className="fpanel-foot">
          <button type="button" className="btn-ghost" onClick={() => onChange({ ...EMPTY_FILTERS })}>
            {ko ? "모두 지우기" : "Clear all"}
          </button>
          <button type="button" className="btn" onClick={() => dlg.current?.close()}>
            {ko ? `결과 ${resultCount}개 보기` : `Show ${resultCount} results`}
          </button>
        </footer>
      </div>
    </dialog>
  );
});

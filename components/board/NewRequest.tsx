"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AuthButton } from "@/components/AuthButton";
import { skills, slugOf } from "@/lib/catalog";
import { AGENTS, bt } from "@/lib/board";
import { title as skillTitle, topicName, TOPICS, type Lang } from "@/lib/i18n";
import { search } from "@/lib/search";
import { friendlyError, supabase, useMe } from "@/lib/supabase";

export function NewRequest({ lang }: { lang: Lang }) {
  const t = bt[lang];
  const sb = supabase();
  const me = useMe();
  const router = useRouter();
  const params = useSearchParams();
  const [title, setTitle] = useState(params.get("q") ?? "");
  const [body, setBody] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [agents, setAgents] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // 쓰는 동안 비슷한 기존 스킬을 먼저 보여줘서 중복 요청을 줄여요
  const similar = useMemo(() => (title.trim().length >= 2 ? search(skills, `${title} ${body}`).hits.slice(0, 4) : []), [title, body]);
  // 제목에서 주제를 짐작해 추천
  const guessed = useMemo(() => (title.trim().length >= 2 ? search(skills, title).analysis.topics : []), [title]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string, max: number) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? list : [...list, v]);

  if (!sb) return <p className="board-note">{t.notReady}</p>;

  return (
    <div className="new-req">
      <form
        className="panel req-form"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          setBusy(true);
          const { data, error } = await sb
            .from("requests")
            .insert({ title: title.trim(), body: body.trim(), topics, agents, lang })
            .select("id")
            .single();
          setBusy(false);
          if (error) setError(friendlyError(error, lang));
          else router.push(`/${lang}/requests/view/?id=${data.id}`);
        }}
      >
        <label className="field">
          <span>{t.titleLabel}</span>
          <input id="req-title" name="title" autoComplete="off" required minLength={5} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.titlePh} />
        </label>
        <label className="field">
          <span>{t.bodyLabel}</span>
          <textarea id="req-body" name="body" autoComplete="off" rows={5} maxLength={4000} value={body} onChange={(e) => setBody(e.target.value)} placeholder={t.bodyPh} />
        </label>
        <fieldset className="field">
          <legend>{t.topicsLabel}</legend>
          <div className="chip-pick">
            {Object.keys(TOPICS).map((tag) => (
              <button
                key={tag}
                type="button"
                className={`pill${guessed.includes(tag) && !topics.includes(tag) ? " suggested" : ""}`}
                aria-pressed={topics.includes(tag)}
                onClick={() => toggle(topics, setTopics, tag, 3)}
              >
                {topicName(tag, lang)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>{t.agentsLabel}</legend>
          <div className="chip-pick">
            {AGENTS.map((a) => (
              <button key={a} type="button" className="pill" aria-pressed={agents.includes(a)} onClick={() => toggle(agents, setAgents, a, 5)}>
                {a === "기타" && lang === "en" ? "Other" : a}
              </button>
            ))}
          </div>
        </fieldset>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          {me ? (
            <button type="submit" className="btn" disabled={busy}>
              {busy ? t.posting : t.post}
            </button>
          ) : me === null ? (
            <>
              <span className="muted">{t.signInToPost}</span>
              <AuthButton lang={lang} />
            </>
          ) : null}
        </div>
      </form>

      <aside className="similar">
        <h2>{t.similar}</h2>
        <p className="muted small">{t.similarLede}</p>
        {similar.length === 0 ? (
          <p className="muted small">{lang === "ko" ? "제목을 적으면 비슷한 스킬을 찾아 드려요." : "Type a title and we'll look for similar skills."}</p>
        ) : (
          <ul>
            {similar.map(({ skill }) => (
              <li key={skill.id}>
                <Link href={`/${lang}/skills/${slugOf(skill)}/`} target="_blank">
                  <strong>{skillTitle(skill, lang)}</strong>
                  <span className="muted small">
                    {skill.source}/{skill.skillId}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}

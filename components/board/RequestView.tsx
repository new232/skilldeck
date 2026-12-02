"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthButton } from "@/components/AuthButton";
import { SkillCover } from "@/components/SkillCover";
import { skills, slugOf, type Skill } from "@/lib/catalog";
import { bt, type AnswerRow, type RequestRow } from "@/lib/board";
import { title as skillTitle, topicName, type Lang } from "@/lib/i18n";
import { search } from "@/lib/search";
import { friendlyError, supabase, timeAgo, useMe } from "@/lib/supabase";

type Kind = "existing" | "build" | "comment";

export function RequestView({ lang }: { lang: Lang }) {
  const t = bt[lang];
  const sb = supabase();
  const me = useMe();
  const router = useRouter();
  const id = Number(useSearchParams().get("id"));
  const [req, setReq] = useState<RequestRow | null | undefined>(undefined);
  const [answers, setAnswers] = useState<AnswerRow[]>([]);
  const [mine, setMine] = useState(false); // 나도 필요해요 눌렀는지
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!sb || !Number.isFinite(id)) return setReq(null);
    const [r, a] = await Promise.all([
      sb.from("request_feed").select("*").eq("id", id).maybeSingle(),
      sb.from("answers").select("*, profiles(username, avatar_url)").eq("request_id", id).order("created_at"),
    ]);
    setReq((r.data as RequestRow) ?? null);
    setAnswers((a.data as AnswerRow[]) ?? []);
  }, [sb, id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!sb || !me) return setMine(false);
    sb.from("metoos").select("request_id").eq("request_id", id).eq("user_id", me.id).maybeSingle().then(({ data }) => setMine(Boolean(data)));
  }, [sb, me, id]);

  if (!sb) return <p className="board-note">{t.notReady}</p>;
  if (req === undefined) return <p className="board-note">{t.loading}</p>;
  if (req === null)
    return (
      <div className="empty">
        <strong>{t.notFound}</strong>
        <p style={{ marginTop: 12 }}>
          <Link href={`/${lang}/requests/`} className="text-link">
            {t.backToBoard}
          </Link>
        </p>
      </div>
    );

  const isAuthor = me?.id === req.author_id;

  const run = async (p: PromiseLike<{ error: { message?: string } | null }>) => {
    setError("");
    const { error } = await p;
    if (error) setError(friendlyError(error, lang));
    else await load();
    return !error;
  };

  return (
    <article className="req-view">
      <Link href={`/${lang}/requests/`} className="crumb">
        {t.backToBoard}
      </Link>

      <header className="req-head">
        <div className="req-meta">
          <span className={`status status-${req.status}`}>{req.status === "open" ? t.open : t.solved}</span>
          {req.topics.map((tag) => (
            <span key={tag} className="badge">
              {topicName(tag, lang)}
            </span>
          ))}
        </div>
        <h1>{req.title}</h1>
        <div className="req-byline">
          {req.author_avatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={req.author_avatar} alt="" width={24} height={24} />
          )}
          <strong>{req.author_name}</strong>
          <span className="muted">{timeAgo(req.created_at, lang)}</span>
        </div>
        {req.body && <p className="req-body">{req.body}</p>}
        {req.agents.length > 0 && (
          <p className="req-agents">
            <span className="muted">{lang === "ko" ? "쓰는 에이전트" : "Uses"}</span>
            {req.agents.map((a) => (
              <span key={a} className="agent-tag" translate="no">
                {a === "기타" && lang === "en" ? "Other" : a}
              </span>
            ))}
          </p>
        )}

        <div className="req-actions">
          {me ? (
            <button
              type="button"
              className={`btn-outline metoo${mine ? " on" : ""}`}
              aria-pressed={mine}
              onClick={() =>
                run(mine ? sb.from("metoos").delete().eq("request_id", req.id).eq("user_id", me.id) : sb.from("metoos").insert({ request_id: req.id }))
              }
            >
              {t.metoo} <span className="count">{req.metoo_count}</span>
            </button>
          ) : req.metoo_count > 0 ? (
            <span className="muted">{t.metooCount(req.metoo_count)}</span>
          ) : null}
          {isAuthor && req.status === "solved" && (
            <button type="button" className="btn-ghost" onClick={() => run(sb.from("requests").update({ status: "open", accepted_answer_id: null }).eq("id", req.id))}>
              {t.reopen}
            </button>
          )}
          {isAuthor && (
            <button
              type="button"
              className="btn-ghost danger"
              onClick={async () => {
                if (!window.confirm(t.confirmDelete)) return;
                if (await run(sb.from("requests").delete().eq("id", req.id))) router.push(`/${lang}/requests/`);
              }}
            >
              {t.delete}
            </button>
          )}
          {me && !isAuthor && <ReportButton lang={lang} type="request" targetId={req.id} />}
        </div>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <section className="answers">
        <h2>{t.answers(answers.length)}</h2>
        {answers.length === 0 && <p className="muted">{t.noAnswers}</p>}
        <ul>
          {answers.map((a) => {
            const skill = a.skill_id ? skills.find((s) => s.id === a.skill_id) : undefined;
            const accepted = req.accepted_answer_id === a.id;
            return (
              <li key={a.id} className={`answer${accepted ? " accepted" : ""}`}>
                <div className="answer-head">
                  {a.profiles?.avatar_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.profiles.avatar_url} alt="" width={22} height={22} />
                  )}
                  <strong>{a.profiles?.username ?? "user"}</strong>
                  {a.kind === "existing" && <span className="badge">{t.existingBadge}</span>}
                  {a.kind === "build" && <span className="badge build">{t.buildBadge}</span>}
                  {accepted && <span className="badge official">{t.accepted}</span>}
                  <span className="muted small">{timeAgo(a.created_at, lang)}</span>
                </div>
                {skill && <SkillLink skill={skill} lang={lang} />}
                {a.kind === "existing" && !skill && a.skill_id && <code className="small" translate="no">{a.skill_id}</code>}
                {a.repo_url && (
                  <a href={a.repo_url} target="_blank" rel="noopener noreferrer nofollow ugc" className="text-link small">
                    {a.repo_url.replace("https://github.com/", "github.com/")}
                  </a>
                )}
                {a.body && <p className="answer-body">{a.body}</p>}
                <div className="answer-actions">
                  {isAuthor && !accepted && a.kind !== "comment" && (
                    <button type="button" className="btn-outline btn-sm" onClick={() => run(sb.from("requests").update({ status: "solved", accepted_answer_id: a.id }).eq("id", req.id))}>
                      {t.accept}
                    </button>
                  )}
                  {me?.id === a.author_id && (
                    <button
                      type="button"
                      className="btn-ghost small danger"
                      onClick={() => {
                        if (window.confirm(t.confirmDelete)) run(sb.from("answers").delete().eq("id", a.id));
                      }}
                    >
                      {t.delete}
                    </button>
                  )}
                  {me && me.id !== a.author_id && <ReportButton lang={lang} type="answer" targetId={a.id} />}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel answer-form">
        <h2>{t.answerTitle}</h2>
        {me ? (
          <AnswerForm lang={lang} requestId={req.id} requestText={`${req.title} ${req.body}`} onDone={load} />
        ) : me === null ? (
          <div className="form-actions">
            <span className="muted">{t.signInToAnswer}</span>
            <AuthButton lang={lang} />
          </div>
        ) : null}
      </section>
    </article>
  );
}

function SkillLink({ skill, lang }: { skill: Skill; lang: Lang }) {
  return (
    <Link href={`/${lang}/skills/${slugOf(skill)}/`} className="skill-link">
      <span className="skill-link-art">
        <SkillCover skill={skill} />
      </span>
      <span>
        <strong>{skillTitle(skill, lang)}</strong>
        <span className="muted small">
          {skill.source}/{skill.skillId}
        </span>
      </span>
    </Link>
  );
}

function AnswerForm({ lang, requestId, requestText, onDone }: { lang: Lang; requestId: number; requestText: string; onDone: () => Promise<void> }) {
  const t = bt[lang];
  const sb = supabase()!;
  const [kind, setKind] = useState<Kind>("existing");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Skill | null>(null);
  const [repo, setRepo] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  // 검색어가 없으면 요청 내용으로 후보를 먼저 보여줘요
  const candidates = useMemo(() => search(skills, q.trim() || requestText).hits.slice(0, 6), [q, requestText]);

  const canSend = kind === "existing" ? Boolean(picked) : kind === "comment" ? body.trim().length >= 2 : true;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        if (!canSend) {
          setError(
            kind === "existing"
              ? lang === "ko" ? "알려줄 스킬을 목록에서 골라 주세요." : "Pick a skill from the list."
              : lang === "ko" ? "댓글 내용을 2자 이상 적어 주세요." : "Write at least 2 characters."
          );
          document.getElementById(kind === "existing" ? "skill-q" : "answer-body")?.focus();
          return;
        }
        if (repo && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(repo.trim())) {
          setError(lang === "ko" ? "GitHub 저장소 주소는 https://github.com/아이디/저장소 형식이어야 해요." : "Use a GitHub address like https://github.com/you/repo.");
          return;
        }
        setBusy(true);
        const { error } = await sb.from("answers").insert({
          request_id: requestId,
          kind,
          skill_id: kind === "existing" ? picked?.id : null,
          repo_url: kind === "build" && repo.trim() ? repo.trim() : null,
          body: body.trim(),
        });
        setBusy(false);
        if (error) return setError(friendlyError(error, lang));
        setPicked(null);
        setQ("");
        setRepo("");
        setBody("");
        await onDone();
        setSent(true);
        setTimeout(() => setSent(false), 4000);
      }}
    >
      <div className="seg" role="tablist">
        {(["existing", "build", "comment"] as Kind[]).map((k) => (
          <button key={k} type="button" role="tab" className="pill" aria-pressed={kind === k} aria-selected={kind === k} onClick={() => setKind(k)}>
            {k === "existing" ? t.kindExisting : k === "build" ? t.kindBuild : t.kindComment}
          </button>
        ))}
      </div>

      {kind === "existing" && (
        <div className="field">
          {picked ? (
            <div className="picked">
              <span className="muted small">{t.picked}</span>
              <SkillLink skill={picked} lang={lang} />
              <button type="button" className="btn-ghost small" onClick={() => setPicked(null)}>
                {t.cancel}
              </button>
            </div>
          ) : (
            <>
              <label className="sr-only" htmlFor="skill-q">
                {t.pickSkill}
              </label>
              <input id="skill-q" name="skill-search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.pickSkillPh} />
              <ul className="pick-list">
                {candidates.map(({ skill }) => (
                  <li key={skill.id}>
                    <button type="button" onClick={() => setPicked(skill)}>
                      <strong>{skillTitle(skill, lang)}</strong>
                      <span className="muted small">
                        {skill.source}/{skill.skillId}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {kind === "build" && (
        <label className="field">
          <span>{t.repoLabel}</span>
          <input id="repo-url" name="repo-url" type="url" autoComplete="off" spellCheck={false} value={repo} onChange={(e) => setRepo(e.target.value)} placeholder={t.repoPh} />
        </label>
      )}

      <label className="field">
        <span className="sr-only">{kind === "comment" ? t.kindComment : t.notePh}</span>
        <textarea id="answer-body" name="answer" autoComplete="off" rows={3} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder={kind === "comment" ? t.commentPh : t.notePh} />
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="btn" disabled={busy}>
          {t.send}
        </button>
        <span className="form-ok" role="status">
          {sent ? (lang === "ko" ? "답변을 올렸어요" : "Answer posted") : ""}
        </span>
      </div>
    </form>
  );
}

function ReportButton({ lang, type, targetId }: { lang: Lang; type: "request" | "answer"; targetId: number }) {
  const t = bt[lang];
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  if (done) return <span className="muted small">{t.reported}</span>;
  if (!open)
    return (
      <button type="button" className="btn-ghost small" onClick={() => setOpen(true)}>
        {t.report}
      </button>
    );
  return (
    <form
      className="report-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const { error } = await supabase()!.from("reports").insert({ target_type: type, target_id: targetId, reason: reason.trim() });
        if (error) setError(friendlyError(error, lang));
        else setDone(true);
      }}
    >
      <input name="reason" autoComplete="off" required minLength={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t.reportPh} aria-label={t.report} />
      <button type="submit" className="btn-outline btn-sm">
        {t.reportSend}
      </button>
      <button type="button" className="btn-ghost small" onClick={() => setOpen(false)}>
        {t.cancel}
      </button>
      {error && <span className="form-error small">{error}</span>}
    </form>
  );
}

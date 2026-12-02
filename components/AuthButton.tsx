"use client";

import { Icon } from "./Icon";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { devEmailLogin, signInWith, signInWithEmail, signOut, supabase, useMe, type Provider } from "@/lib/supabase";

const copy = {
  ko: {
    signIn: "로그인",
    signOut: "로그아웃",
    title: "로그인",
    lede: "요청을 올리거나 답하려면 로그인해 주세요. 스킬 검색은 로그인 없이 쓸 수 있어요.",
    google: "Google로 계속하기",
    github: "GitHub로 계속하기",
    hint: "요청만 올린다면 Google로 충분해요. 스킬을 만들어 공유한다면 GitHub를 추천해요.",
    agree: (terms: React.ReactNode, privacy: React.ReactNode) => (
      <>
        계속하면 {terms}과 {privacy}에 동의하는 것으로 봐요.
      </>
    ),
    terms: "이용약관",
    privacy: "개인정보처리방침",
    close: "닫기",
    failed: "로그인 화면을 열지 못했어요. 잠시 뒤 다시 시도해 주세요.",
    devTitle: "로컬 테스트용 이메일 로그인",
    devSent: "메일함에서 로그인 링크를 눌러 주세요.",
    devSend: "링크 받기",
  },
  en: {
    signIn: "Sign in",
    signOut: "Sign out",
    title: "Sign in",
    lede: "Sign in to post or answer requests. You can search skills without an account.",
    google: "Continue with Google",
    github: "Continue with GitHub",
    hint: "Google is enough if you only post requests. If you build and share skills, GitHub is the better fit.",
    agree: (terms: React.ReactNode, privacy: React.ReactNode) => (
      <>
        By continuing you agree to the {terms} and {privacy}.
      </>
    ),
    terms: "Terms",
    privacy: "Privacy policy",
    close: "Close",
    failed: "Couldn't open the sign-in page. Please try again in a moment.",
    devTitle: "Email sign-in for local testing",
    devSent: "Check your inbox for the sign-in link.",
    devSend: "Send link",
  },
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"
      />
    </svg>
  );
}

export function AuthButton({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const me = useMe();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState<Provider | null>(null);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  if (!supabase() || me === undefined) return null;

  if (me) {
    return (
      <span className="me">
        {me.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={me.avatar} alt="" width={26} height={26} referrerPolicy="no-referrer" />
        ) : (
          <span className="me-initial" aria-hidden="true">
            {me.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="me-name">{me.name}</span>
        <button type="button" className="btn-ghost small" onClick={() => signOut()}>
          {c.signOut}
        </button>
      </span>
    );
  }

  const go = async (p: Provider) => {
    setError("");
    setBusy(p);
    const { error } = await signInWith(p);
    if (error) {
      setBusy(null);
      setError(c.failed);
    }
    // 성공하면 Google/GitHub 화면으로 이동해요
  };

  return (
    <>
      <button
        type="button"
        className="btn-outline btn-sm"
        onClick={() => {
          setError("");
          dialog.current?.showModal();
        }}
      >
        {c.signIn}
      </button>
      <dialog
        ref={dialog}
        className="signin"
        aria-labelledby="signin-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close(); // 바깥을 누르면 닫혀요
        }}
      >
        <div className="signin-body">
          <button type="button" className="signin-close btn-ghost" aria-label={c.close} onClick={() => dialog.current?.close()}>
            <Icon name="close" size={18} />
          </button>
          <h2 id="signin-title">{c.title}</h2>
          <p className="muted">{c.lede}</p>
          <div className="signin-options">
            <button type="button" className="provider" onClick={() => go("google")} disabled={busy !== null}>
              <GoogleIcon />
              <span>{c.google}</span>
            </button>
            <button type="button" className="provider" onClick={() => go("github")} disabled={busy !== null}>
              <GitHubIcon />
              <span>{c.github}</span>
            </button>
          </div>
          <p className="signin-hint">{c.hint}</p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {devEmailLogin && (
            <div className="signin-dev">
              <span className="small muted">{c.devTitle}</span>
              {sent ? (
                <span className="small">{c.devSent}</span>
              ) : (
                <form
                  className="dev-login"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const { error } = await signInWithEmail(email);
                    if (!error) setSent(true);
                  }}
                >
                  <input type="email" name="email" autoComplete="email" spellCheck={false} required placeholder="test@example.com…" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
                  <button type="submit" className="btn-outline btn-sm">
                    {c.devSend}
                  </button>
                </form>
              )}
            </div>
          )}
          <p className="signin-legal">
            {c.agree(
              <Link href={`/${lang}/terms/`} onClick={() => dialog.current?.close()}>
                {c.terms}
              </Link>,
              <Link href={`/${lang}/privacy/`} onClick={() => dialog.current?.close()}>
                {c.privacy}
              </Link>,
            )}
          </p>
        </div>
      </dialog>
    </>
  );
}

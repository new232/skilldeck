"use client";

import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

/**
 * 게시판은 Supabase(데이터베이스 + GitHub 로그인)를 써요.
 * 환경변수가 없으면 null이고, 게시판 화면은 "준비 중"으로 보여요.
 *   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   NEXT_PUBLIC_DEV_EMAIL_LOGIN=1  (로컬 테스트 전용: GitHub 대신 이메일 링크 로그인)
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const devEmailLogin = process.env.NEXT_PUBLIC_DEV_EMAIL_LOGIN === "1";

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient | null {
  if (!url || !key) return null;
  if (!client) client = createClient(url, key, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } });
  return client;
}

export type Me = { id: string; name: string; avatar: string | null } | null;

function meFrom(session: Session | null): Me {
  const u = session?.user;
  if (!u) return null;
  const m = u.user_metadata ?? {};
  return {
    id: u.id,
    name: m.user_name || m.preferred_username || m.full_name || m.name || (u.email ?? "user").split("@")[0],
    avatar: m.avatar_url || m.picture || null,
  };
}

/** 로그인 상태. undefined = 아직 확인 중 */
export function useMe(): Me | undefined {
  const [me, setMe] = useState<Me | undefined>(undefined);
  useEffect(() => {
    const sb = supabase();
    if (!sb) {
      setMe(null);
      return;
    }
    sb.auth.getSession().then(({ data }) => setMe(meFrom(data.session)));
    const { data } = sb.auth.onAuthStateChange((_e, session) => setMe(meFrom(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  return me;
}

export type Provider = "google" | "github";

/** Google 또는 GitHub 공식 로그인 화면으로 보냈다가, 보던 페이지로 돌아와요 */
export async function signInWith(provider: Provider) {
  const sb = supabase();
  if (!sb) return { error: new Error("not_configured") };
  return sb.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.href } });
}

export async function signInWithEmail(email: string) {
  const sb = supabase();
  if (!sb) return { error: new Error("not_configured") };
  return sb.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } });
}

export async function signOut() {
  await supabase()?.auth.signOut();
}

/** DB 오류 → 사용자에게 보여줄 말 */
export function friendlyError(e: { message?: string; hint?: string } | null | undefined, lang: "ko" | "en"): string {
  const msg = e?.message ?? "";
  if (msg.includes("daily_limit")) return lang === "ko" ? "오늘 쓸 수 있는 개수를 다 썼어요. 내일 다시 시도해 주세요." : "You've hit today's limit. Please try again tomorrow.";
  if (msg.includes("duplicate key")) return lang === "ko" ? "이미 처리된 요청이에요." : "That's already been done.";
  if (msg.includes("check constraint")) return lang === "ko" ? "입력한 내용을 다시 확인해 주세요. 제목은 5~120자예요." : "Please check what you entered. Titles are 5 to 120 characters.";
  if (msg.includes("JWT") || msg.includes("row-level security")) return lang === "ko" ? "로그인이 필요하거나 권한이 없어요." : "You need to sign in, or you don't have permission.";
  return lang === "ko" ? "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." : "Couldn't save. Please try again in a moment.";
}

export function timeAgo(iso: string, lang: "ko" | "en"): string {
  const s = Math.max(1, Math.floor((Date.now() - Date.parse(iso)) / 1000));
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  if (s < 60) return rtf.format(-s, "second");
  if (s < 3600) return rtf.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), "hour");
  if (s < 86400 * 30) return rtf.format(-Math.floor(s / 86400), "day");
  return new Date(iso).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US");
}

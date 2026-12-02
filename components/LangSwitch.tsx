"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";

export function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}/`;
  const to = (l: Lang) => path.replace(/^\/(ko|en)(?=\/|$)/, `/${l}`);
  const remember = (l: Lang) => {
    try {
      localStorage.setItem("lang", l);
    } catch {}
  };
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      <Link href={to("ko")} aria-current={lang === "ko"} onClick={() => remember("ko")} lang="ko">
        <span className="lang-long">한국어</span>
        <span className="lang-short">KO</span>
      </Link>
      <Link href={to("en")} aria-current={lang === "en"} onClick={() => remember("en")} lang="en">
        EN
      </Link>
    </div>
  );
}

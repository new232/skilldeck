"use client";

import { useState } from "react";

export function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="copy"
      data-done={copied}
      onClick={(e) => {
        const btn = e.currentTarget;
        navigator.clipboard
          .writeText(text)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          })
          .catch(() => {
            // 클립보드를 못 쓰면 명령을 선택해 둬서 직접 복사할 수 있게 해요.
            const code = btn.parentElement?.querySelector("code");
            if (!code) return;
            const range = document.createRange();
            range.selectNodeContents(code);
            const sel = window.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(range);
          });
      }}
    >
      {copied ? done : label}
    </button>
  );
}

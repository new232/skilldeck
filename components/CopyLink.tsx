"use client";

import { useState } from "react";

/** 지금 보고 있는 페이지 주소를 복사해요 (휴대폰에서 보다가 컴퓨터로 옮길 때) */
export function CopyLink({ label, done }: { label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn-outline btn-sm"
      onClick={() => {
        navigator.clipboard
          .writeText(window.location.href)
          .then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          })
          .catch(() => {});
      }}
    >
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}

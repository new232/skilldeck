// 글자(✕, ↗) 대신 쓰는 그린 아이콘. 모두 같은 선 두께(1.75)로 맞춰요.
const PATHS = {
  close: "M5 5l10 10M15 5L5 15",
  external: "M8 5H5v10h10v-3M11 4h5v5M16 4l-7 7",
  check: "M4.5 10.5l3.5 3.5 7.5-8",
} as const;

export function Icon({ name, size = 16, label }: { name: keyof typeof PATHS; size?: number; label?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

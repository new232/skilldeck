/**
 * 스킬덱 로고: 부채꼴로 펼친 카드 세 장. 맨 앞 카드만 브랜드 색으로 채워요.
 * 카드 컬렉션이라는 사이트 콘셉트를 그대로 담은 모양이에요.
 */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" className="logo-svg">
      <rect x="6" y="5" width="15" height="21" rx="3.5" transform="rotate(-14 13.5 15.5)" fill="var(--card)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="9" y="5" width="15" height="21" rx="3.5" transform="rotate(-2 16.5 15.5)" fill="var(--card)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="12" y="6" width="15" height="21" rx="3.5" transform="rotate(10 19.5 16.5)" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2" />
      <path d="M17.6 13.2l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="var(--accent-ink)" transform="rotate(10 19.5 16.5)" />
    </svg>
  );
}

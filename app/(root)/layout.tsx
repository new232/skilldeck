export const metadata = { title: "스킬 찾기 · Skill Finder" };

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f3f5f8", color: "#11151b" }}>{children}</body>
    </html>
  );
}

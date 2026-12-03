import type { NextConfig } from "next";

// 정적 사이트로 내보내요. Vercel, Netlify, GitHub Pages 어디든 올릴 수 있어요.
const nextConfig: NextConfig = {
  output: "export",
  // 개발 서버(.next)와 겹치지 않게 빌드는 따로 둘 수 있어요: NEXT_DIST_DIR=.next-build npm run build
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // GitHub Pages처럼 하위 경로에 올릴 때: NEXT_PUBLIC_BASE_PATH=/skilldeck
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  // 두 개의 루트 레이아웃(언어별 페이지, 언어 이동 페이지)을 쓰기 때문에 404는 사이트 전체용 파일로 만들어요
  experimental: { globalNotFound: true },
};

export default nextConfig;

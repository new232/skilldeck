import type { NextConfig } from "next";

// 정적 사이트로 내보내요. Vercel, Netlify, GitHub Pages 어디든 올릴 수 있어요.
const nextConfig: NextConfig = {
  output: "export",
  // 개발 서버(.next)와 겹치지 않게 빌드는 따로 둘 수 있어요: NEXT_DIST_DIR=.next-build npm run build
  distDir: process.env.NEXT_DIST_DIR || ".next",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

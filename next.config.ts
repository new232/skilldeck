import type { NextConfig } from "next";

// 정적 사이트로 내보내요. Vercel, Netlify, GitHub Pages 어디든 올릴 수 있어요.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

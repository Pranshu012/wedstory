import type { NextConfig } from "next";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const config: NextConfig = {
  basePath,
  ...(basePath ? { output: "export", trailingSlash: true } : {}),
  devIndicators: false,
  poweredByHeader: false,
  images: { qualities: [75, 90], unoptimized: Boolean(basePath) },
};
export default config;

import type { NextConfig } from "next";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
// A custom Pages domain can have an empty base path.
const staticSite = Boolean(basePath) || process.env.VOWRA_STATIC_EXPORT === "1";
const config: NextConfig = {
  basePath,
  ...(staticSite
    ? { output: "export", trailingSlash: true }
    : {
        async rewrites() {
          return [{ source: "/i/:guest", destination: "/invite?id=:guest" }];
        },
      }),
  devIndicators: false,
  poweredByHeader: false,
  images: { qualities: [75, 90], unoptimized: staticSite },
};
export default config;

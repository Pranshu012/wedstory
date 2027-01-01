import { publicPath } from "@/lib/assets";
import { brand } from "@/lib/brand";
export const dynamic = "force-static";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/admin",
        "/create/",
        "/partners",
        "/finish",
        "/compare",
        "/i/",
        "/invite$",
        "/responses",
        "/start",
      ].map(publicPath),
    },
    sitemap: brand.url + publicPath("/sitemap.xml"),
  };
}

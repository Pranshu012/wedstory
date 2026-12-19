import { publicPath } from "@/lib/assets";
import { pages } from "@/lib/seo";
import { brand } from "@/lib/brand";
import { catalogue } from "@/lib/catalogue";
export const dynamic = "force-static";
export default function sitemap() {
  return [...pages, ...catalogue.map((d) => "/templates/" + d.slug)].map(
    (path) => ({ url: new URL(publicPath(path), brand.url).href }),
  );
}

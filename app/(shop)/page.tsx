import { Hero } from "@/components/hero";
import { ShowcaseReel } from "@/components/showcase-reel";
import { Steps, Finale } from "@/components/sections";
import { brand } from "@/lib/brand";
import { Tour } from "@/components/tour";

import { cinematic } from "@/lib/catalogue";
import { seo, jsonLd } from "@/lib/seo";
export const metadata = seo(
  "Digital Wedding Invitations & Wedding Websites",
  brand.description,
  "/",
);
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: brand.name,
            url: brand.url,
          }),
        }}
      />
      <Hero />
      <ShowcaseReel items={cinematic} />
      <Tour />
      <Steps />
      <Finale />
    </>
  );
}

import { TryNames, Questions } from "@/components/market";
import Link from "next/link";
import { Hero } from "@/components/hero";
import { ShowcaseReel } from "@/components/showcase-reel";
import { Steps, Finale } from "@/components/sections";
import { brand } from "@/lib/brand";
import { Tour } from "@/components/tour";

import { Collections } from "@/components/collections";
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
      <TryNames />
      <Collections />
      <ShowcaseReel />
      <Tour />
      <Steps />
      <section className="wrap bfHelp">
        <div>
          <div className="eyebrow">Before you choose</div>
          <h2>
            From preview <i>to publication</i>
          </h2>
          <Link className="link" href="/pricing">
            Compare collections & prices →
          </Link>
        </div>
        <Questions />
      </section>
      <Finale />
    </>
  );
}

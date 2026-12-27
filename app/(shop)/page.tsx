import { Hero } from "@/components/hero";
import { Cards } from "@/components/cards";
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
      <section
        className="wrap section cinemaEdit"
        id="cinematic"
        aria-labelledby="cinemaTitle"
      >
        <div className="cinemaHead">
          <h2 id="cinemaTitle">
            Explore the <i>designs</i>
          </h2>
        </div>
        <p>Open a sample to see how it feels for your guests.</p>
        <Cards items={cinematic} />
      </section>
      <Tour />
      <Steps />
      <Finale />
    </>
  );
}

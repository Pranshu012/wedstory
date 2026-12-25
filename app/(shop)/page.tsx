import { Hero } from "@/components/hero";
import { Collections, Heading, Cards } from "@/components/cards";
import { Steps, Prices, Finale } from "@/components/sections";
import { brand } from "@/lib/brand";
import { Tour } from "@/components/tour";
import Link from "next/link";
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
        <div className="eyebrow">The cinematic collection</div>
        <div className="cinemaHead">
          <h2 id="cinemaTitle">
            Choose your <i>invitation</i>
          </h2>
          <Link className="link" href="/templates">
            View all invitations →
          </Link>
        </div>
        <p>
          Open a live preview to explore as a guest. Choose Personalise to start
          with your own wedding details.
        </p>
        <Cards items={cinematic} />
      </section>
      <section className="wrap section featuredCollections">
        <Heading
          title="Explore by collection"
          link="/collections"
          action="View all collections"
        />
        <Collections home />
      </section>
      <Tour />
      <Steps />
      <section className="wrap section">
        <Heading
          title="One-time pricing"
          link="/pricing"
          action="Compare packages"
        />
        <Prices compact />
      </section>
      <Finale />
    </>
  );
}

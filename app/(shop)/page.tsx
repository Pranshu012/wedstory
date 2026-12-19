import { Hero } from "@/components/hero";
import { Collections, Heading, Cards } from "@/components/cards";
import { Steps, Benefits, Prices, Finale } from "@/components/sections";
import { brand } from "@/lib/brand";
import { catalogue } from "@/lib/catalogue";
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
      <section className="wrap section featuredCollections">
        <Heading
          title="Explore by collection"
          link="/collections"
          action="View all collections"
        />
        <Collections home />
      </section>
      <Steps />
      <section className="wrap section">
        <Heading
          title="Featured invitations"
          link="/templates"
          action="View all invitations"
        />
        <Cards items={catalogue.filter((d) => d.featured).slice(0, 3)} />
      </section>
      <Benefits />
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

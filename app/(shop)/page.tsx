import { Hero } from "@/components/hero";
import { Cards } from "@/components/cards";
import { Steps, Finale } from "@/components/sections";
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
          Find a setting that feels like you. Preview it as a guest, then add
          your own wedding details.
        </p>
        <Cards items={cinematic} />
      </section>
      <Tour />
      <Steps />
      <Finale />
    </>
  );
}

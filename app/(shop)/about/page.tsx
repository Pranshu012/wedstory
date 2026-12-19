import { brand } from "@/lib/brand";
import { Intro, Finale } from "@/components/sections";
import Image from "@/components/site-image";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "About us",
  "A digital stationery studio inspired by Indian wedding traditions, handwritten invitations and family stories.",
  "/about",
);
export default function Page() {
  return (
    <>
      <Intro title={"About " + brand.name} />
      <section className="wrap split benefits section noTop">
        <div className="stepImage">
          <Image
            src="/art/editorial.webp"
            fill
            alt="A bride and groom laughing together on a palace terrace"
            sizes="(max-width:740px) 90vw, 48vw"
          />
        </div>
        <div>
          <h2>
            It starts with <i>an invitation.</i>
          </h2>
          <p>
            Think of the first wedding card you kept. Maybe it was the gold at
            the edges or the way your family’s names looked in ink.
          </p>
          <p>
            At {brand.name}, we want a wedding invitation opened on a phone to
            feel just as personal. Our first collection pairs Indian miniature
            painting, garden florals and photographic portraiture with the
            practical details guests look for on the day.
          </p>
          <p>
            This is our preview studio. Explore the designs and keep your own
            drafts on this device.
          </p>
        </div>
      </section>
      <Finale />
    </>
  );
}

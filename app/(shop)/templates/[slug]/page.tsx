import { Price } from "@/components/market";
import { publicPath } from "@/lib/assets";
import {
  paths,
  resolveDesign,
  seo,
  type ProductProps,
  jsonLd,
} from "@/lib/seo";
import { brand } from "@/lib/brand";

import { relatedTo } from "@/lib/showroom";
import { SaveDesign } from "@/components/favourites";
import { Tour } from "@/components/tour";
import { FAQ } from "@/components/sections";
import { Heading, Cards } from "@/components/cards";
import { ArrowLeft, MoveRight, Play, Check } from "lucide-react";
import Link from "next/link";
export const generateStaticParams = paths;
export async function generateMetadata(props: ProductProps) {
  const d = await resolveDesign(props);
  return seo(
    d.name + " | Indian wedding invitation",
    d.description,
    "/templates/" + d.slug,
    "/share/" + d.slug + ".jpg",
  );
}
export default async function Detail(props: ProductProps) {
  const d = await resolveDesign(props);
  return (
    <div className="wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Product",
            name: d.name,
            description: d.description,
            image: new URL(
              publicPath(d.listing?.image ?? d.thumbnail),
              brand.url,
            ).href,
            category: d.type,
            brand: { "@type": "Brand", name: brand.name },
          }),
        }}
      />
      <Link className="link back" href="/templates">
        <ArrowLeft size={16} /> All invitations
      </Link>
      <section className="product">
        <Tour product={d} />
        <div className="productCopy">
          <div className="detailLabel">
            <div className="eyebrow">{d.collections[0]}</div>
            <SaveDesign design={d} text />
          </div>
          <h1>{d.name}</h1>
          <Price id={d.id} />

          <div className="actions">
            <Link className="btn" href={"/start?design=" + d.slug}>
              Personalise this design <MoveRight size={18} />
            </Link>
            <Link className="btn outline" href={"/preview/" + d.slug}>
              <Play size={15} /> Live preview
            </Link>
          </div>
          <p className="description">{d.description}</p>
          <p className="notice">
            Preview for free. Your draft stays in this browser until you choose
            to publish.
          </p>
          <h3>Inside this design</h3>
          <ul>
            {[
              d.opening.name + " opening",
              ...(d.renderer === "hours"
                ? ["Four courtyard scenes linked to event times"]
                : []),
              "Ceremony schedule & venue directions",
              d.sections
                .map((key) =>
                  key === "rsvp"
                    ? "RSVP demo"
                    : key[0].toUpperCase() + key.slice(1),
                )
                .join(", "),
              d.languages.join(" & ") + " interface",
            ].map((f) => (
              <li key={f}>
                <Check size={15} />
                {f}
              </li>
            ))}
          </ul>
          <h3>Make it yours</h3>
          <div className="paletteOptions">
            {d.palettes.map((p) => (
              <span key={p.name}>
                <i style={{ background: p.ink }} />
                {p.name}
              </span>
            ))}
          </div>
          <p>{d.customisation.join(" · ")}</p>
        </div>
      </section>
      <section className="section">
        <FAQ
          items={[
            [
              "Can I change the colours?",
              "Choose " +
                d.palettes.map((p) => p.name).join(" or ") +
                " in step 5. The original artwork stays the same.",
            ],
            [
              "Can I use my own photographs?",
              d.renderer === "cinema"
                ? "Replace the painted poster in your story with a portrait and add up to six photos. The couple in the vintage car is part of the original illustration."
                : d.renderer === "wild"
                  ? "Replace the jeep illustration with your portrait and add up to six photographs. The tent, butterfly and tiger remain part of the design."
                  : d.renderer === "ocean"
                    ? "Add your own portrait and up to six memories. The whales and the illustrated couple in the closing boat are part of the artwork."
                    : d.renderer === "sun"
                      ? "Replace the rooftop portrait and add up to six memories. The balloon and the illustrated Jaipur skyline stay in the invitation."
                      : d.renderer === "rain"
                        ? "Add your own portrait and memories. Your initials personalise the jewelled clasp and your celebrations fill the illustrated programme."
                        : d.renderer === "lake"
                          ? "Add a portrait and up to six memories. The lake, illustrated couple and mountain postcard stay part of the design."
                          : d.renderer === "bells"
                            ? "Add your portrait and up to six memories. The painted couple, chapel and first dance stay in the invitation."
                            : d.renderer === "garba"
                              ? "Add your portrait and up to six memories. The embroidered garba, pheras and rooftop remain part of the invitation."
                              : d.renderer === "baraat"
                                ? "Add a portrait and up to six album photographs. The illustrated procession, mandap and terrace stay in place."
                                : d.renderer === "jasmine"
                                  ? "Add a couple portrait and up to six album photographs. The painted swing and mandapam stay in place."
                                  : d.renderer === "ivory"
                                    ? "Add a portrait and up to six album photographs. The hill, courtyard and evening paintings remain in place."
                                    : d.renderer === "tide"
                                      ? "Add a portrait and up to six album photos. The illustrated beach scenes stay in place."
                                      : d.renderer === "windowSeat"
                                        ? "Add a portrait to your introductions and up to six album photos. Choose a ceremony illustration or a view from the carriage."
                                        : d.medium === "Photo"
                                          ? "Yes. Add a cover portrait and up to six gallery photos."
                                          : "The illustrated cover is fixed. Add up to six photos in your gallery.",
            ],
            [
              "How do I share my invitation?",
              "From the last preview, choose Make it yours. Published invitations have a separate guest link. In demo mode you can share a sample wedding only.",
            ],
          ]}
        />
      </section>
      <section className="section noTop related">
        <Heading title="You may also love" />
        <Cards items={relatedTo(d)} />
      </section>
    </div>
  );
}

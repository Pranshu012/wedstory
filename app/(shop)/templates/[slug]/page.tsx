import { publicPath } from "@/lib/assets";
import {
  paths,
  resolveDesign,
  seo,
  type ProductProps,
  jsonLd,
} from "@/lib/seo";
import { brand, rupees } from "@/lib/brand";
import { catalogue, sample } from "@/lib/catalogue";
import { Device } from "@/components/invitation/viewer";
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
    d.assets[0],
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
            image: new URL(publicPath(d.assets[0]), brand.url).href,
            category: d.type,
            brand: { "@type": "Brand", name: brand.name },
          }),
        }}
      />
      <Link className="link back" href="/templates">
        <ArrowLeft size={16} /> All invitations
      </Link>
      <section className="product">
        <Device design={d} data={sample(d)} />
        <div className="productCopy">
          <div className="eyebrow">{d.collections[0]}</div>
          <h1>{d.name}</h1>
          <p>{d.description}</p>
          <div className="amount">
            {rupees(d.price)} <small>one-time · preview pricing</small>
          </div>
          <div className="actions">
            <Link className="btn" href={"/create/" + d.slug}>
              Personalise <MoveRight size={18} />
            </Link>
            <Link className="btn outline" href={"/preview/" + d.slug}>
              <Play size={15} /> Live preview
            </Link>
          </div>
          <p className="notice">
            Free to try. Purchasing and publishing are unavailable.
          </p>
          <h3>Inside this design</h3>
          <ul>
            {[
              d.opening.name + " opening",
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
                " in the appearance step. The original artwork stays the same.",
            ],
            [
              "Can I use my own photographs?",
              d.medium === "Photo"
                ? "Yes. Add a cover portrait and up to six gallery photos."
                : "The illustrated cover is fixed. Add up to six photos in your gallery.",
            ],
            [
              "How do I share my invitation?",
              "For now you can open a preview on this device. Public links, guest replies and checkout will be available in a future release.",
            ],
          ]}
        />
      </section>
      <section className="section noTop">
        <Heading title="You may also love" />
        <Cards items={catalogue.filter((t) => t.id !== d.id).slice(0, 3)} />
      </section>
    </div>
  );
}

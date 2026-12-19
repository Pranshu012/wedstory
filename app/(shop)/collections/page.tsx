import { Collections } from "@/components/cards";
import { Intro, Finale } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Wedding collections",
  "Explore six Indian wedding design collections, from Royal Heritage to Destination Weddings.",
  "/collections",
);
export default function Page() {
  return (
    <>
      <Intro
        title="The collections"
        sub="Find a wedding invitation that feels like the two of you."
      />
      <section className="wrap section noTop">
        <Collections />
      </section>
      <Finale />
    </>
  );
}

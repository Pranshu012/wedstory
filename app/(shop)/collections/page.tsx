import { Collections } from "@/components/cards";
import { Intro, Finale } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Wedding collections",
  "Browse Indian wedding invitation collections by style, from palace illustrations to portrait photography.",
  "/collections",
);
export default function Page() {
  return (
    <>
      <Intro
        title="The collections"
        sub="Choose a mood and discover the invitations in each collection."
      />
      <section className="wrap section noTop">
        <Collections />
      </section>
      <Finale />
    </>
  );
}

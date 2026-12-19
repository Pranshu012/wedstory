import { Intro, Prices, Finale } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Wedding invitation pricing",
  "Explore one-time pricing for Essential, Signature and Bespoke Studio wedding websites in India.",
  "/pricing",
);
export default function Page() {
  return (
    <>
      <Intro
        title="One celebration, one price."
        sub="Explore our planned packages. Try any available design for free."
      />
      <div className="wrap section noTop">
        <Prices />
      </div>
      <Finale />
    </>
  );
}

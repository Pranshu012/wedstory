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
        title="Invitation pricing"
        sub="Compare our planned one-time prices. For now, explore every design and save drafts for free."
      />
      <div className="wrap section noTop">
        <Prices />
      </div>
      <Finale />
    </>
  );
}

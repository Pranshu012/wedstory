import { Intro, Prices, Finale } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Wedding invitation pricing",
  "See the planned Signature price for Vowra wedding websites. Try any design and save drafts for free.",
  "/pricing",
);
export default function Page() {
  return (
    <>
      <Intro
        title="Invitation pricing"
        sub="One plan for every invitation in the cinematic collection."
      />
      <div className="wrap section noTop">
        <Prices />
      </div>
      <Finale />
    </>
  );
}

import { Intro, Signature, Finale } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Signature invitations",
  "Explore Signature designs and preview your wedding invitation.",
  "/pricing",
  "/art/lake.webp",
  true,
);
export default function Page() {
  return (
    <>
      <Intro
        title="Your wedding website"
        sub="Choose a design, add your details and see your invitation for free."
      />
      <div className="wrap section noTop">
        <Signature />
      </div>
      <Finale />
    </>
  );
}

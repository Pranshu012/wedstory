import { Suspense } from "react";
import { Discovery } from "@/components/discovery";
import { Intro } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Indian wedding invitation designs",
  "Browse digital wedding website designs, filter by style, language and price, and experience live Indian wedding invitation demos.",
  "/templates",
);
export default function Page() {
  return (
    <>
      <Intro
        title="Wedding invitations"
        sub="Explore a design, open the invitation and make it yours."
      />
      <Suspense fallback={<p className="loading">Loading invitations…</p>}>
        <Discovery />
      </Suspense>
      <p className="notice wrap pb-12">
        Preview pricing only. Purchases and publishing are coming later.
      </p>
    </>
  );
}

import { Suspense } from "react";
import { Discovery } from "@/components/discovery";
import { Intro } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Indian wedding invitation designs",
  "Browse digital wedding website designs, filter by style and theme, and experience live Indian wedding invitation demos.",
  "/templates",
);
export default function Page() {
  return (
    <>
      <div className="shopTitle">
        <Intro
          title="Wedding invitations"
          sub="Preview any design for free. Tap Personalise to make it yours."
        />
      </div>
      <Suspense fallback={<p className="loading">Loading invitations…</p>}>
        <Discovery />
      </Suspense>
      <p className="notice wrap pb-12">
        Try every design for free. Prices are provisional, with checkout and
        publishing planned for launch.
      </p>
    </>
  );
}

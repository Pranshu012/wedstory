import { Intro, Finale } from "@/components/sections";
import { Plans } from "@/components/market";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Collections & prices",
  "Compare three ready-to-personalise collections and an exclusive custom design.",
  "/pricing",
  "/art/lake.webp",
  true,
);
export default function Page() {
  return (
    <>
      <Intro
        title="Choose your experience"
        sub="Preview a collection for free or commission an invitation made only for you."
      />
      <Plans />
      <Finale />
    </>
  );
}

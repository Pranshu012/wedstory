import { Intro, Finale } from "@/components/sections";
import { Plans } from "@/components/market";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Collections & prices",
  "Compare three collections and preview your invitation for free.",
  "/pricing",
  "/art/lake.webp",
  true,
);
export default function Page() {
  return (
    <>
      <Intro
        title="Choose your experience"
        sub="Add your details once and preview every design for free."
      />
      <Plans />
      <Finale />
    </>
  );
}

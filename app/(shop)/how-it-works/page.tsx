import { Intro, Steps, Benefits, Finale } from "@/components/sections";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "How it works",
  "Learn how to choose and personalise a digital wedding website, then return to your saved draft.",
  "/how-it-works",
);
export default function Page() {
  return (
    <>
      <Intro title="Creating your invitation" />
      <Steps />
      <Benefits />
      <Finale />
    </>
  );
}

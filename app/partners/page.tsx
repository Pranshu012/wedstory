import { Suspense } from "react";
import { PartnerStudio } from "@/components/partners/studio";
import "./partners.css";
export const metadata = {
  robots: { index: false, follow: false },
  title: "Private studio",
  description: "Private studio access by invitation.",
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <Suspense>
      <PartnerStudio />
    </Suspense>
  );
}

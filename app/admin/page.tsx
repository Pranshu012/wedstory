import { Suspense } from "react";
import { PartnerStudio } from "@/components/partners/studio";
import "../partners/partners.css";
export const metadata = {
  title: "Partner administration",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <Suspense>
      <PartnerStudio admin />
    </Suspense>
  );
}

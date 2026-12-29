import { Suspense } from "react";
import { PartnerStudio } from "@/components/partners/studio";
import "./partners.css";
export const metadata = {
  title: "Invitation partners",
  description:
    "Create and resell wedding websites for your clients with volume pricing and your own branding.",
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <Suspense>
      <PartnerStudio />
    </Suspense>
  );
}

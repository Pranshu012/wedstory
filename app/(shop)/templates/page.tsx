import { Suspense } from "react";
import { Discovery } from "@/components/discovery";

import { seo } from "@/lib/seo";
export const metadata = seo(
  "Indian wedding invitation designs",
  "Browse digital wedding website designs, filter by style and theme, and experience live Indian wedding invitation demos.",
  "/templates",
);
export default function Page() {
  return (
    <>
      <Suspense fallback={<p className="loading">Loading invitations…</p>}>
        <Discovery />
      </Suspense>
    </>
  );
}

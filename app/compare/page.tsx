import { Suspense } from "react";
import { Comparison } from "@/components/comparison";

export const metadata = {
  title: "Your designs",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <Suspense fallback={<p className="loading">Preparing your designs…</p>}>
      <Comparison />
    </Suspense>
  );
}

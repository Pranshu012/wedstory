import { Suspense } from "react";
import { Intake } from "@/components/intake";
export const metadata = {
  title: "Create your invitation",
  robots: { index: false, follow: false },
};
export default function Start() {
  return (
    <Suspense
      fallback={<div className="loading">Preparing your invitation…</div>}
    >
      <Intake />
    </Suspense>
  );
}

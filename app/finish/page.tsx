import { Suspense } from "react";
import { Finish } from "@/components/finish";
export const metadata = {
  title: "Your invitation",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">Opening your project…</div>}>
      <Finish />
    </Suspense>
  );
}

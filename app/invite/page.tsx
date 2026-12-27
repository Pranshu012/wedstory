import { Suspense } from "react";
import { GuestVisit } from "@/components/guest-visit";
export const metadata = {
  title: "You’re invited",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <Suspense fallback={<div className="loading">Opening the invitation…</div>}>
      <GuestVisit />
    </Suspense>
  );
}

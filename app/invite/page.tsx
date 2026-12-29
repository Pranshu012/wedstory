import { Suspense } from "react";
import { GuestVisit } from "@/components/guest-visit";
export const metadata = {
  title: { absolute: "You’re invited" },
  description: "Wedding invitation",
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

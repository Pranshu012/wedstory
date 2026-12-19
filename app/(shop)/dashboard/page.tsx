import { Dashboard } from "@/components/dashboard";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "My Projects",
  "Your private, browser-only invitation drafts.",
  "/dashboard",
  undefined,
  true,
);
export default function Page() {
  return <Dashboard />;
}

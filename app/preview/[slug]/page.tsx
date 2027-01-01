import { projectPaths, resolveDesign, seo, type ProductProps } from "@/lib/seo";
import { Preview } from "@/components/project";
import { Suspense } from "react";
export const generateStaticParams = projectPaths;
export async function generateMetadata(props: ProductProps) {
  const d = await resolveDesign(props, true);
  return seo(
    "Preview " + d.name,
    "Open a full-screen interactive wedding invitation demo.",
    "/preview/" + d.slug,
    d.status === "archived" ? d.thumbnail : "/share/" + d.slug + ".jpg",
    true,
  );
}
export default async function Page(props: ProductProps) {
  return (
    <Suspense fallback={<div className="loading">Loading preview…</div>}>
      <Preview design={await resolveDesign(props, true)} />
    </Suspense>
  );
}

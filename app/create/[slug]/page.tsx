import { projectPaths, resolveDesign, seo, type ProductProps } from "@/lib/seo";
import { Editor } from "@/components/editor";
import { Suspense } from "react";
export const generateStaticParams = projectPaths;
export async function generateMetadata(props: ProductProps) {
  const d = await resolveDesign(props, true);
  return seo(
    "Personalise " + d.name,
    "Add your own wedding details and save a local project.",
    "/create/" + d.slug,
    d.renderer === "hours" ? d.assets[1] : d.assets[0],
    true,
  );
}
export default async function Page(props: ProductProps) {
  return (
    <Suspense fallback={<div className="loading">Loading editor…</div>}>
      <Editor design={await resolveDesign(props, true)} />
    </Suspense>
  );
}

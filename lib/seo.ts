import { publicPath } from "@/lib/assets";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "./brand";
import { getDesign, getDraftDesign, catalogue, archived } from "./catalogue";
export const pages = [
  "/",
  "/templates",
  "/collections",
  "/pricing",
  "/how-it-works",
  "/about",
  "/contact",
];
export function seo(
  title: string,
  description: string,
  path: string,
  art = "/art/lake.webp",
  privatePage = false,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: publicPath(path) },
    openGraph: {
      title: title + " | " + brand.name,
      description,
      url: publicPath(path),
      siteName: brand.name,
      type: "website",
      images: [{ url: publicPath(art), alt: title }],
    },
    ...(privatePage ? { robots: { index: false, follow: false } } : {}),
  };
}
export type ProductProps = { params: Promise<{ slug: string }> };
export async function resolveDesign(
  { params }: ProductProps,
  includeArchived = false,
) {
  const slug = (await params).slug;
  const design = includeArchived ? getDraftDesign(slug) : getDesign(slug);
  if (!design) notFound();
  return design;
}
export const paths = () => catalogue.map((d) => ({ slug: d.slug }));
export const projectPaths = () =>
  [...catalogue, ...archived].map((d) => ({ slug: d.slug }));
export const jsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

import { publicPath } from "@/lib/assets";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "./brand";
import { getDesign, getDraftDesign, catalogue, archived } from "./catalogue";
export const pages = [
  "/",
  "/templates",
  "/how-it-works",
  "/about",
  "/contact",
  "/custom",
];
export function seo(
  title: string,
  description: string,
  path: string,
  art = "/share/beyondfolio.jpg",
  privatePage = false,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: publicPath(path) },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [publicPath(art)],
    },
    openGraph: {
      title: title + " | " + brand.name,
      description,
      url: publicPath(path),
      siteName: brand.name,
      type: "website",
      images: [
        {
          url: publicPath(art),
          alt: title,
          ...(art.startsWith("/share/")
            ? { width: 1200, height: 630, type: "image/jpeg" }
            : {}),
        },
      ],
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

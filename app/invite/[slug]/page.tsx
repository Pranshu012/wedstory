import { paths, resolveDesign, type ProductProps } from "@/lib/seo";
import { publicPath } from "@/lib/assets";
import GuestPage from "../page";
export const generateStaticParams = paths;
export async function generateMetadata(props: ProductProps) {
  const design = await resolveDesign(props);
  const image = publicPath("/share/" + design.slug + ".jpg");
  const title = "You’re invited";
  const description = "Open the wedding invitation · " + design.name;
  // No canonical or og:url here. Each guest link must retain its own query.
  return {
    title: { absolute: title },
    description,
    referrer: "no-referrer",
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: description,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
export default GuestPage;

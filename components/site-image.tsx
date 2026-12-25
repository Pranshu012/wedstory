import Image, { type ImageProps } from "next/image";
import { publicPath } from "@/lib/assets";
export default function SiteImage({ src, alt, ...props }: ImageProps) {
  return (
    <Image
      alt={alt}
      {...props}
      src={typeof src === "string" ? publicPath(src) : src}
    />
  );
}

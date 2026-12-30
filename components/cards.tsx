import Link from "next/link";
import { MoveRight } from "lucide-react";
import { type Design } from "@/lib/catalogue";
import { ProductCard } from "./product-card";
export function Heading({
  title,
  link,
  action,
}: {
  title: string;
  link?: string;
  action?: string;
}) {
  return (
    <div className="sectionHeading">
      <h2>{title}</h2>
      {link && (
        <Link className="link" href={link}>
          {action} <MoveRight size={20} />
        </Link>
      )}
    </div>
  );
}
export function Cards({
  items,
  listing = false,
}: {
  items: Design[];
  listing?: boolean;
}) {
  return (
    <div className="cards">
      {items.map((design, index) => (
        <ProductCard
          key={design.id}
          listing={listing}
          design={design}
          loading={index < 2 ? "eager" : "lazy"}
          decoding={index < 2 ? "sync" : "async"}
        />
      ))}
    </div>
  );
}

"use client";
import type { Design } from "@/lib/catalogue";
import { Tour } from "./tour";

export function ProductTour({ product }: { product: Design }) {
  return <Tour product={product} />;
}

import type { PublicWeddingSnapshot } from "../modules/publishing/domain/public-snapshot.schema";
import { isGroomSideSlug } from "../side";
import { parseWeddingDateParts } from "./date-utils";
export const INSTAGRAM_HANDLE = "@our_wedding_demo";
export const INSTAGRAM_URL = "#demo";
export interface WeddingSharePayload {
  coupleNames: string;
  title: string;
  text: string;
  url: string;
  whatsappHref: string;
}

export function getCoupleDisplayNames(content: PublicWeddingSnapshot): string {
  return isGroomSideSlug(content.slug)
    ? `${content.couple.groom.fullName} & ${content.couple.bride.fullName}`
    : `${content.couple.bride.fullName} & ${content.couple.groom.fullName}`;
}

/**
 * Builds deterministic download filename for the Royal Wedding Itinerary PDF.
 */
export function buildItineraryPdfFilename(
  content: PublicWeddingSnapshot,
): string {
  const prefix = isGroomSideSlug(content.slug)
    ? `${content.couple.groom.fullName}-${content.couple.bride.fullName}`
    : `${content.couple.bride.fullName}-${content.couple.groom.fullName}`;
  const sanitized = prefix
    .replace(/[^a-zA-Z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${sanitized}-Wedding-Itinerary.pdf`;
}

/**
 * Builds share title, WhatsApp prefill text, and canonical URL for the active wedding page.
 */
export function buildWeddingSharePayload(
  content: PublicWeddingSnapshot,
  pageUrl?: string,
): WeddingSharePayload {
  const coupleNames = getCoupleDisplayNames(content);
  const { fullDate } = parseWeddingDateParts(content.eventDate);
  const venueLabel = content.venue
    ? `${content.venue.name}${content.venue.city ? ", " + content.venue.city : ""}${content.venue.state ? `, ${content.venue.state}` : ""}`
    : "Rajasthan, India";
  const resolvedUrl = pageUrl || window.shareURL || "";
  const invocation = content.interactive?.invocationText || "";

  const title = `${coupleNames} | Wedding Invitation`;
  const text = `${invocation}\n\nYou are warmly invited to celebrate the wedding of ${coupleNames} on ${fullDate} at ${venueLabel}.${resolvedUrl ? "\n\nView celebrations, venue & details:" : ""}`;
  const whatsappText = `${text}\n${resolvedUrl}`;

  return {
    coupleNames,
    title,
    text,
    url: resolvedUrl,
    whatsappHref: `https://wa.me/?text=${encodeURIComponent(whatsappText)}`,
  };
}

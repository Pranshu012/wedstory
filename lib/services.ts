import type { Design } from "./catalogue";
import type { WeddingContent } from "./content";
// Boundary types for future server adapters. This release provides no service
// implementation and uses none of these as authorisation or payment evidence.
export type InvitationSnapshot = Readonly<{
  id: string;
  ownerId: string;
  designId: string;
  designVersion: number;
  content: WeddingContent;
  publishedAt: string;
}>;
export type OrderSummary = Readonly<{
  id: string;
  draftId: string;
  amountMinor: number;
  currency: string;
  status: "pending" | "paid" | "cancelled" | "refunded";
}>;
export type GuestReply = Readonly<{
  guestId: string;
  attending: boolean;
  partySize: number;
  respondedAt: string;
}>;
export interface CustomerServices {
  session(): Promise<{ accountId: string } | null>;
  listPublished(): Promise<InvitationSnapshot[]>;
  listOrders(): Promise<OrderSummary[]>;
  listReplies(invitationId: string): Promise<GuestReply[]>;
}
export interface CatalogueManagement {
  saveDraft(design: Design): Promise<void>;
  release(designId: string, version: number): Promise<void>;
  archive(designId: string): Promise<void>;
}

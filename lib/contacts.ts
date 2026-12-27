import { z } from "zod";
import type { WeddingContent } from "./content";

export const demoPhone = "0000000000";
export const maxContacts = 4;
export const phoneError =
  "Enter 10 digits for India or start with + and the country code.";
export function dialNumber(value: string) {
  const clean = value.trim().replace(/[() .-]/g, "");
  if (/^[1-9]\d{9}$/.test(clean)) return "+91" + clean;
  if (/^91[1-9]\d{9}$/.test(clean)) return "+" + clean;
  return /^\+[1-9]\d{7,14}$/.test(clean) &&
    (!clean.startsWith("+91") || /^\+91[1-9]\d{9}$/.test(clean))
    ? clean
    : "";
}
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter the contact’s name.").max(48),
  relation: z.string().trim().max(40).optional(),
  phone: z
    .string()
    .trim()
    .max(24)
    .refine((v) => v === demoPhone || !!dialNumber(v), phoneError),
});
export type Contact = z.infer<typeof contactSchema>;
export const contactsSchema = z.array(contactSchema).max(maxContacts);
export function showPhone(value: string) {
  const dial = dialNumber(value);
  return value === demoPhone
    ? "+91 00000 00000"
    : dial.startsWith("+91")
      ? "+91 " + dial.slice(3, 8) + " " + dial.slice(8)
      : value;
}

// Older Palace projects saved one name|role|phone record per line.
export function contactDetails(
  data: Pick<WeddingContent, "contacts" | "contact">,
) {
  const note = data.contact?.trim() || "";
  if (data.contacts === undefined && note.includes("|")) {
    const rows = note
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => {
        const parts = line.split("|");
        return parts.length === 3
          ? { name: parts[0], relation: parts[1], phone: parts[2] }
          : null;
      });
    const parsed = contactsSchema.safeParse(rows);
    if (parsed.success) return { contacts: parsed.data, contact: "" };
  }
  return { contacts: data.contacts || [], contact: note };
}
export function hasContact(data: WeddingContent) {
  return !!(data.contact?.trim() || data.contacts?.length);
}

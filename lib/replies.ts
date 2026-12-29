import { z } from "zod";

export const replySchema = z.strictObject({
  guest: z.uuid(),
  editKey: z.uuid(),
  name: z.string().trim().min(1).max(90),
  attending: z.boolean(),
  party: z.number().int().min(0).max(10),
  note: z.string().trim().max(180),
});
export type ReplyInput = z.infer<typeof replySchema>;
export type Answer = Omit<ReplyInput, "guest" | "editKey">;
export type GuestAnswer = Answer & { updated: number };
export type ResponseList = {
  couple: string;
  date: string;
  state: "unpublished" | "disabled" | "open" | "closed";
  deadline: string;
  replies: GuestAnswer[];
};
export function closed(deadline: string, zone: string, now = new Date()) {
  return (
    !!deadline &&
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now) > deadline
  );
}
export function exportReplies(rows: GuestAnswer[]) {
  function field(text: string) {
    const safe = /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(text)
      ? "'" + text
      : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }
  return (
    "\ufeff" +
    [
      ["Guest", "Attendance", "People attending", "Note", "Updated (UTC)"],
      ...rows.map((r) => [
        r.name,
        r.attending ? "Attending" : "Declined",
        String(r.party),
        r.note,
        new Date(r.updated).toISOString(),
      ]),
    ]
      .map((row) => row.map(field).join(","))
      .join("\r\n")
  );
}

"use client";
import { createContext, useContext, useState, useRef } from "react";
import { contactDetails } from "@/lib/contacts";
import { Share2 } from "lucide-react";
import { directions, displayDate, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { Modal } from "../dialog";
import { Score } from "./score";

export const GuestLink = createContext<string | undefined>(undefined);
export function invitationText(
  data: WeddingContent,
  venue = true,
  schedule = true,
) {
  const hi = data.language === "Hindi";
  return [
    data.partner1.name + " & " + data.partner2.name,
    displayDate(data.date, hi) + " · " + data.timezone,
    ...(schedule ? data.events : []).map((e) =>
      [
        e.title,
        displayDate(e.date, hi) + " · " + guestTime(e.time),
        ...(venue ? [e.venue, e.address, directions(e)] : []),
      ].join("\n"),
    ),
    schedule ? contactDetails(data).contact : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function GuestTools({
  data,
  settings,
}: {
  data: WeddingContent;
  settings?: WeddingContent["rooftops"];
}) {
  const hi = data.language === "Hindi";
  const [sharing, open] = useState(false);
  const [copied, setCopied] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const schedule =
    settings?.timeline !== false && settings?.itinerary !== false;
  const label = schedule
    ? hi
      ? "कार्यक्रम साझा करें"
      : "Share schedule"
    : hi
      ? "निमंत्रण साझा करें"
      : "Share invitation";
  const link = useContext(GuestLink);
  const text = sharing
    ? [invitationText(data, settings?.venue !== false, schedule), link]
        .filter(Boolean)
        .join("\n\n")
    : "";
  return (
    <>
      <div className="guestTools">
        <button
          type="button"
          title={label}
          aria-label={label}
          aria-haspopup="dialog"
          onClick={() => {
            setCopied(false);
            open(true);
          }}
        >
          <Share2 size={18} aria-hidden />
        </button>
        <Score iconOnly settings={settings} hindi={hi} />
      </div>
      {sharing && (
        <Modal
          label={label}
          close={() => open(false)}
          style="pgModal guestShare"
        >
          <h3>{label}</h3>
          <p>
            {hi
              ? "साझा करने से पहले विवरण जाँचें।"
              : "Review the details before sharing."}
          </p>
          <textarea
            ref={field}
            aria-label={hi ? "कार्यक्रम" : "Itinerary"}
            readOnly
            value={text}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button
            type="button"
            className="pgButton"
            onClick={async () => {
              try {
                if (navigator.share) await navigator.share({ text });
                else {
                  await navigator.clipboard.writeText(text);
                  setCopied(true);
                }
              } catch (error) {
                if ((error as Error).name !== "AbortError") {
                  field.current?.focus();
                  field.current?.select();
                }
              }
            }}
          >
            {typeof navigator.share === "function"
              ? hi
                ? "साझा करें"
                : "Share"
              : copied
                ? hi
                  ? "कॉपी किया"
                  : "Copied"
                : hi
                  ? "कॉपी करें"
                  : "Copy details"}
          </button>
        </Modal>
      )}
    </>
  );
}

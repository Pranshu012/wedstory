"use client";
import { useLiveReply } from "./live-reply";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Mail, Maximize2 } from "lucide-react";
import { displayDate, type WeddingContent } from "@/lib/content";
import { Modal } from "../dialog";
import { Photo } from "./covers";

export function saveDate(data: WeddingContent) {
  const day = data.date.replaceAll("-", "");
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const names = [data.partner1.name, data.partner2.name]
    .join(" & ")
    .replace(/[\\,;]/g, "\\$&")
    .replace(/[\r\n]/g, " ");
  const summary = data.language === "Hindi" ? "विवाह" : "Wedding";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//Calendar//EN",
    "BEGIN:VEVENT",
    "UID:" + crypto.randomUUID() + "@invitation",
    "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + day,
    "SUMMARY:" + summary + " · " + names,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }),
  );
  a.download = "Wedding-" + day + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function GuestAlbum({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  const count = data.gallery.length;
  const [page, setPage] = useState(0);
  const [large, setLarge] = useState(false);
  const index = Math.min(page, count - 1);
  const start = useRef<number | null>(null);
  const move = (delta: number) => setPage((index + delta + count) % count);
  const gestures = {
    onPointerDown: (e: React.PointerEvent) => {
      start.current = e.clientX;
    },
    onPointerCancel: () => {
      start.current = null;
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (start.current !== null && Math.abs(e.clientX - start.current) > 38) {
        move(e.clientX < start.current ? 1 : -1);
      }
      start.current = null;
    },
  };
  const controls = count > 1 && (
    <div className="rgAlbumNav">
      <button
        type="button"
        className="rgOutline"
        onClick={() => move(-1)}
        aria-label={hi ? "पिछली तस्वीर" : "Previous photo"}
      >
        <ArrowLeft size={15} />
        {hi ? "पिछली" : "Previous"}
      </button>
      <span aria-live="polite" className="rgCount">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        className="rgOutline"
        onClick={() => move(1)}
        aria-label={hi ? "अगली तस्वीर" : "Next photo"}
      >
        {hi ? "अगली" : "Next"}
        <ArrowRight size={15} />
      </button>
    </div>
  );
  const image = (
    <Photo
      src={data.gallery[index]}
      alt={
        (hi ? "विवाह स्मृति " : "Wedding photograph ") +
        (index + 1) +
        (hi ? " / " : " of ") +
        count
      }
      sizes={large ? "90vw" : "560px"}
    />
  );
  return (
    <div className="rgAlbumInner">
      <div className="rgKicker">{hi ? "हमारी तस्वीरें" : "Our album"}</div>
      <h2>{hi ? "चुनिंदा झलकियाँ" : "Captured moments"}</h2>
      <figure
        {...gestures}
        tabIndex={0}
        onKeyDown={(e) => {
          if (count <= 1) return;
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div className="rgPrint" key={index}>
          {image}
        </div>
        <button
          type="button"
          className="rgOutline rgZoomTrigger"
          onClick={() => setLarge(true)}
        >
          <Maximize2 size={15} />
          {hi ? "बड़ा देखें" : "View larger"}
        </button>
      </figure>
      {controls}
      {large && (
        <Modal
          style="rgModal rgPhotoModal"
          label={hi ? "तस्वीरें" : "Photographs"}
          close={() => setLarge(false)}
        >
          <div className="rgFullPhoto" {...gestures}>
            {image}
          </div>
          {controls}
        </Modal>
      )}
    </div>
  );
}

export function GuestReply({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  const live = useLiveReply(data.rsvp.deadline, hi);
  const [reply, setReply] = useState("");
  const [attending, setAttending] = useState(true);
  const [name, setName] = useState("");
  const [party, setParty] = useState(1);
  const count = Math.min(party, data.rsvp.guestLimit);
  return (
    <div className="rgReplyCard">
      <div className="rgKicker">
        <Mail size={15} />
        {live.live
          ? "RSVP"
          : hi
            ? "आरएसवीपी पूर्वावलोकन · केवल डेमो"
            : "RSVP preview · Demo only"}
      </div>
      <h2>{hi ? "क्या आप शामिल होंगे?" : "Will you join us?"}</h2>
      {data.rsvp.deadline && (
        <p className="rgMuted">
          {hi ? "कृपया जवाब दें:" : "Please reply by"}{" "}
          {displayDate(data.rsvp.deadline, hi)}
        </p>
      )}
      {live.ended ? (
        live.notice
      ) : reply ? (
        <div className="rgReplyDone" role="status">
          <Check size={22} />
          <h3>
            {hi ? "धन्यवाद, " : "Thank you, "}
            {name.trim()}
          </h3>
          <p>{reply}</p>
          <small>
            {live.live
              ? live.message
              : hi
                ? "केवल पूर्वावलोकन · कोई जवाब नहीं भेजा गया।"
                : "Preview only · No reply was sent."}
          </small>
          <button
            type="button"
            className="rgOutline"
            onClick={() => setReply("")}
          >
            {hi ? "जवाब बदलें" : "Edit reply"}
          </button>
        </div>
      ) : (
        <form
          inert={live.busy}
          onSubmit={async (e) => {
            e.preventDefault();
            if (!(await live.submit({ name, attending, party: count }))) return;
            if (hi) {
              setReply(
                attending
                  ? count === 1
                    ? "मैं शामिल होऊँगा/होऊँगी।"
                    : `हम ${count} मेहमान शामिल होंगे।`
                  : "मैं उपस्थित नहीं हो सकूँगा/सकूँगी, शुभकामनाएँ।",
              );
            } else {
              setReply(
                attending
                  ? count === 1
                    ? "I’ll be there."
                    : `We’ll be there, a party of ${count}.`
                  : "Unable to attend, sending our warmest wishes.",
              );
            }
          }}
        >
          <label>
            {hi ? "आपका नाम" : "Your name"}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              pattern={".*\\S.*"}
              maxLength={90}
              autoComplete="off"
              placeholder={hi ? "पूरा नाम लिखें" : "Full name"}
            />
          </label>
          <fieldset>
            <legend>{hi ? "उपस्थिति" : "Will you attend?"}</legend>
            <div className="rgReplyChoice">
              {[
                hi ? "शामिल होंगे" : "I’ll be there",
                hi ? "नहीं आ सकेंगे" : "Can’t attend",
              ].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  className={
                    attending === (i === 0) ? "rgTabIndigo" : "rgOutline"
                  }
                  aria-pressed={attending === (i === 0)}
                  onClick={() => setAttending(i === 0)}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          {attending && data.rsvp.guestLimit > 1 && (
            <label>
              {hi ? "मेहमानों की संख्या" : "Guests including you"}
              <select
                value={count}
                onChange={(e) => setParty(Number(e.target.value))}
              >
                {Array.from({ length: data.rsvp.guestLimit }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
          {live.live && (
            <label>
              {hi ? "संदेश (वैकल्पिक)" : "Note for the couple (optional)"}
              <input
                maxLength={180}
                value={live.note}
                onChange={(e) => live.write(e.target.value)}
              />
            </label>
          )}
          <button type="submit" className="rgPrimary">
            {live.live ? live.label : hi ? "जवाब का पूर्वावलोकन" : "Preview RSVP"}
            <ArrowRight size={16} />
          </button>
          {live.live ? (
            live.hint
          ) : (
            <small className="rgMuted">
              {hi
                ? "केवल डेमो · जवाब इस पृष्ठ तक सीमित हैं।"
                : "Demo only · Replies stay on this page."}
            </small>
          )}
        </form>
      )}
    </div>
  );
}

"use client";
import { useLiveReply } from "../../../../../components/invitation/live-reply";
import { useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, Mail, Minus, Plus } from "lucide-react";
import { displayDate, type WeddingContent } from "../../../../../lib/content";
import { CoupleMonogram } from "../../../../components/shared/CoupleMonogram";
import {
  BurgundyJacquardBackdrop,
  CornerFloralMotif,
  RoyalPaperTexture,
} from "../components/RoyalArchMotifs";
import { SectionDivider } from "../components/SectionDivider";

function Envelope({ preview }: { preview: boolean }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  return (
    <div className="replyPocket" aria-hidden="true">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 500 108"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id={id + "fold"} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#ac4054" />
            <stop offset=".38" stopColor="#89233b" />
            <stop offset="1" stopColor="#511127" />
          </linearGradient>
          <linearGradient id={id + "face"} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#a93249" />
            <stop offset="1" stopColor="#71152c" />
          </linearGradient>
        </defs>
        <path
          d="M0 2 250 69 500 2V108H0Z"
          fill={"url(#" + id + "fold)"}
          stroke="#dda956"
          strokeWidth="2"
        />
        <path
          d="M0 11 250 78 500 11"
          stroke="#e9b661"
          strokeWidth=".9"
          opacity=".8"
        />
        <path
          d="M-5 109 225 47Q250 40 275 47L505 109"
          fill={"url(#" + id + "face)"}
          stroke="#efc677"
          strokeWidth="1.5"
        />
        <path
          d="M20 108 226 55Q250 48 274 55L480 108"
          stroke="#e9b661"
          strokeWidth=".8"
        />
      </svg>
      <motion.div
        key={String(preview)}
        className="replySeal"
        initial={reduce ? false : { rotate: -9, scale: preview ? 1.42 : 0.95 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", damping: 16, stiffness: 210 }}
      >
        <CoupleMonogram tone="burgundy" decorative className="w-10 h-10" />
      </motion.div>
    </div>
  );
}

export function PalaceRsvpSection({
  rsvp,
  coupleNames,
}: {
  rsvp: WeddingContent["rsvp"];
  coupleNames: string;
}) {
  const reduce = useReducedMotion();
  const live = useLiveReply(rsvp.deadline);
  const [name, setName] = useState("");
  const { note, write: setNote } = live;
  const [attending, choose] = useState(true),
    [party, setParty] = useState(1);
  const [preview, show] = useState(false),
    [copy, setCopy] = useState<"ready" | "done" | "manual">("ready");
  const title = useRef<HTMLHeadingElement>(null);
  const limit = Math.max(1, Number(rsvp.guestLimit) || 1),
    count = Math.min(limit, party);
  const answer = !attending
    ? "I won’t be able to attend."
    : count === 1
      ? "I would love to attend!"
      : "We would love to attend! There will be " + count + " of us.";
  const reply = ["Dear " + coupleNames + ",", answer, note.trim(), name.trim()]
    .filter(Boolean)
    .join("\n\n");
  function turn(next: boolean) {
    setCopy("ready");
    show(next);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      title.current?.closest("section")?.scrollIntoView({
        block: "center",
        behavior: reduce ? "instant" : "smooth",
      });
    });
  }
  async function copyReply() {
    try {
      await navigator.clipboard.writeText(reply);
      setCopy("done");
    } catch {
      setCopy("manual");
    }
  }
  return (
    <section
      id="rsvp"
      aria-labelledby="replyHeading"
      className="rsvp palaceReply"
    >
      <BurgundyJacquardBackdrop opacity={0.85} />
      <div className="replyEnvelope">
        <motion.div
          className="replyLetter"
          initial={reduce ? false : { y: 32 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <RoyalPaperTexture opacity={0.13} />
          <CornerFloralMotif className="absolute top-4 left-4 w-10 h-10" />
          <CornerFloralMotif
            flip
            className="absolute top-4 right-4 w-10 h-10"
          />
          <div className="relative">
            <div className="replyKicker">RSVP</div>
            <h2 id="replyHeading" tabIndex={-1} ref={title}>
              {preview ? "Your reply" : "Will you join us?"}
            </h2>
            <SectionDivider className="replyRule" animated={false} />
            {!preview && rsvp.deadline && (
              <p className="replyDue">
                Kindly reply by {displayDate(rsvp.deadline)}
              </p>
            )}
            <motion.div
              key={String(preview)}
              initial={reduce ? false : { y: preview ? 18 : -8, opacity: 0.65 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.36 }}
            >
              {live.ended ? (
                live.notice
              ) : preview ? (
                <div className="replyResult">
                  <div className="replyText">
                    <p>Dear {coupleNames},</p>
                    <p>{answer}</p>
                    {note.trim() && <p>{note.trim()}</p>}
                    <p className="replySignature">{name.trim()}</p>
                  </div>
                  <p className="replyNotice" role="status">
                    {live.live
                      ? live.message
                      : copy === "done"
                        ? "Copied. Paste your reply into a message to the family."
                        : copy === "manual"
                          ? "Select the text below and copy it to share your reply."
                          : "No reply was sent. Copy it to share with the family."}
                  </p>
                  {copy === "manual" && (
                    <textarea
                      aria-label="Reply to copy"
                      value={reply}
                      readOnly
                      onFocus={(e) => e.currentTarget.select()}
                    />
                  )}
                  {!live.live && (
                    <button
                      type="button"
                      className="replySubmit"
                      onClick={copyReply}
                    >
                      {copy === "done" ? (
                        <Check size={17} />
                      ) : (
                        <Copy size={16} />
                      )}{" "}
                      {copy === "done" ? "Copied" : "Copy reply"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="replyEdit"
                    onClick={() => turn(false)}
                  >
                    Edit reply
                  </button>
                </div>
              ) : (
                <form
                  autoComplete="off"
                  inert={live.busy}
                  onSubmit={async (event) => {
                    event.preventDefault();
                    if (await live.submit({ name, attending, party: count }))
                      turn(true);
                  }}
                >
                  <label className="replyField">
                    Your name
                    <input
                      type="text"
                      placeholder="Full name"
                      required
                      pattern={".*\\S.*"}
                      maxLength={90}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <fieldset>
                    <legend>Will you attend?</legend>
                    <div className="replyChoices">
                      {[true, false].map((yes) => (
                        <label
                          key={String(yes)}
                          className={yes === attending ? "chosen" : ""}
                        >
                          <input
                            className="sr-only"
                            name="attendance"
                            type="radio"
                            value={yes ? "yes" : "no"}
                            checked={attending === yes}
                            onChange={() => choose(yes)}
                          />
                          <span aria-hidden="true">
                            {yes === attending && (
                              <Check size={13} strokeWidth={3} />
                            )}
                          </span>
                          {yes ? "I’ll be there" : "Can’t attend"}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  {attending && limit > 1 && (
                    <div className="replyCount">
                      <span>
                        Guests <small>including you</small>
                      </span>
                      <div role="group" aria-label="Guests including you">
                        <button
                          type="button"
                          aria-label="Remove a guest"
                          disabled={count === 1}
                          onClick={() => setParty(count - 1)}
                        >
                          <Minus size={16} />
                        </button>
                        <output aria-label="Guest count">{count}</output>
                        <button
                          type="button"
                          aria-label="Add a guest"
                          disabled={count >= limit}
                          onClick={() => setParty(count + 1)}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                  <label className="replyField">
                    A note for the couple <small>(optional)</small>
                    <input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={180}
                      placeholder="With love…"
                    />
                  </label>
                  <button type="submit" className="replySubmit">
                    <Mail size={17} />
                    {live.live ? live.label : "Preview RSVP"}
                  </button>
                  <div className="replyNotice">
                    {live.live
                      ? live.hint
                      : "Demo only · Replies stay on this page"}
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </motion.div>
        <Envelope preview={preview} />
      </div>
    </section>
  );
}

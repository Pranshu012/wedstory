"use client";
import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, LockKeyhole } from "lucide-react";
import { catalogue, getDesign, cinematic } from "@/lib/catalogue";
import { weddingSchema, displayDate, zones } from "@/lib/content";
import { greetings, guestTime } from "@/lib/palace";
import { createDraft, drafts } from "@/lib/drafts";
import Image from "./site-image";
import { Logo } from "./ornament";

const titles = ["Who’s getting married?", "When and where?", "Your invitation"];
const steps = ["Couple", "Wedding", "Review"];
const initial = {
  first: "",
  second: "",
  date: "",
  time: "",
  venue: "",
  address: "",
  zone: "Asia/Kolkata",
  message:
    "With the blessings of our families, we invite you to celebrate our wedding with us.",
  blessing: "",
  reply: true,
};
export function Intake() {
  const params = useSearchParams(),
    router = useRouter();
  const [design, choose] = useState(
    () =>
      getDesign(params.get("design") || "") ||
      cinematic.find((d) => d.renderer === "rooftops") ||
      catalogue[0],
  );
  const [step, move] = useState(0),
    [entry, update] = useState(initial),
    [error, warn] = useState(""),
    [busy, lock] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const original = design.renderer === "original";
  const showReply = design.sections.includes("rsvp");
  const art =
    original || design.renderer === "rooftops"
      ? design.assets[0]
      : design.thumbnail;
  function go(i: number) {
    warn("");
    move(i);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function input(
    key: Exclude<keyof typeof initial, "reply">,
    label: string,
    placeholder: string,
    max: number,
    type = "text",
  ) {
    return (
      <label>
        {label}
        <input
          required
          type={type}
          name={key}
          maxLength={max}
          placeholder={placeholder}
          value={entry[key]}
          pattern={type === "text" ? ".*\\S.*" : undefined}
          onChange={(e) => {
            update({ ...entry, [key]: e.target.value });
            warn("");
          }}
        />
      </label>
    );
  }
  async function finish() {
    if (busy) return;
    if (step < 2) {
      go(step + 1);
      return;
    }
    if (!entry.message.trim()) {
      warn("Write a short invitation message to continue.");
      return;
    }
    const result = weddingSchema.safeParse({
      partner1: { name: entry.first },
      partner2: { name: entry.second },
      date: entry.date,
      timezone: entry.zone,
      message: entry.message,
      blessing: entry.blessing,
      events: [
        {
          title: "Wedding",
          date: entry.date,
          time: entry.time,
          venue: entry.venue,
          address: entry.address,
          map: "",
        },
      ],
      gallery: [],
      story: "",
      contact: "",
      language: design.languages[0],
      palette: 0,
      ...(design.renderer === "windowSeat" && { rooftops: { track: "none" } }),
      rsvp: { deadline: "", guestLimit: 2 },
      enabled: {
        story: false,
        gallery: false,
        countdown: design.sections.includes("countdown"),
        rsvp: showReply && entry.reply,
      },
    });
    if (!result.success) {
      warn(result.error.issues[0].message);
      return;
    }
    lock(true);
    try {
      const draft = createDraft(design, result.data);
      await drafts.save(draft);
      router.replace("/preview/" + design.slug + "?draft=" + draft.id);
    } catch {
      lock(false);
      warn(
        "This browser couldn’t save your invitation. Check available storage and try again.",
      );
    }
  }
  return (
    <main className="make">
      <header>
        <Logo />
        <Link href="/templates" className="link">
          All designs
        </Link>
      </header>
      <div className="makeGrid">
        <aside
          className={"makeArt make-" + design.renderer}
          aria-label="Invitation sketch"
        >
          <Image
            src={art}
            fill
            sizes="(min-width:800px) 48vw, 100vw"
            alt=""
            preload
          />
          <div>
            <small>THE WEDDING OF</small>
            <p
              className={
                entry.first.length + entry.second.length > 18 ? "longNames" : ""
              }
            >
              {entry.first.trim() || "Your name"} <em>&amp;</em>{" "}
              {entry.second.trim() || "Your partner"}
            </p>
            <span>{entry.date ? displayDate(entry.date) : design.name}</span>
          </div>
        </aside>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void finish();
          }}
          onInvalid={() => warn("Complete the highlighted field to continue.")}
        >
          <ol aria-label="Invitation progress">
            {steps.map((label, i) => (
              <li key={label} aria-current={i === step ? "step" : undefined}>
                <button
                  type="button"
                  disabled={busy || i >= step}
                  onClick={() => go(i)}
                >
                  <span>{step > i ? <Check size={15} /> : i + 1}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
          <h1 tabIndex={-1} ref={title}>
            {titles[step]}
          </h1>
          {step === 0 && (
            <>
              <p>
                Start with the essentials. You can add family, photos and more
                ceremonies after your first preview.
              </p>
              <label>
                Invitation design
                <select
                  value={design.slug}
                  onChange={(e) => choose(getDesign(e.target.value)!)}
                >
                  {[
                    ...cinematic,
                    ...catalogue.filter((d) => !cinematic.includes(d)),
                  ].map((d) => (
                    <option key={d.id} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              {original && (
                <p>
                  For this design, enter the groom first and the bride second.
                </p>
              )}
              {design.renderer === "classic" && (
                <p>
                  For this design, enter the bride first and the groom second.
                </p>
              )}
              {input(
                "first",
                "First partner’s name",
                "Name as it should appear",
                35,
              )}
              {input("second", "Second partner’s name", "Partner’s name", 35)}
            </>
          )}
          {step === 1 && (
            <>
              <p>
                Use the local start time of the wedding ceremony. Guests can
                open directions using the address below.
              </p>
              <div className="makePair">
                {input("date", "Wedding date", "", 10, "date")}
                {input("time", "Start time", "", 5, "time")}
              </div>
              <label>
                Time zone
                <select
                  value={entry.zone}
                  onChange={(e) => update({ ...entry, zone: e.target.value })}
                >
                  {zones.map((z) => (
                    <option key={z} value={z}>
                      {z.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
              {input("venue", "Venue", "Hall or venue name", 100)}
              {input("address", "Address", "Street, city and postcode", 240)}
            </>
          )}
          {step === 2 && (
            <>
              <p>
                Check your details before creating a private draft. Choose
                Continue editing in your preview to add the finishing touches.
              </p>
              <div className="makeReview">
                <button type="button" onClick={() => go(0)}>
                  <span>
                    {entry.first} &amp; {entry.second}
                    <small>{design.name}</small>
                  </span>
                  <u>Edit couple</u>
                </button>
                <button type="button" onClick={() => go(1)}>
                  <span>
                    {displayDate(entry.date)} · {guestTime(entry.time)}
                    <small>
                      {entry.venue} · {entry.address} · {entry.zone}
                    </small>
                  </span>
                  <u>Edit event</u>
                </button>
              </div>
              <label>
                Invitation message
                <textarea
                  rows={3}
                  required
                  value={entry.message}
                  maxLength={600}
                  onChange={(e) => {
                    update({ ...entry, message: e.target.value });
                    warn("");
                  }}
                />
              </label>
              <label>
                Welcome
                <select
                  value={entry.blessing}
                  onChange={(e) =>
                    update({ ...entry, blessing: e.target.value })
                  }
                >
                  <option value="">No blessing</option>
                  {Object.entries(greetings).map(([k, v]) => (
                    <option value={v} key={k}>
                      {k} · {v}
                    </option>
                  ))}
                </select>
              </label>
              {showReply && (
                <label className="makeReply">
                  <input
                    type="checkbox"
                    checked={entry.reply}
                    onChange={(e) =>
                      update({ ...entry, reply: e.target.checked })
                    }
                  />
                  Include RSVP preview
                </label>
              )}
            </>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="makeNav">
            {step > 0 && (
              <button
                type="button"
                className="link"
                disabled={busy}
                onClick={() => go(step - 1)}
              >
                <ChevronLeft size={16} />
                Back
              </button>
            )}
            <button className="btn" type="submit" disabled={busy}>
              {busy
                ? "Saving…"
                : ["Wedding details", "Review invitation", "Create & preview"][
                    step
                  ]}
              <ArrowRight size={18} />
            </button>
          </div>
          <small className="makePrivacy">
            <LockKeyhole size={14} />
            Your draft stays in this browser. Nothing is sent to guests.
          </small>
        </form>
      </div>
    </main>
  );
}

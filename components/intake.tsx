"use client";
import { readCouple, count } from "./market";
import { api } from "@/lib/owner";
import { ContactFields } from "./contact-fields";
import { contactsSchema, type Contact } from "@/lib/contacts";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { editFor } from "@/lib/showroom";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, LockKeyhole } from "lucide-react";
import { catalogue, getDesign } from "@/lib/catalogue";
import { weddingSchema, displayDate, zones, zoneLabel } from "@/lib/content";
import { greetings, guestTime } from "@/lib/palace";
import { createDraft, drafts } from "@/lib/drafts";
import { Cover } from "./invitation/covers";
import { Device } from "./invitation/viewer";
import { Modal } from "./dialog";
import type { WeddingContent } from "@/lib/content";
import { Logo } from "./ornament";

const titles = [
  "Who’s getting married?",
  "When and where?",
  "How will you invite guests?",
];
const steps = ["Names", "Wedding", "Message"];
const guidance: Record<string, string> = {
  first: "Add the first partner’s name.",
  second: "Add the second partner’s name.",
  date: "Choose the wedding date.",
  time: "Choose a start time.",
  venue: "Enter the venue name.",
  address: "Add the address for directions.",
  message: "Write a short invitation message.",
};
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
function formatCustomBlessing(raw: string, wrap: boolean) {
  const clean = raw.trim();
  if (!clean) return "";
  if (!wrap) return clean;
  const inner = clean
    .replace(/^(\|{1,2}|॥)+\s*/, "")
    .replace(/\s*(\|{1,2}|॥)+$/, "")
    .trim();
  return inner ? `॥ ${inner} ॥` : "";
}
const intakeDraftSchema = z.object({
  step: z.number().int().min(0).max(2),
  entry: z.object({
    first: z.string(),
    second: z.string(),
    date: z.string(),
    time: z.string(),
    venue: z.string(),
    address: z.string(),
    zone: z.string(),
    message: z.string(),
    blessing: z.string(),
    reply: z.boolean(),
  }),
  contacts: contactsSchema,
  custom: z.boolean(),
  ownBlessing: z.string(),
  wrapDanda: z.boolean(),
});
function hasProgress(
  entry: typeof initial,
  contacts: Contact[],
  ownBlessing: string,
) {
  return Boolean(
    entry.first ||
    entry.second ||
    entry.date ||
    entry.time ||
    entry.venue ||
    entry.address ||
    entry.blessing ||
    entry.message !== initial.message ||
    entry.zone !== initial.zone ||
    entry.reply !== initial.reply ||
    contacts.length ||
    ownBlessing,
  );
}
export function Intake({
  business,
}: {
  business?: {
    slug: string;
    save: (draft: import("@/lib/delivery").Snapshot) => Promise<void>;
    back: () => void;
  };
} = {}) {
  const params = useSearchParams(),
    router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [custom, setCustom] = useState(false);
  const [ownBlessing, setOwnBlessing] = useState("");
  const [wrapDanda, setWrapDanda] = useState(true);
  const requested = getDesign(business?.slug || params.get("design") || "");
  const compare = !requested;
  const edit =
    params.get("edit") === "saved" ? "saved" : editFor(params.get("edit"))?.key;
  const storageKey = business ? "" : "vowra-intake:session";
  const [design, choose] = useState(requested ?? catalogue[0]);
  const [step, move] = useState(0),
    [entry, update] = useState(initial),
    [editing, setEditing] = useState(false),
    [invalid, flag] = useState(""),
    [error, warn] = useState(""),
    [busy, lock] = useState(false);
  const [restored, setRestored] = useState(false);
  const hydrated = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      const couple = readCouple();
      if (couple && !saved)
        update({
          ...initial,
          first: couple.first,
          second: couple.second,
          date: couple.date,
        });
      if (saved) {
        const parsed = intakeDraftSchema.safeParse(JSON.parse(saved));
        if (parsed.success) {
          const data = parsed.data;
          const progress = hasProgress(
            data.entry,
            data.contacts,
            data.ownBlessing,
          );
          if (
            couple &&
            (!progress ||
              (!data.entry.venue &&
                !data.entry.time &&
                !data.entry.address &&
                !data.contacts.length &&
                !data.ownBlessing &&
                data.entry.message === initial.message &&
                !data.entry.blessing))
          ) {
            update({ ...initial, ...couple });
          } else if (progress) {
            update(data.entry);
            setContacts(data.contacts);
            setCustom(data.custom);
            setOwnBlessing(data.ownBlessing);
            setWrapDanda(data.wrapDanda);
            move(Math.min(data.step, compare ? 1 : 2));
            setRestored(true);
          }
        }
      }
    } catch {
      // Ignore unavailable or invalid browser storage.
    }
    hydrated.current = true;
  }, [storageKey, compare]);
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      if (!hasProgress(entry, contacts, ownBlessing) && step === 0) {
        window.sessionStorage.removeItem(storageKey);
        return;
      }
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          step,
          entry,
          contacts,
          custom,
          ownBlessing,
          wrapDanda,
        }),
      );
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [storageKey, step, entry, contacts, custom, ownBlessing, wrapDanda]);
  const original = design.renderer === "original";
  const showReply = design.sections.includes("rsvp");
  const [expanded, expand] = useState(false);
  const formattedOwnBlessing = formatCustomBlessing(ownBlessing, wrapDanda);
  const blessingField = (
    <>
      <label>
        Blessing (optional)
        <select
          value={custom ? "custom" : entry.blessing}
          onChange={(event) => {
            const choice = event.target.value;
            setCustom(choice === "custom");
            update({
              ...entry,
              blessing: choice === "custom" ? formattedOwnBlessing : choice,
            });
          }}
        >
          <option value="">No blessing</option>
          <option value="custom">Write your own blessing</option>
          {Object.entries(greetings).map(([label, value]) => (
            <option value={value} key={label}>
              {label} · {value}
            </option>
          ))}
        </select>
      </label>
      {custom && (
        <div className="makeCustomBlessing">
          <div className="makeBlessingHead">
            <label htmlFor="custom-blessing">Custom blessing</label>
            <label className="makeReply makeWrapToggle">
              <input
                type="checkbox"
                checked={wrapDanda}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setWrapDanda(checked);
                  if (custom || ownBlessing.trim()) {
                    update({
                      ...entry,
                      blessing: formatCustomBlessing(ownBlessing, checked),
                    });
                  }
                }}
              />
              Show inside ॥ … ॥
            </label>
          </div>
          <input
            id="custom-blessing"
            type="text"
            maxLength={wrapDanda ? 176 : 180}
            placeholder="Type your blessing (shown inside ॥ … ॥)"
            value={ownBlessing}
            onChange={(event) => {
              const next = event.target.value;
              setOwnBlessing(next);
              const hasText = Boolean(next.trim());
              setCustom(true);
              update({
                ...entry,
                blessing: hasText ? formatCustomBlessing(next, wrapDanda) : "",
              });
            }}
          />
          {(ownBlessing.length > 0 || formattedOwnBlessing) && (
            <small>
              {ownBlessing.length} / {wrapDanda ? 176 : 180}
              {formattedOwnBlessing
                ? ` · Preview: ${formattedOwnBlessing}`
                : ""}
            </small>
          )}
        </div>
      )}
    </>
  );
  function go(i: number, edit = false) {
    flag("");
    setEditing(edit);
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
    const picker = type === "date" || type === "time";
    return (
      <label>
        {label}
        <span className={picker ? "pickerInput" : undefined}>
          <input
            aria-invalid={invalid === key}
            aria-describedby={invalid === key ? "intake-error" : undefined}
            enterKeyHint={
              key === "second" || key === "address" ? "done" : "next"
            }
            required
            type={type}
            name={key}
            maxLength={max}
            placeholder={placeholder}
            value={entry[key]}
            pattern={type === "text" ? ".*\\S.*" : undefined}
            onChange={(e) => {
              update({ ...entry, [key]: e.target.value });
              if (invalid === key) flag("");
              warn("");
            }}
          />
          {picker && !entry[key] && (
            <span aria-hidden="true">
              {type === "date" ? "Pick date" : "Pick time"}
            </span>
          )}
        </span>
        {invalid === key && (
          <span className="error" id="intake-error" role="alert">
            {guidance[key]}
          </span>
        )}
      </label>
    );
  }
  const details: WeddingContent = {
    partner1: { name: entry.first },
    partner2: { name: entry.second },
    date: entry.date,
    timezone: zones.find((z) => z === entry.zone) ?? "Asia/Kolkata",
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
    contacts,
    language: design.languages[0],
    palette: 0,
    ...((design.renderer === "cinema" ||
      design.renderer === "ocean" ||
      design.renderer === "wild" ||
      design.renderer === "sun" ||
      design.renderer === "rain" ||
      design.renderer === "lake" ||
      design.renderer === "stationery" ||
      design.renderer === "bells" ||
      design.renderer === "garba" ||
      design.renderer === "baraat" ||
      design.renderer === "jasmine" ||
      design.renderer === "ivory" ||
      design.renderer === "tide" ||
      design.renderer === "windowSeat") && {
      rooftops: { track: "none" },
    }),
    rsvp: { deadline: "", guestLimit: 2 },
    enabled: {
      story: false,
      gallery: false,
      countdown: design.sections.includes("countdown"),
      rsvp: showReply && entry.reply,
    },
  };
  const live = {
    ...details,
    partner1: { name: entry.first.trim() || "Your name" },
    partner2: { name: entry.second.trim() || "Your partner" },
  };
  const preview =
    step === 0 || !entry.date || !entry.time ? (
      <div className="personalArt">
        <Cover design={design} data={live} />
      </div>
    ) : (
      <Device
        design={design}
        data={{
          ...live,
          events: [
            {
              ...live.events[0],
              time: entry.time,
              venue: entry.venue || "Your venue",
              address: entry.address || "Your address",
            },
          ],
        }}
        editor
        step={step === 1 ? 2 : 1}
        key={step}
      />
    );
  async function finish() {
    if (busy) return;
    if (step < (compare ? 1 : 2)) {
      go(editing ? 2 : step + 1);
      return;
    }
    const result = weddingSchema.safeParse(details);
    if (!result.success) {
      warn(result.error.issues[0].message);
      return;
    }
    lock(true);
    try {
      if (business) {
        await business.save({
          slug: design.slug,
          version: design.version,
          data: result.data,
        });
        return;
      }
      const draft = createDraft(design, result.data);
      await drafts.save(compare ? { ...draft, compareFirst: true } : draft);
      count("Details completed", compare ? "" : design.slug);
      router.replace(
        compare
          ? "/compare?draft=" + draft.id + (edit ? "&edit=" + edit : "")
          : "/create/" + design.slug + "?draft=" + draft.id + "&review=1",
      );
    } catch (err) {
      lock(false);
      if (business) {
        warn(err instanceof Error ? err.message : "Could not save.");
        return;
      }
      warn(
        "This browser couldn’t save your invitation. Check available storage and try again.",
      );
    }
  }
  return (
    <main className="make">
      <header>
        <Logo />
        {business ? (
          <button onClick={business.back} className="link">
            All designs
          </button>
        ) : (
          <Link href="/templates" className="link">
            All designs
          </Link>
        )}
      </header>
      <div className="makeGrid">
        <aside className="journeyPreview" aria-label="Live invitation preview">
          <div className="journeyStage" inert>
            {preview}
          </div>
          <button
            type="button"
            onClick={() => expand(true)}
            className="journeyCaption"
          >
            <small>Live preview · {design.name}</small>
            <strong>
              {step === 0
                ? live.partner1.name + " & " + live.partner2.name
                : step === 1
                  ? [
                      entry.date && displayDate(entry.date),
                      entry.time && guestTime(entry.time),
                      entry.venue,
                      entry.address,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Your ceremony"
                  : entry.blessing || entry.message}
            </strong>
            <u>Expand preview</u>
          </button>
        </aside>
        {expanded && (
          <Modal
            label="Live preview"
            style="demoModal mobileStudio"
            close={() => expand(false)}
          >
            <div className="intakeExpanded">{preview}</div>
          </Modal>
        )}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const problem = Array.from(
              e.currentTarget.querySelectorAll<
                HTMLInputElement | HTMLTextAreaElement
              >("[required]"),
            ).find((field) => !field.validity.valid || !field.value.trim());
            if (problem) {
              flag(problem.name);
              problem.focus();
              return;
            }
            if (step === 1) {
              const issue = contactsSchema.safeParse(contacts).error?.issues[0];
              if (issue) {
                const name = "contacts." + issue.path.join(".");
                flag(name);
                e.currentTarget
                  .querySelector<HTMLInputElement>('input[name="' + name + '"]')
                  ?.focus();
                return;
              }
            }
            void finish();
          }}
        >
          <small className="journeyHint">
            Step {step + 1} of {compare ? 2 : 3} ·{" "}
            {step === 0
              ? "Next: wedding details"
              : compare
                ? "Next: choose a design"
                : step === 1
                  ? "Next: invitation message"
                  : business
                    ? "Next: private draft"
                    : "Next: review & personalise"}
          </small>
          <ol aria-label="Invitation progress">
            {(compare ? ["Your names", "Wedding details"] : steps).map(
              (label, i) => (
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
              ),
            )}
          </ol>
          <h1 tabIndex={-1} ref={title}>
            {titles[step]}
          </h1>
          {restored && (
            <p className="makePrivacy makeRestored" role="status">
              <span>Your earlier details were restored.</span>
              <button
                type="button"
                className="link"
                onClick={() => {
                  update(initial);
                  setContacts([]);
                  setCustom(false);
                  setOwnBlessing("");
                  setWrapDanda(true);
                  setRestored(false);
                  setEditing(false);
                  try {
                    window.sessionStorage.removeItem(storageKey);
                  } catch {
                    // Ignore storage cleanup errors.
                  }
                  go(0);
                }}
              >
                Start over
              </button>
            </p>
          )}
          {step === 0 && (
            <>
              <p>
                {compare
                  ? "We’ll use these names on every design. For Palace Garden, enter the groom first."
                  : original
                    ? "Enter the groom’s name first, then the bride’s."
                    : design.renderer === "classic"
                      ? "Enter the bride’s name first, then the groom’s."
                      : "Use the names you want on your invitation."}
              </p>
              {!compare && !business && (
                <div className="chosenArt">
                  <label>
                    Invitation design
                    <select
                      value={design.slug}
                      onChange={(e) => choose(getDesign(e.target.value)!)}
                    >
                      {catalogue.map((d) => (
                        <option key={d.id} value={d.slug}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              {input(
                "first",
                "First partner’s name",
                original ? "e.g. Rohan" : "e.g. Aditi",
                35,
              )}
              {input(
                "second",
                "Second partner’s name",
                original ? "e.g. Aditi" : "e.g. Rohan",
                35,
              )}
            </>
          )}
          {step === 1 && (
            <>
              <p>Start with the wedding. Add other ceremonies later.</p>
              <div className="makePair">
                {input("date", "Wedding date", "", 10, "date")}
                {input("time", "Start time", "", 5, "time")}
              </div>
              <details>
                <summary>Time zone · {zoneLabel(entry.zone)}</summary>
                <label>
                  Time zone
                  <select
                    value={entry.zone}
                    onChange={(e) => update({ ...entry, zone: e.target.value })}
                  >
                    {zones.map((z) => (
                      <option key={z} value={z}>
                        {zoneLabel(z)}
                      </option>
                    ))}
                  </select>
                </label>
              </details>
              {input("venue", "Venue", "Hall or venue name", 100)}
              {input("address", "Address", "Street, city and postcode", 240)}
              {compare && blessingField}
              <details open={!!contacts.length}>
                <summary>Guest contacts · optional</summary>
                <ContactFields
                  value={contacts}
                  onChange={setContacts}
                  showErrors={invalid.startsWith("contacts.")}
                />
              </details>
            </>
          )}
          {step === 2 && (
            <>
              <div className="makeReview">
                <button type="button" onClick={() => go(0, true)}>
                  <span>
                    {entry.first} &amp; {entry.second}
                    <small>{design.name}</small>
                  </span>
                  <u>Edit couple</u>
                </button>
                <button type="button" onClick={() => go(1, true)}>
                  <span>
                    {displayDate(entry.date)} · {guestTime(entry.time)}
                    <small>
                      {entry.venue} · {entry.address} · {zoneLabel(entry.zone)}
                      {contacts.map((c, i) => (
                        <span key={i}>
                          <br />
                          {c.name} · {c.phone}
                        </span>
                      ))}
                    </small>
                  </span>
                  <u>Edit event</u>
                </button>
              </div>
              <label>
                Invitation message
                <textarea
                  rows={3}
                  name="message"
                  aria-invalid={invalid === "message"}
                  aria-describedby={
                    invalid === "message" ? "intake-error" : undefined
                  }
                  required
                  value={entry.message}
                  maxLength={600}
                  onChange={(e) => {
                    update({ ...entry, message: e.target.value });
                    flag("");
                    warn("");
                  }}
                />
                {invalid === "message" && (
                  <span className="error" id="intake-error" role="alert">
                    {guidance.message}
                  </span>
                )}
              </label>
              {blessingField}
              {showReply && (
                <label className="makeReply">
                  <input
                    type="checkbox"
                    checked={entry.reply}
                    onChange={(e) =>
                      update({ ...entry, reply: e.target.checked })
                    }
                  />
                  {api
                    ? "Collect guest RSVPs after publishing"
                    : "Include RSVP preview"}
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
            {step > 0 && !editing && (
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
                : editing
                  ? "Back to review"
                  : compare && step === 1
                    ? "Continue"
                    : [
                        "Continue",
                        "Continue",
                        business
                          ? "Create private draft"
                          : "Review & personalise",
                      ][step]}
              <ArrowRight size={18} />
            </button>
          </div>
          <small className="makePrivacy">
            <LockKeyhole size={14} />
            {business
              ? "Save a private draft to your partner account. Publish only after approval."
              : compare
                ? "Saved privately in this browser. You can edit these details later."
                : step === 2
                  ? "Next, choose sections, photos and music. Your draft stays in this browser."
                  : "Your preview is private. Nothing is sent to guests."}
          </small>
        </form>
      </div>
    </main>
  );
}

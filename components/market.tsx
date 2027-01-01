"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { drafts } from "@/lib/drafts";
import { useRouter } from "next/navigation";
import { bands, bandFor, packages, rupees, type Band } from "@/lib/brand";
import { api } from "@/lib/owner";
import { catalogue, sample, type Design } from "@/lib/catalogue";
import { thumbPath } from "@/lib/thumbs";
import Image from "./site-image";
type Couple = { first: string; second: string; date: string };
const key = "bf.try.v1";
function read() {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}
function watch(cb: () => void) {
  window.addEventListener(key, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(key, cb);
    window.removeEventListener("storage", cb);
  };
}
export function readCouple(raw = read()): Couple | undefined {
  try {
    const c = JSON.parse(raw);
    if (
      [c.first, c.second].every(
        (x) => typeof x === "string" && x.trim() && x.length <= 35,
      ) &&
      /^\d{4}-\d\d-\d\d$/.test(c.date) &&
      Number.isFinite(Date.parse(c.date))
    )
      return c;
  } catch {}
}
export function useCouple() {
  return readCouple(useSyncExternalStore(watch, read, () => ""));
}
export function trySample(d: Design, c?: Couple) {
  const s = sample(d);
  if (!c) return s;
  const delta = Date.parse(c.date) - Date.parse(s.date);
  s.partner1.name = c.first;
  s.partner2.name = c.second;
  s.date = c.date;
  for (const e of s.events)
    e.date = new Date(Date.parse(e.date) + delta).toISOString().slice(0, 10);
  return s;
}
export async function call(body: object) {
  const res = await fetch(api + "/market", {
    method: "POST",
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error();
  return res.json();
}
export function count(event: string, slug = "") {
  if (
    api &&
    navigator.doNotTrack !== "1" &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  )
    void call({ action: "count", event, slug }).catch(() => {});
}
export function VisitCount({
  event,
  slug = "",
}: {
  event: string;
  slug?: string;
}) {
  useEffect(() => {
    count(event, slug);
  }, [event, slug]);
  return null;
}
let prices: Promise<Record<Band, number>> | undefined;
let until = 0;
export function usePrices() {
  const [values, set] = useState<Record<Band, number> | undefined>();
  useEffect(() => {
    if (!api) return;
    let active = true;
    if (!prices || until < Date.now()) {
      until = Date.now() + 60000;
      prices = call({ action: "prices" });
    }
    prices!
      .then((p) => {
        if (active && bands.every((b) => Number.isInteger(p[b]))) set(p);
      })
      .catch(() => {
        prices = undefined;
      });
    return () => {
      active = false;
    };
  }, []);
  return values;
}
export function Price({
  id,
  compact = false,
}: {
  id: string;
  compact?: boolean;
}) {
  const band = bandFor(id);
  const values = usePrices();
  const amount = api
    ? values?.[band]
    : packages.find((p) => p.name === band)?.price;
  return (
    <span className="bfPrice">
      {!compact && band + " · "}
      {amount ? rupees(amount) : "Price at review"}
    </span>
  );
}
function Resume() {
  const [last, setLast] = useState<string>();
  useEffect(() => {
    void drafts
      .all()
      .then((list) => {
        const d = list[0];
        if (d) setLast(d.data.partner1.name + " & " + d.data.partner2.name);
      })
      .catch(() => {});
  }, []);
  return last ? (
    <Link className="link bfLast" href="/dashboard">
      Continue your saved invitation · {last} →
    </Link>
  ) : null;
}
export function TryNames() {
  const c = useCouple(),
    router = useRouter();
  const [editing, edit] = useState(false),
    [error, warn] = useState(false);
  return (
    <section id="personal" className="bfTry wrap">
      <VisitCount event="Home" />
      <div>
        <div className="eyebrow">Free personalised preview</div>
        <h2>
          {c && !editing ? (
            <>
              {c.first} <i>&amp;</i> {c.second}
            </>
          ) : (
            <>
              See your names <i>in every design</i>
            </>
          )}
        </h2>
        <p>
          Saved on this browser. Other details stay as samples until you add
          yours.
        </p>
        <Resume />
      </div>
      {c && !editing ? (
        <div className="bfResume">
          <Link className="btn" href="/templates">
            Continue exploring →
          </Link>
          <button onClick={() => edit(true)}>Edit details</button>
          <button
            onClick={() => {
              localStorage.removeItem(key);
              window.dispatchEvent(new Event(key));
            }}
          >
            Clear
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(
              [...new FormData(e.currentTarget)].map(([k, v]) => [
                k,
                String(v).trim(),
              ]),
            );
            const val = JSON.stringify(data);
            try {
              if (!readCouple(val)) throw Error();
              localStorage.setItem(key, val);
              window.dispatchEvent(new Event(key));
              count("Personalised");
              edit(false);
              router.push("/templates");
            } catch {
              warn(true);
            }
          }}
        >
          <label>
            Your name
            <input
              required
              name="first"
              maxLength={35}
              pattern=".*\S.*"
              defaultValue={c?.first}
              placeholder="Riya"
            />
          </label>
          <label>
            Partner’s name
            <input
              required
              name="second"
              maxLength={35}
              pattern=".*\S.*"
              defaultValue={c?.second}
              placeholder="Aarav"
            />
          </label>
          <label>
            Wedding date
            <input
              required
              type="date"
              min="1900-01-01"
              max="9998-12-31"
              name="date"
              defaultValue={c?.date}
            />
          </label>
          <button className="btn">Show our invitations →</button>
          {error && (
            <span role="alert">
              Check your details and allow browser storage.
            </span>
          )}
        </form>
      )}
    </section>
  );
}
export function Plans() {
  return (
    <section className="wrap bfPlans">
      <div className="bfBands">
        {bands.map((b, i) => {
          const p = packages[i],
            d = catalogue.find((d) => d.id === p.cover)!;
          return (
            <Link
              key={b}
              href={"/templates?price=" + b}
              className={"bfBand bf" + b}
            >
              <Image
                alt=""
                width={500}
                height={270}
                sizes="(max-width:700px) 90vw, 30vw"
                src={thumbPath(d.listing?.image ?? d.thumbnail)}
              />
              <div>
                {i === 1 && <small>Studio pick</small>}
                <h2>{b}</h2>
                <Price compact id={d.id} />
                <p>{p.description}</p>
                <strong>Explore {b} →</strong>
              </div>
            </Link>
          );
        })}
        <Link className="bfBand bfCustom" href="/custom">
          <Image
            alt=""
            width={500}
            height={270}
            sizes="(max-width:700px) 90vw, 26vw"
            src="/art/hands.webp"
          />
          <div>
            <h2>Custom Design</h2>
            <span className="bfPrice">By quote</span>
            <p>
              Commission an exclusive invitation with original artwork and
              animation inspired by your story.
            </p>
            <strong>Request a free quote →</strong>
          </div>
        </Link>
      </div>
      <h2>
        Every design <i>includes</i>
      </h2>
      <p>
        Music, photos, ceremony details, directions, guest RSVP tracking, a
        shareable link, a printable QR code and edits after publishing. One
        payment per invitation.
      </p>
      <Questions />
    </section>
  );
}
export function Questions() {
  return (
    <div className="bfQuestions">
      {[
        [
          "Can we try it together?",
          "Try every design for free. Save favourites with the heart. From a personalised quick view, share a 24-hour sample with family.",
        ],
        [
          "How do we pay?",
          "Choose a design, review the amount and request activation. The studio contacts you to arrange offline payment. Keep the reference and return to My Projects in this browser to check activation. You decide when to publish.",
        ],
        [
          "Can we change the details later?",
          "Yes. Open My Projects on the same browser, edit your invitation and publish changes to the same link. Keep your browser data until you’ve saved a backup.",
        ],
        [
          "Do guests need an app?",
          "No. Send your link on WhatsApp or print the QR code. Guests can open it in a browser. Keep your private RSVP dashboard link for yourself.",
        ],
        [
          "How long will it stay online?",
          "There is no automatic renewal. Confirm your required hosting dates with the studio before paying. You can disable your guest link from your project.",
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function Family({ d, c }: { d: Design; c: Couple }) {
  const [url, set] = useState(""),
    [note, say] = useState("");
  if (!api) return null;
  return (
    <details className="bfFamily">
      <summary>Ask family · 24-hour preview</summary>
      <p>
        Anyone with the link can see both names, your date and this design with
        sample details. Share with permission. No personal photos or guest
        replies.
      </p>
      {url ? (
        <input
          aria-label="Family preview link"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      ) : (
        <button
          className="link"
          disabled={note === "Creating…"}
          onClick={async () => {
            say("Creating…");
            try {
              const { id } = await call({
                action: "share",
                first: c.first,
                second: c.second,
                date: c.date,
                slug: d.slug,
                consent: true,
              });
              const link = new URL(location.href);
              link.pathname =
                link.pathname
                  .replace(/\/(templates|compare|preview)(\/.*)?$/, "/")
                  .replace(/\/?$/, "/") +
                "preview/" +
                d.slug +
                "/";
              link.search = "";
              link.hash = "family=" + id;
              set(link.href);
              say("Select the link to copy.");
              await navigator.clipboard
                ?.writeText(link.href)
                .then(() => say("Link copied"))
                .catch(() => {});
            } catch {
              say("Could not create link. Try again.");
            }
          }}
        >
          I have permission · Create link
        </button>
      )}
      <span role="status">{note}</span>
    </details>
  );
}
export function useFamily(slug: string) {
  const [family, set] = useState<Couple | null | undefined>();
  useEffect(() => {
    const id = new URLSearchParams(location.hash.slice(1)).get("family");
    if (!id || !api) return;
    let active = true;
    call({ action: "read", id })
      .then((c) => {
        if (active) set(c.slug === slug ? c : null);
      })
      .catch(() => {
        if (active) set(null);
      });
    return () => {
      active = false;
    };
  }, [slug]);
  return family;
}
export function CustomLink() {
  return (
    <Link className="bfBespoke" href="/custom">
      <div>
        <small>Custom design · By quote</small>
        <h2>An invitation only you could send.</h2>
        <p>Commission original artwork and animation inspired by your story.</p>
      </div>
      <strong>Request a free quote →</strong>
    </Link>
  );
}

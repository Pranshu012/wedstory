import { packages, rupees } from "@/lib/brand";
import { MoveRight, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import Image from "@/components/site-image";
import { Lotus } from "./ornament";
export function Steps() {
  return (
    <section className="steps">
      <div className="wrap section split">
        <div className="stepImage">
          <Image
            alt="Newlyweds holding hands, with intricate mehendi and wedding embroidery"
            src="/art/hands.webp"
            fill
            sizes="(max-width:740px) 90vw, 45vw"
          />
        </div>
        <div>
          <div className="eyebrow">How it works</div>
          <h2>
            From your first look
            <br />
            to the <i>last dance.</i>
          </h2>
          {[
            [
              "Discover your design",
              "Try the opening on your phone, from a pair of palace doors to a drift of petals.",
            ],
            [
              "Make it yours",
              "Add your photos, words and ceremony details. See each change as you type.",
            ],
            [
              "Review your invitation",
              "Check the maps and timings in your phone preview. Return to My Projects on this device to keep editing.",
            ],
          ].map(([title, text], i) => (
            <div className="step" key={title}>
              <span>0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Benefits() {
  return (
    <section className="wrap section split benefits">
      <div>
        <div className="eyebrow">Inside your invitation</div>
        <h2>
          One place for <i>every moment.</i>
        </h2>
        <p>
          Open the invitation and watch your wedding website unfold. Guests can
          follow each ceremony, find directions and try the RSVP form.
        </p>
        <p>
          Live replies, WhatsApp sharing and matching wedding stationery are
          planned for launch.
        </p>
        <Link className="link" href="/templates">
          Discover the designs <MoveRight size={20} />
        </Link>
      </div>
      <div className="stepImage">
        <Image
          src="/art/night.webp"
          fill
          alt="A lakeside palace glowing at dusk"
          sizes="(max-width:740px) 90vw, 45vw"
        />
      </div>
    </section>
  );
}
export function Prices({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <div className="prices">
        {packages.map((p) => (
          <article key={p.name}>
            {!compact && (
              <div className="packageArt">
                <Image
                  src={p.art}
                  fill
                  sizes="(max-width:740px) 90vw, 360px"
                  alt=""
                />
              </div>
            )}
            <h3>{p.name}</h3>
            <div className="amount">
              {rupees(p.price)}
              <small>{"from" in p ? " onwards" : " one-time"}</small>
            </div>
            <p>{p.description}</p>
            {!compact && (
              <ul>
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={15} />
                    {f}
                  </li>
                ))}
              </ul>
            )}
            <Link className="link" href={p.url}>
              {p.action} <ArrowUpRight size={16} />
            </Link>
          </article>
        ))}
      </div>
      <p className="notice">
        Prices are provisional. Demos and drafts are free. Checkout, publishing
        and bespoke commissions are planned for launch.
      </p>
    </>
  );
}
export function Finale() {
  return (
    <section className="finale">
      <Lotus />
      <h2>
        Invite them into <i>your story.</i>
      </h2>
      <Link href="/templates" className="btn">
        Explore invitations <MoveRight size={20} />
      </Link>
    </section>
  );
}
export function Intro({
  title,
  sub,
  kicker,
}: {
  title: string;
  sub?: string;
  kicker?: string;
}) {
  return (
    <div className="intro wrap">
      {kicker && <div className="eyebrow">{kicker}</div>}
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}
export function FAQ({ items }: { items: string[][] }) {
  return (
    <div className="faq">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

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
            Your invitation in <i>three steps</i>
          </h2>
          {[
            [
              "Choose a design",
              "Open a live preview to see what your guests will experience.",
            ],
            [
              "Make it yours",
              "Start with your names, date and venue. Add photos and more ceremonies whenever you like.",
            ],
            [
              "Review your invitation",
              "Check the times and directions. Your draft stays in My Projects in this browser.",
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
export function Prices() {
  const signature = packages[1];
  return (
    <div className="signaturePlan">
      <div className="signatureImage">
        <Image
          src="/art/listing-palace.webp"
          fill
          sizes="(max-width:740px) 90vw, 520px"
          alt="Illustrated palace courtyard"
        />
      </div>
      <div className="signatureCopy">
        <h2>{signature.name}</h2>
        <div className="amount">
          {rupees(signature.price)} <small>planned one-time price</small>
        </div>
        <ul>
          {[
            "Five illustrated invitation designs",
            "Wedding details, photos and music",
            "Ceremony schedules and venue directions",
            "Local drafts and mobile preview",
          ].map((feature) => (
            <li key={feature}>
              <Check size={16} aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
        <p>
          Explore any design and save a draft for free. Checkout and invitation
          publishing are planned.
        </p>
        <Link className="btn" href="/templates">
          Explore Signature <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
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

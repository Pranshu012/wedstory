import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import Image from "../site-image";
import { api } from "@/lib/owner";
import { rupees, wholesaleRates } from "@/lib/brand";
import { catalogue } from "@/lib/catalogue";
import type { Pricing } from "@/lib/partners";

export function Rates({
  tiers,
  paid = 0,
}: {
  tiers: Pricing["tiers"];
  paid?: number;
}) {
  return (
    <ol className="psRates">
      {tiers.map(({ from, price }, i) => {
        const next = tiers[i + 1]?.from;
        return (
          <li
            key={from}
            aria-current={
              paid + 1 >= from && (!next || paid + 1 < next)
                ? "step"
                : undefined
            }
          >
            <span>
              {next ? from + "–" + (next - 1) : from + "+"} invitations
            </span>
            <strong>
              {rupees(price)} <small>each</small>
            </strong>
          </li>
        );
      })}
    </ol>
  );
}
export function Landing({
  tiers = wholesaleRates,
  auth,
}: {
  tiers?: Pricing["tiers"];
  auth: (register: boolean) => void;
}) {
  const [sales, set] = useState(10),
    [amount, price] = useState(1499);
  const cost = tiers.reduce(
    (n, t, i) =>
      n +
      Math.max(
        0,
        Math.min(sales + 1, tiers[i + 1]?.from ?? sales + 1) - t.from,
      ) *
        t.price,
    0,
  );
  return (
    <>
      <section className="psHero">
        <div>
          <div className="psKicker">Partner programme</div>
          <h1>
            Your studio.
            <br />
            <i>Their wedding.</i>
          </h1>
          <p>
            Sell illustrated wedding websites under your own name. Choose a
            design, set your price and collect payment directly from your
            client.
          </p>
          <div className="psActions">
            {api ? (
              <button className="btn" onClick={() => auth(true)}>
                Join for free <ArrowRight size={18} />
              </button>
            ) : (
              <a className="btn" href="#earnings">
                Estimate your earnings <ArrowRight size={18} />
              </a>
            )}
            <a className="link" href="#collection">
              See designs
            </a>
          </div>
          <small>
            <Check size={16} /> No subscription or minimum order
          </small>
          {!api && (
            <p className="psNotice">
              Preview site · Registration, sign-in and orders require the
              connected edition.
            </p>
          )}
        </div>
        <div className="psMontage" aria-hidden>
          <Image
            src="/art/listing-baraat.webp"
            width={380}
            height={304}
            alt=""
          />
          <Image src="/art/listing-tide.webp" width={380} height={304} alt="" />
          <Image
            src="/art/listing-lake-summit.webp"
            width={420}
            height={336}
            alt=""
            priority
          />
        </div>
      </section>
      <section className="psBlock" id="earnings">
        <div className="psKicker">Wholesale rates</div>
        <h2>Pay as you publish</h2>
        <p>
          Each confirmed purchase counts towards your next rate. Rates reset on
          the first of the month, India time. Earlier orders keep their price.
        </p>
        <Rates tiers={tiers} paid={Math.max(0, sales - 1)} />
        <div className="psCalc">
          <label>
            Invitations per month
            <input
              type="number"
              min={1}
              max={10000}
              value={sales || ""}
              onChange={(e) =>
                set(
                  Math.max(
                    0,
                    Math.min(10000, Math.trunc(Number(e.target.value))),
                  ),
                )
              }
            />
          </label>
          <label>
            Your selling price (₹)
            <input
              type="number"
              min={0}
              max={100000000}
              value={amount || ""}
              onChange={(e) =>
                price(
                  Math.max(
                    0,
                    Math.min(100000000, Math.trunc(Number(e.target.value))),
                  ),
                )
              }
            />
          </label>
          <div>
            <small>Total wholesale cost</small>
            <strong>{rupees(cost)}</strong>
          </div>
          <div>
            <small>Estimated gross profit</small>
            <strong>{rupees(amount * sales - cost)}</strong>
          </div>
        </div>
        <p className="psHint">
          Illustrative monthly estimate at current rates, before other costs and
          taxes.
        </p>
      </section>
      <section className="psBlock" id="collection">
        <h2>Choose from the collection</h2>
        <p>
          Preview every design free. After account approval, create private
          drafts, buy the invitation and publish a guest link with optional
          studio credit.
        </p>
        <div className="psGallery">
          {catalogue.map((d) => (
            <Link
              key={d.id}
              target="_blank"
              rel="noopener"
              href={"/preview/" + d.slug}
            >
              <Image
                width={350}
                height={280}
                src={d.listing?.image ?? d.thumbnail}
                alt=""
              />
              <h3>{d.name}</h3>
              <span className="link">Live preview ↗</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

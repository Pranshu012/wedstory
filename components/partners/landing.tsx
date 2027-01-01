import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { rupees } from "@/lib/brand";
import type { Pricing } from "@/lib/partners";

export function Earnings({
  tiers,
  paid,
}: {
  tiers: Pricing["tiers"];
  paid: number;
}) {
  const [units, setUnits] = useState(String(Math.max(10, paid + 1)));
  const [price, setPrice] = useState("1499");
  const sales = Number(units),
    amount = Number(price);
  const valid =
    !!units &&
    !!price &&
    sales > 0 &&
    Number.isSafeInteger(sales) &&
    Number.isSafeInteger(amount);
  const cost = tiers.reduce(
    (sum, t, i) =>
      sum +
      Math.max(
        0,
        Math.min(sales + 1, tiers[i + 1]?.from ?? sales + 1) - t.from,
      ) *
        t.price,
    0,
  );
  const next = tiers.find((t) => t.from > paid + 1);
  const profit = sales * amount - cost;
  return (
    <section className="psEarnings">
      <div>
        <div className="psKicker">
          Partner pricing · Pay once per activation
        </div>
        <h2>Your wholesale rate</h2>
        <p>
          {next ? (
            <>
              {next.from - paid - 1} more paid{" "}
              {next.from - paid === 2 ? "order" : "orders"} to unlock{" "}
              <strong>{rupees(next.price)}</strong> per invitation.
            </>
          ) : (
            "You’ve unlocked the best rate for this month."
          )}
        </p>
        <ol>
          {tiers.map(({ from, price }, i) => {
            const end = tiers[i + 1]?.from,
              active = paid + 1 >= from && (!end || paid + 1 < end);
            return (
              <li key={from} aria-current={active ? "step" : undefined}>
                <span>{end ? from + "–" + (end - 1) : from + "+"} orders</span>
                {active && <small>Next order</small>}
                <strong>{rupees(price)}</strong>
              </li>
            );
          })}
        </ol>
        <small>
          Rates reset on the first of each month (IST). Earlier orders keep
          their original price.
        </small>
      </div>
      <div className="psForecast">
        <div className="psKicker">
          <TrendingUp size={20} /> Monthly estimate
        </div>
        <div className="psNumbers">
          <label>
            Orders
            <input
              type="text"
              inputMode="numeric"
              value={units}
              onChange={(e) =>
                setUnits(e.target.value.replace(/\D/g, "").slice(0, 5))
              }
            />
          </label>
          <label>
            Selling price (₹)
            <input
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(e) =>
                setPrice(e.target.value.replace(/\D/g, "").slice(0, 7))
              }
            />
          </label>
        </div>
        <dl>
          <div>
            <dt>Client sales</dt>
            <dd>{valid ? rupees(sales * amount) : "—"}</dd>
          </div>
          <div>
            <dt>Wholesale cost</dt>
            <dd>{valid ? rupees(cost) : "—"}</dd>
          </div>
        </dl>
        <div aria-live="polite">
          {profit < 0 ? "Estimated gross loss" : "Estimated gross profit"}
          <strong>{valid ? rupees(Math.abs(profit)) : "—"}</strong>
        </div>
        <small>
          Full month at current rates, before taxes and other costs.
        </small>
      </div>
    </section>
  );
}

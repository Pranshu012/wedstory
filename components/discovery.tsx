"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { catalogue, filters, discover, shortcuts } from "@/lib/catalogue";
import { rupees, packages } from "@/lib/brand";
import { Cards } from "./cards";
import { Modal } from "./dialog";
export function Discovery() {
  const search = useSearchParams();
  const [show, toggle] = useState(false);
  const params = new URLSearchParams(search);
  const items = discover(params),
    limit = 12 * Math.max(1, Math.floor(Number(params.get("page")) || 1));
  const update = (key?: string, value?: string) => {
    const next = key
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
    if (key) {
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== "page") next.delete("page");
    }
    const url =
      window.location.pathname + (next.size ? "?" + next.toString() : "");
    if (key === "q") window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  };
  const active = Object.keys(filters).filter((k) => params.has(k));
  const variedPrices = new Set(catalogue.map((d) => d.price)).size > 1;
  const sort = (
    <select
      aria-label="Sort by"
      value={params.get("sort") || ""}
      onChange={(e) => update("sort", e.target.value)}
    >
      <option value="">Recommended</option>
      {variedPrices && (
        <>
          <option value="asc">Price · low to high</option>
          <option value="desc">Price · high to low</option>
        </>
      )}
      <option value="name">Name · A to Z</option>
    </select>
  );
  const controls = (
    <div className="controls">
      {Object.entries(filters)
        .filter(([, [, options]]) => options.length > 1)
        .map(([key, [label, options]]) => (
          <label key={key}>
            {label}
            <select
              aria-label={label}
              value={params.get(key) || ""}
              onChange={(e) => update(key, e.target.value)}
            >
              <option value="">All</option>
              {options.map((v, i) => (
                <option key={v} value={v}>
                  {key === "price"
                    ? (i === 0 ? "Up to " : "Above ") +
                      rupees(packages[0].price)
                    : v}
                </option>
              ))}
            </select>
          </label>
        ))}
      <label className="mobileSort">Sort by{sort}</label>
      <button className="link" onClick={() => update()}>
        Reset filters
      </button>
    </div>
  );
  return (
    <div className="wrap discovery">
      <div className="tools">
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Search invitations"
            value={params.get("q") || ""}
            placeholder="Search"
            onChange={(e) => update("q", e.target.value)}
          />
        </label>
        <button
          className="filterBtn"
          onClick={() => toggle(!show)}
          aria-expanded={show}
        >
          <SlidersHorizontal size={16} /> Filters {active.length || ""}
        </button>
        {sort}
      </div>
      {show && (
        <Modal
          label="Filter invitations"
          style="filterModal"
          close={() => toggle(false)}
        >
          <h2>Filters</h2>
          {controls}
          <button className="btn" onClick={() => toggle(false)}>
            Show results ({items.length})
          </button>
        </Modal>
      )}
      <div className="shortcuts" role="group" aria-label="Popular styles">
        {shortcuts.map(([name, key, value]) => {
          if (
            filters[key][1].length < 2 ||
            !filters[key][1].some((option) => option === value)
          )
            return null;
          const selected = params.get(key) === value;
          return (
            <button
              key={name}
              aria-pressed={selected}
              onClick={() => update(key, selected ? "" : value)}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div className="results">
        <span role="status">
          {items.length} {items.length === 1 ? "design" : "designs"}
        </span>
        {active.map((k) => (
          <button
            key={k}
            aria-label={"Remove " + params.get(k)}
            onClick={() => update(k)}
          >
            {params.get(k)} <X size={13} />
          </button>
        ))}
        {params.size > 0 && (
          <button className="link" onClick={() => update()}>
            Reset filters
          </button>
        )}
      </div>
      {items.length ? (
        <Cards items={items.slice(0, Math.max(12, limit))} />
      ) : (
        <div className="empty">
          <h2>No matching designs</h2>
          <p>Try a different style or clear your search.</p>
          <button className="btn" onClick={() => update()}>
            Show all invitations
          </button>
        </div>
      )}
      {items.length > limit && (
        <button
          className="btn mt-10"
          onClick={() => update("page", String(1 + limit / 12))}
        >
          More invitations
        </button>
      )}
    </div>
  );
}

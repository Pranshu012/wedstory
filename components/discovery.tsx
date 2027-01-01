"use client";
import { bandFor } from "@/lib/brand";
import { Price, CustomLink, usePrices, useCouple, VisitCount } from "./market";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { edits, editFor } from "@/lib/showroom";
import { useFavourites } from "./favourites";
import { CollectionNav } from "./collection-nav";
import { useState } from "react";
import { Search, SlidersHorizontal, X, MoveRight, Heart } from "lucide-react";
import { filters, discover, shortcuts } from "@/lib/catalogue";
import { Cards } from "./cards";
import { Modal } from "./dialog";
export function Discovery() {
  const couple = useCouple();
  const search = useSearchParams();
  const [show, toggle] = useState(false);
  const params = new URLSearchParams(search);
  const saved = useFavourites();
  const group = editFor(params.get("edit"));
  const favourites = params.get("edit") === "saved";
  const current = group?.key ?? (favourites ? "saved" : "");
  const matches = discover(params);
  const prices = usePrices();
  const sortKey = params.get("sort");
  if (prices && (sortKey === "asc" || sortKey === "desc"))
    matches.sort(
      (a, b) =>
        (sortKey === "desc" ? -1 : 1) *
        (prices[bandFor(a.id)] - prices[bandFor(b.id)]),
    );
  const pool = favourites ? saved : group?.items;
  const items = pool
    ? params.get("sort")
      ? matches.filter((d) => pool.includes(d))
      : pool.filter((d) => matches.includes(d))
    : matches;
  const grouped =
    !current &&
    !params.get("sort") &&
    !params.get("q") &&
    !Object.keys(filters).some((k) => params.has(k));
  const update = (key?: string, value?: string) => {
    const next = key
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
    if (key) {
      if (key === "edit") next.delete("price");
      if (key === "price") next.delete("edit");
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete("page");
    }
    const url =
      window.location.pathname + (next.size ? "?" + next.toString() : "");
    if (key === "q") window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  };
  function resetFilters() {
    const url = window.location.pathname + (current ? "?edit=" + current : "");
    window.history.pushState(null, "", url);
  }
  const active = Object.keys(filters).filter((k) => params.has(k));
  const sort = (
    <select
      aria-label="Sort by"
      value={params.get("sort") || ""}
      onChange={(e) => update("sort", e.target.value)}
    >
      <option value="">Recommended</option>
      <option value="asc">Price · low to high</option>
      <option value="desc">Price · high to low</option>
      <option value="name">Name · A to Z</option>
    </select>
  );
  const controls = (
    <div className="controls">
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
              {options.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ))}
      <label className="mobileSort">Sort by{sort}</label>
      <button className="link" onClick={resetFilters}>
        Reset filters
      </button>
    </div>
  );
  return (
    <div className="wrap discovery">
      <VisitCount event="Browse" />
      <div className="galleryHeading">
        <div>
          <h1>
            {favourites
              ? "Saved invitations"
              : (group?.name ?? "Wedding invitations")}
          </h1>
          <p>
            {couple ? (
              <>
                {couple.first} &amp; {couple.second} · Open a quick view to see
                your names and date.{" "}
                <Link className="link" href="/#personal">
                  Edit
                </Link>
              </>
            ) : favourites ? (
              "Your favourites on this browser. Try them with your names and date."
            ) : (
              (group?.line ??
              "Preview a design or tap the heart to save it for later.")
            )}
          </p>
        </div>
        {(!favourites || saved.length > 0) && (
          <Link
            prefetch={false}
            className="link"
            href={"/start" + (current ? "?edit=" + current : "")}
          >
            {favourites ? "Personalise saved designs" : "Try with your details"}{" "}
            <MoveRight size={17} />
          </Link>
        )}
      </div>
      <CollectionNav
        current={current}
        count={saved.length}
        choose={(key) => update("edit", key)}
      />
      <div className="tools">
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Search invitations"
            value={params.get("q") || ""}
            placeholder="Search by place, style or faith"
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
        {(active.length > 0 ||
          params.get("q") ||
          params.get("price") ||
          params.get("sort")) && (
          <button className="link" onClick={resetFilters}>
            Reset filters
          </button>
        )}
      </div>
      {grouped ? (
        edits.map((e) => (
          <section className="editShelf" key={e.key}>
            <div className="shelfHead">
              <h2>
                {e.name} <Price compact id={e.items[0].id} />
              </h2>
              <p>{e.line}</p>
            </div>
            <Cards listing items={e.items} />
          </section>
        ))
      ) : items.length ? (
        <Cards listing items={items} />
      ) : favourites && !saved.length ? (
        <div className="empty">
          <Heart size={28} />
          <h2>Save the ones you love</h2>
          <p>Tap the heart on any invitation to find it here.</p>
          <button className="btn" onClick={() => update()}>
            Explore designs
          </button>
        </div>
      ) : (
        <div className="empty">
          <h2>No matching designs</h2>
          <p>Try a different style or clear your search.</p>
          <button className="btn" onClick={() => update()}>
            Show all invitations
          </button>
        </div>
      )}
      {grouped && <CustomLink />}
      {items.length > 0 && (
        <div className="tryBand">
          <h2>
            Compare designs <i>side by side</i>
          </h2>
          <p>Enter your details once to compare designs for free.</p>
          <Link
            prefetch={false}
            className="btn"
            href={"/start" + (current ? "?edit=" + current : "")}
          >
            {favourites ? "Compare saved designs" : "Add wedding details"}{" "}
            <MoveRight size={18} />
          </Link>
        </div>
      )}
    </div>
  );
}

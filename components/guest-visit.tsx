"use client";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { getDesign, sample } from "@/lib/catalogue";
import { drafts } from "@/lib/drafts";
import { guestSnapshot, snapshotSchema, type Snapshot } from "@/lib/delivery";
import { api, guestUrl, publishedUrl } from "@/lib/owner";
import { Invitation } from "./invitation/viewer";
import { ReplyChannel } from "./invitation/live-reply";
import { GuestLink } from "./invitation/guest-tools";

export function GuestVisit() {
  const params = useSearchParams();
  const id =
      /^\/i\/([a-f0-9-]{36})$/.exec(usePathname())?.[1] ?? params.get("id"),
    example = params.get("sample"),
    local = params.get("preview");
  return (
    <Visit
      key={JSON.stringify([id, example, local])}
      id={id}
      example={example}
      local={local}
    />
  );
}
function Visit({
  id,
  example,
  local,
}: {
  id: string | null;
  example: string | null;
  local: string | null;
}) {
  const [record, set] = useState<(Snapshot & { credit?: string }) | null>(),
    [retry, reload] = useState(0);
  useEffect(() => {
    let active = true;
    async function open() {
      if (id && api && /^[a-f0-9-]{36}$/.test(id)) {
        const response = await fetch(api + "/guest/" + id, {
          cache: "no-store",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: AbortSignal.timeout(30000),
        });
        if (!response.ok) throw Error();
        const raw = await response.json();
        return {
          ...snapshotSchema.parse(raw),
          credit: typeof raw.credit === "string" ? raw.credit : undefined,
        };
      }
      if (local && !id && !example) {
        const draft = await drafts.find(local);
        if (draft) return guestSnapshot(draft, !!api);
      }
      const design = example && !id && !local && getDesign(example);
      if (design)
        return guestSnapshot({
          slug: design.slug,
          version: design.version,
          data: sample(design),
        });
      throw Error();
    }
    void open()
      .then((s) => {
        if (active) set(s);
      })
      .catch(() => {
        if (active) set(null);
      });
    const refresh = (e: PageTransitionEvent) => {
      if (e.persisted) {
        set(undefined);
        reload((n) => n + 1);
      }
    };
    window.addEventListener("pageshow", refresh);
    return () => {
      active = false;
      window.removeEventListener("pageshow", refresh);
    };
  }, [id, example, local, retry]);
  if (record === undefined)
    return (
      <div className="loading" role="status">
        Opening your invitation…
      </div>
    );
  if (!record)
    return (
      <main className="empty">
        <h1>Invitation unavailable</h1>
        <p>Check your connection or ask the couple for their latest link.</p>
        <button
          className="link"
          onClick={() => {
            set(undefined);
            reload((n) => n + 1);
          }}
        >
          Try again
        </button>
      </main>
    );
  const design = getDesign(record.slug)!;
  return (
    <main
      className="guestVisit"
      style={
        record.credit
          ? { display: "grid", gridTemplateRows: "auto minmax(0,1fr)" }
          : undefined
      }
    >
      {record.credit && (
        <div
          style={{
            textAlign: "center",
            fontSize: 13,
            padding: 4,
            overflowWrap: "anywhere",
          }}
        >
          {record.credit}
        </div>
      )}
      <GuestLink.Provider
        value={
          id
            ? publishedUrl(id, design.slug)
            : local
              ? ""
              : guestUrl("sample=" + design.slug, design.slug)
        }
      >
        <ReplyChannel.Provider
          value={
            id && api
              ? {
                  guest: id,
                  zone: record.data.timezone,
                  endpoint: api + "/reply",
                }
              : null
          }
        >
          <Invitation data={record.data} design={design} />
        </ReplyChannel.Provider>
      </GuestLink.Provider>
    </main>
  );
}

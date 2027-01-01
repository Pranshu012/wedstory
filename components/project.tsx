"use client";
import { trySample, useCouple, useFamily, VisitCount } from "./market";
import { fullPreview } from "@/lib/full-preview";
import Link from "next/link";
import { useState, useEffect, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  RotateCcw,
  MoveRight,
  Monitor,
  Smartphone,
} from "lucide-react";
import { type Design, sample } from "@/lib/catalogue";
import { createDraft, drafts, type Draft } from "@/lib/drafts";
import { comparePath } from "@/lib/comparison";
import { GuestLink } from "./invitation/guest-tools";
import { guestUrl } from "@/lib/owner";
import { Invitation } from "./invitation/viewer";
export function Project({
  design,
  children,
}: {
  design: Design;
  children: (d: Draft, existing: boolean) => ReactNode;
}) {
  const query = useSearchParams();
  const [id] = useState(query.get("draft"));
  const [draft, loaded] = useState<Draft>(),
    [failed, fail] = useState(false);
  const archived = design.status === "archived" && !id;
  useEffect(() => {
    if (archived) return;
    let active = true;
    async function load() {
      try {
        const record = id
          ? await drafts.find(id)
          : createDraft(design, sample(design));
        if (!record || record.slug !== design.slug) throw Error();
        if (active) loaded(record);
      } catch {
        if (active) fail(true);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [archived, design, id]);
  if (archived)
    return (
      <main className="intro">
        <h1>This design is archived</h1>
        <p>
          Existing drafts are available in My Projects on the browser where you
          saved them.
        </p>
        <div className="actions">
          <Link prefetch={false} className="btn" href="/templates">
            Explore current invitations
          </Link>
          <Link prefetch={false} className="link" href="/dashboard">
            My Projects
          </Link>
        </div>
      </main>
    );
  if (failed)
    return (
      <div className="empty">
        <h1>Draft unavailable</h1>
        <p>
          Check your browser storage or reopen the project on the device where
          you saved it.
        </p>
        <Link prefetch={false} className="btn" href="/dashboard">
          My Projects
        </Link>
      </div>
    );
  return draft ? (
    children(draft, !!id)
  ) : (
    <div role="status" className="loading">
      Preparing your invitation…
    </div>
  );
}
export function Preview({ design }: { design: Design }) {
  const query = useSearchParams();
  const hasDraft = query.has("draft");
  const couple = useCouple(),
    family = useFamily(design.slug);
  const [key, restart] = useState(0);
  const [mobile, setMobile] = useState(false);

  if (!hasDraft) {
    if (family === null)
      return (
        <main className="empty">
          <h1>Family preview unavailable</h1>
          <p>This link may have expired. Ask for a new preview.</p>
        </main>
      );
    if (design.status === "archived") {
      return (
        <main className="intro">
          <h1>This design is archived</h1>
          <p>
            Existing drafts are available in My Projects on the browser where
            you saved them.
          </p>
          <div className="actions">
            <Link prefetch={false} className="btn" href="/templates">
              Explore current invitations
            </Link>
            <Link prefetch={false} className="link" href="/dashboard">
              My Projects
            </Link>
          </div>
        </main>
      );
    }
    return (
      <main className={mobile ? "fullPreview narrowView" : "fullPreview"}>
        <VisitCount event="Preview" slug={design.slug} />
        {family && (
          <div className="bfSample">
            Family preview · Sample details · Not a live invitation
          </div>
        )}
        <div className="previewNav">
          <div>
            <Link
              prefetch={false}
              className="link"
              aria-label="Exit preview"
              href={"/templates/" + design.slug}
            >
              <ArrowLeft size={16} />{" "}
              <span className="previewExitText">Exit preview</span>
            </Link>
            <button
              className="icon"
              aria-label="Restart opening"
              title="Restart opening"
              onClick={() => restart(key + 1)}
            >
              <RotateCcw size={18} />
            </button>
          </div>
          <div className="previewSize">
            <p>{design.name} · Sample wedding</p>
            <button
              className="icon"
              aria-label="Mobile preview"
              aria-pressed={mobile}
              onClick={() => setMobile(true)}
            >
              <Smartphone size={17} />
            </button>
            <button
              className="icon"
              aria-label="Desktop preview"
              aria-pressed={!mobile}
              onClick={() => setMobile(false)}
            >
              <Monitor size={18} />
            </button>
          </div>
          <Link
            prefetch={false}
            className="btn small"
            href={"/start?design=" + design.slug}
          >
            Personalise <MoveRight size={17} />
          </Link>
        </div>
        <GuestLink.Provider
          value={
            typeof window === "undefined"
              ? ""
              : guestUrl("sample=" + design.slug, design.slug)
          }
        >
          <Invitation
            design={design}
            data={trySample(design, family ?? couple)}
            key={JSON.stringify([key, family ?? couple])}
          />
        </GuestLink.Provider>
      </main>
    );
  }

  return (
    <Project design={design}>
      {(draft, existing) => (
        <main className={mobile ? "fullPreview narrowView" : "fullPreview"}>
          <div
            className={
              existing && design.status !== "archived"
                ? "previewNav ownerPreview"
                : "previewNav"
            }
          >
            <div>
              <Link
                prefetch={false}
                className="link"
                aria-label={
                  existing && design.status !== "archived"
                    ? "All designs"
                    : "Exit preview"
                }
                href={
                  existing
                    ? design.status !== "archived"
                      ? comparePath(draft.id)
                      : "/dashboard"
                    : "/templates/" + design.slug
                }
              >
                <ArrowLeft size={16} />{" "}
                {existing && design.status !== "archived" ? (
                  <span className="compareBack">All designs</span>
                ) : (
                  <span className="previewExitText">Exit preview</span>
                )}
              </Link>
              <button
                className="icon"
                aria-label="Restart opening"
                title="Restart opening"
                onClick={() => restart(key + 1)}
              >
                <RotateCcw size={18} />
              </button>
            </div>
            <div className="previewSize">
              <p>
                {design.name} · {existing ? "Local draft" : "Sample wedding"}
              </p>
              <button
                className="icon"
                aria-label="Mobile preview"
                aria-pressed={mobile}
                onClick={() => setMobile(true)}
              >
                <Smartphone size={17} />
              </button>
              <button
                className="icon"
                aria-label="Desktop preview"
                aria-pressed={!mobile}
                onClick={() => setMobile(false)}
              >
                <Monitor size={18} />
              </button>
            </div>
            <Link
              prefetch={false}
              className={
                existing && design.status !== "archived"
                  ? "link keepEditing"
                  : "btn small"
              }
              href={
                existing
                  ? "/create/" + design.slug + "?draft=" + draft.id
                  : "/start?design=" + design.slug
              }
            >
              {existing ? "Continue editing" : "Personalise"}{" "}
              <MoveRight size={17} />
            </Link>
            {existing && design.status !== "archived" && (
              <Link
                prefetch={false}
                href={"/finish?draft=" + draft.id}
                className="btn small"
              >
                Make it yours <MoveRight size={17} />
              </Link>
            )}
          </div>
          <Invitation
            design={design}
            data={
              existing && design.status !== "archived"
                ? fullPreview(draft.data, design)
                : draft.data
            }
            key={key}
          />
        </main>
      )}
    </Project>
  );
}

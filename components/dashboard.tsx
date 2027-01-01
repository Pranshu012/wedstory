"use client";
import { CloudProjects } from "./cloud-projects";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Copy, Trash2, MoveRight, Plus } from "lucide-react";
import { api, ownerKey, requestOrder } from "@/lib/owner";
import { drafts, type Draft, createDraft } from "@/lib/drafts";
import { getDraftDesign } from "@/lib/catalogue";
import { comparePath } from "@/lib/comparison";
import { Cover } from "./invitation/covers";
import { Modal } from "./dialog";
export function Dashboard() {
  const [list, setList] = useState<Draft[]>(),
    [error, fail] = useState(""),
    [remove, confirm] = useState<Draft>(),
    [busy, wait] = useState(false),
    [feedback, notify] = useState("");
  useEffect(() => {
    let active = true;
    drafts
      .all()
      .then((all) => {
        if (active) setList(all);
      })
      .catch(() => {
        if (active)
          fail(
            "Could not open drafts. Check site storage permissions and design versions.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  async function change(d: Draft, duplicate: boolean) {
    fail("");
    notify("");
    wait(true);
    try {
      if (duplicate)
        await drafts.save(createDraft(getDraftDesign(d.slug)!, d.data));
      else {
        if (api && localStorage.getItem(ownerKey(d.id))) {
          const receipt = await requestOrder(d, "status");
          if (["paid", "published", "pending"].includes(receipt.state)) {
            confirm(undefined);
            fail(
              "A purchase is linked to this project. Keep it to manage guest access under Review & share.",
            );
            return;
          }
        }
        await drafts.remove(d.id);
      }
      confirm(undefined);
      setList(await drafts.all());
      notify(duplicate ? "Draft duplicated." : "Draft deleted.");
    } catch {
      confirm(undefined);
      fail("Could not update your projects. Check available browser storage.");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="wrap dashboard section">
      <div className="sectionHeading">
        <h1>My invitations</h1>
        <Link href="/start" className="btn small">
          <Plus size={17} />
          New invitation
        </Link>
      </div>
      <p>
        Saved on this device in this browser. Clearing site data erases your
        drafts.
      </p>
      {api === "/api" && process.env.NEXT_PUBLIC_CF_BACKUPS === "1" && list && (
        <CloudProjects projects={list} />
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <p role="status" className="feedback">
        {feedback}
      </p>
      {!list && !error && <div className="loading">Opening your projects…</div>}
      {list?.length === 0 ? (
        <div className="empty emptyDesk">
          <div>
            <h2>Your first invitation awaits.</h2>
            <p>Add your details once to see every design with your names.</p>
            <Link className="btn" href="/start">
              Add wedding details <MoveRight size={20} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="drafts">
          {list?.map((d) => {
            const design = getDraftDesign(d.slug)!;
            return (
              <article key={d.id}>
                <Link
                  className="draftArt"
                  href={
                    d.compareFirst
                      ? comparePath(d.id)
                      : "/preview/" + d.slug + "?draft=" + d.id
                  }
                >
                  <Cover design={design} data={d.data} />
                </Link>
                <div className="draftCopy">
                  <div className="eyebrow">
                    {d.compareFirst
                      ? "Your wedding designs"
                      : "Draft · " + design.name}
                  </div>
                  <h2>
                    {d.data.partner1.name} &amp; {d.data.partner2.name}
                  </h2>
                  <p>
                    <time dateTime={new Date(d.updated).toISOString()}>
                      Last saved{" "}
                      {new Date(d.updated).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  </p>
                  {design.status !== "archived" && (
                    <Link
                      className="link manageLink"
                      href={"/finish?draft=" + d.id}
                    >
                      Review &amp; share <MoveRight size={16} />
                    </Link>
                  )}
                  <div className="actions">
                    <Link
                      className="btn small"
                      href={
                        "/create/" +
                        d.slug +
                        "?draft=" +
                        d.id +
                        (d.compareFirst ? "&compare=1" : "")
                      }
                    >
                      Continue editing
                    </Link>
                    {design.status !== "archived" ? (
                      <Link className="link" href={comparePath(d.id)}>
                        Compare designs
                      </Link>
                    ) : (
                      <Link
                        className="link"
                        href={"/preview/" + d.slug + "?draft=" + d.id}
                      >
                        Open preview
                      </Link>
                    )}
                  </div>
                </div>
                <div className="draftTools">
                  <button
                    disabled={busy}
                    className="icon"
                    title="Duplicate project"
                    aria-label="Duplicate project"
                    onClick={() => change(d, true)}
                  >
                    <Copy size={17} /> <span>Duplicate</span>
                  </button>
                  <button
                    disabled={busy}
                    className="icon"
                    title="Delete project"
                    aria-label="Delete project"
                    onClick={() => confirm(d)}
                  >
                    <Trash2 size={17} /> <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {remove && (
        <Modal label="Delete project" close={() => confirm(undefined)}>
          <h2>Delete this draft?</h2>
          <p className="my-5">
            This will permanently remove {remove.data.partner1.name} &amp;{" "}
            {remove.data.partner2.name} from this browser.
          </p>
          <div className="actions">
            <button
              className="btn"
              disabled={busy}
              onClick={() => change(remove, false)}
            >
              Delete draft
            </button>
            <button className="link" onClick={() => confirm(undefined)}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

"use client";
import { useState, useEffect, useRef } from "react";
import {
  Check,
  Download,
  LockKeyhole,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";
import { api } from "@/lib/owner";
import { displayDate } from "@/lib/content";
import { exportReplies, type ResponseList } from "@/lib/replies";

const example: ResponseList = {
  couple: "Anaya & Rohan",
  date: "2030-12-12",
  deadline: "2030-12-01",
  state: "open",
  replies: [
    {
      name: "Mira Kapoor",
      attending: true,
      party: 3,
      updated: 1920795300000,
      note: "We can’t wait to celebrate with you!",
    },
    {
      name: "Ravi Mehta",
      attending: false,
      party: 0,
      updated: 1920621000000,
      note: "Sending love from London.",
    },
    {
      name: "Aditi Shah",
      attending: true,
      party: 2,
      updated: 1920515000000,
      note: "",
    },
    {
      name: "Dev Malhotra",
      attending: true,
      party: 1,
      updated: 1920460000000,
      note: "See you at the sangeet.",
    },
  ],
};
function download(data: ResponseList) {
  const url = URL.createObjectURL(
    new Blob([exportReplies(data.replies)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "Wedding-RSVPs.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Responses() {
  const [data, set] = useState<ResponseList>(),
    [demo, sample] = useState(false),
    [loading, wait] = useState(true),
    [error, warn] = useState(""),
    [search, find] = useState(""),
    [filter, select] = useState("All"),
    [checked, last] = useState("");
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    let active = true,
      fetching = false;
    const key = location.hash.slice(1);
    const fictional =
      !key && new URLSearchParams(location.search).get("sample") === "1";
    async function load() {
      if (fetching) return;
      fetching = true;
      wait(true);
      try {
        if (fictional) {
          set(example);
          sample(true);
          return;
        }
        if (!api || !/^[0-9a-f]{64}$/.test(key)) {
          warn("Use the private RSVP link from your paid order.");
          return;
        }
        const response = await fetch(api + "/responses", {
          method: "POST",
          credentials: "omit",
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
          },
          body: "{}",
          redirect: "error",
          cache: "no-store",
          referrerPolicy: "no-referrer",
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) {
          if (!active) return;
          if (response.status === 404) {
            set(undefined);
            warn(
              "This link is no longer available. Ask the buyer for the latest private link.",
            );
            return;
          }
          throw Error();
        }
        const list = await response.json();
        if (active) {
          set(list);
          warn("");
          last(
            new Date().toLocaleTimeString("en-IN", {
              hour: "numeric",
              minute: "2-digit",
            }),
          );
        }
      } catch {
        if (active)
          warn("Couldn’t refresh replies. Check your connection and retry.");
      } finally {
        fetching = false;
        if (active) wait(false);
      }
    }
    refresh.current = load;
    const resume = () => {
      if (!document.hidden) void load();
    };
    const reset = () => location.reload();
    const timer = setInterval(resume, 30000);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("hashchange", reset);
    window.addEventListener("pageshow", resume);
    void load();
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("hashchange", reset);
      window.removeEventListener("pageshow", resume);
    };
  }, []);
  const replies = data?.replies ?? [],
    yes = replies.filter((r) => r.attending);
  const shown = replies.filter(
    (r) =>
      (filter === "All" || r.attending === (filter === "Attending")) &&
      r.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  return (
    <main className="hostPage">
      <header>
        <div>
          <LockKeyhole size={16} />
          {demo
            ? "Sample dashboard · Fictional replies"
            : "Private · Hosts only"}
        </div>
        {!demo && (
          <button disabled={loading} onClick={() => refresh.current()}>
            <RefreshCw size={16} />
            {loading ? "Checking…" : "Refresh"}
          </button>
        )}
      </header>
      <div className="hostTitle">
        <span>RSVP dashboard</span>
        <h1>{data?.couple || "Guest replies"}</h1>
        {data?.date && <p>{displayDate(data.date)}</p>}
      </div>
      {error && (
        <p className="hostStatus" role="alert">
          {error}
        </p>
      )}
      {data && (
        <>
          <div className="hostTotals">
            <div>
              <Users size={21} />
              <strong>{yes.reduce((n, r) => n + r.party, 0)}</strong>Guests
              attending
            </div>
            <div>
              <Check size={21} />
              <strong>{yes.length}</strong>Yes replies
            </div>
            <div>
              <X size={21} />
              <strong>{replies.length - yes.length}</strong>Declined
            </div>
          </div>
          <div className="hostMeta">
            <span>
              {data.state === "unpublished"
                ? "Waiting for publication"
                : data.state === "disabled"
                  ? "RSVP is switched off"
                  : data.state === "closed"
                    ? "RSVP deadline passed"
                    : data.deadline
                      ? "Reply by " + displayDate(data.deadline)
                      : "Accepting replies"}
            </span>
            {checked && <span>Checked at {checked}</span>}
          </div>
          <section>
            <div className="hostTools">
              <h2>All replies ({replies.length})</h2>
              <button disabled={!replies.length} onClick={() => download(data)}>
                <Download size={16} />
                Export all CSV
              </button>
            </div>
            {replies.length > 0 ? (
              <>
                <div className="hostSearch">
                  <label>
                    <Search size={17} />
                    <input
                      type="search"
                      placeholder="Search guests"
                      aria-label="Search guests"
                      value={search}
                      onChange={(e) => find(e.target.value)}
                    />
                  </label>
                  <select
                    value={filter}
                    onChange={(e) => select(e.target.value)}
                    aria-label="Filter attendance"
                  >
                    {["All", "Attending", "Declined"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
                {shown.map((r, i) => (
                  <article key={i}>
                    <div>
                      <h3>{r.name}</h3>
                      <time dateTime={new Date(r.updated).toISOString()}>
                        {new Date(r.updated).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </time>
                    </div>
                    <strong className={r.attending ? "hostYes" : "hostNo"}>
                      {r.attending ? r.party + " attending" : "Declined"}
                    </strong>
                    {r.note && <p>{r.note}</p>}
                  </article>
                ))}
                {!shown.length && <p role="status">No matching replies.</p>}
              </>
            ) : (
              <p className="hostStatus">
                {data.state === "open"
                  ? "No replies yet. Send guests the invitation link. Their replies will appear here automatically."
                  : data.state === "closed"
                    ? "No replies were received."
                    : "Publish the invitation with RSVP enabled to receive responses here."}
              </p>
            )}
          </section>
          <footer>
            Keep this link and any downloaded guest lists private.
            {!demo &&
              " Replies refresh every 30 seconds while this page is open."}
          </footer>
        </>
      )}
    </main>
  );
}

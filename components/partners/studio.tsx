"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowLeft, ArrowRight, LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { replyChat } from "@/lib/custom-chat";
import { Logo } from "../ornament";
import Image from "../site-image";
import { Intake } from "../intake";
import { Form } from "../editor";
import { Invitation } from "../invitation/viewer";
import { GuestLink } from "../invitation/guest-tools";
import { catalogue, getDesign } from "@/lib/catalogue";
import { publicPath } from "@/lib/assets";
import { api } from "@/lib/owner";
import { guestSnapshot, type Snapshot } from "@/lib/delivery";
import { bands, bandFor, type Band, rupees } from "@/lib/brand";
import type { Overview, Project, Customer } from "@/lib/partners";
import {
  Accounts,
  History,
  Settings,
  UpiApprovals,
  Activations,
} from "./admin";
import { Earnings } from "./landing";
import { Order } from "./order";

type ResponseData = {
  invite?: string;
  overview: Overview;
  project?: Project;
  checkout?: string;
};
type Page =
  | "Invitations"
  | "Customers"
  | "Templates"
  | "Transactions"
  | "Activations"
  | "Partners"
  | "Custom"
  | "Insights"
  | "Pricing"
  | "Order"
  | "Preview"
  | "Edit"
  | "Intake"
  | "Customer";
async function request(body: object) {
  const res = await fetch(api + "/partner", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    redirect: "error",
    referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45000),
  });
  const result = await res.json();
  if (!res.ok)
    throw Object.assign(new Error(result.error || "Please try again."), {
      status: res.status,
    });
  return result as ResponseData;
}
export function PartnerStudio({ admin = false }: { admin?: boolean }) {
  const [checking, checkSession] = useState(Boolean(api));
  const [code, issue] = useState("");
  const [copied, copy] = useState(false);
  const [band, selectBand] = useState<Band>("Signature");
  const [data, set] = useState<Overview>();
  const [page, show] = useState<Page>(admin ? "Partners" : "Invitations");
  const [form, auth] = useState<"login" | "register" | null>("login");
  const [project, select] = useState<Project>();
  const [client, choose] = useState("");
  const [editing, change] = useState<Customer>();
  const [slug, design] = useState("");
  const [filter, filterBy] = useState("");
  const [search, find] = useState("");
  const [message, say] = useState("");
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [offset, turn] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    if (!api) return;
    let active = true;
    const id = new URLSearchParams(location.search).get("project");
    request({ action: "view" })
      .then(async (result) => {
        if (!active) return;
        set(result.overview);
        if (result.overview.role === "admin")
          show(
            result.overview.activations?.length ? "Activations" : "Partners",
          );
        if (
          id &&
          result.overview.role === "partner" &&
          result.overview.status === "approved"
        ) {
          const info = await request({ action: "view", id });
          if (!active || !info.project) return;
          select(info.project);
          show("Order");
          history.replaceState(null, "", location.pathname);
          if (info.project.state === "pending") {
            const updated = await request({
              action: "order",
              operation: "status",
              id,
              version: info.project.version,
              revision: info.project.order.revision,
              expectedAmount: info.project.order.amount,
            });
            if (active) {
              select(updated.project);
              set(updated.overview);
            }
          }
        }
      })
      .catch((e) => {
        if (active) warn(e.message || "Could not reach the partner service.");
      })
      .finally(() => {
        if (active) checkSession(false);
      });
    const refresh = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    const reset = () => location.reload();
    addEventListener("pageshow", refresh);
    const channel =
      typeof BroadcastChannel === "function"
        ? new BroadcastChannel("partner-session")
        : null;
    channel?.addEventListener("message", reset);
    return () => {
      active = false;
      removeEventListener("pageshow", refresh);
      channel?.close();
    };
  }, []);
  function go(next: Page) {
    warn("");
    say("");
    filterBy("");
    find("");
    show(next);
    window.scrollTo(0, 0);
    if (next !== "Order" && next !== "Edit" && next !== "Preview")
      select(undefined);
  }
  function apply(result: ResponseData) {
    set(result.overview);
    select(result.project);
    if (result.checkout) location.assign(result.checkout);
  }
  async function act(body: object, success = "", next?: Page) {
    if (lock.current) return false;
    lock.current = true;
    wait(true);
    warn("");
    say("");
    try {
      const result = await request(body);
      apply(result);
      issue(result.invite ?? "");
      copy(false);
      if (
        "action" in body &&
        ["login", "logout", "register"].includes(String(body.action))
      ) {
        const c =
          typeof BroadcastChannel === "function"
            ? new BroadcastChannel("partner-session")
            : null;
        c?.postMessage(true);
        c?.close();
        auth("login");
        choose("");
        change(undefined);
        turn(0);
        go(
          result.overview.role === "admin"
            ? result.overview.activations?.length
              ? "Activations"
              : "Partners"
            : "Invitations",
        );
        if (result.overview.role !== "visitor" && location.search)
          location.reload();
      } else if (result.overview.role === "visitor") {
        auth("login");
        go("Invitations");
      } else if (next) go(next);
      say(success);
      if (success) window.scrollTo(0, 0);
      return true;
    } catch (e) {
      if (
        e instanceof Error &&
        "status" in e &&
        e.status === 401 &&
        data &&
        data.role !== "visitor"
      ) {
        set(undefined);
        select(undefined);
        change(undefined);
        choose("");
        auth("login");
        show("Invitations");
      }
      warn(e instanceof Error ? e.message : "Please try again.");
      window.scrollTo(0, 0);
      return false;
    } finally {
      wait(false);
      lock.current = false;
    }
  }
  const pickBand = (
    <label
      className="psPanel"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 15,
        flexWrap: "wrap",
      }}
    >
      Experience{" "}
      <select value={band} onChange={(e) => selectBand(e.target.value as Band)}>
        {bands.map((b) => (
          <option key={b}>{b}</option>
        ))}
      </select>{" "}
      Monthly volume includes all three collections.
    </label>
  );
  const card = data?.cards?.[band] ?? data?.pricing;
  const logged = data && data.role !== "visitor",
    operator = data?.role === "admin";
  const clientName = (id: string) =>
    data?.customers.find((c) => c.id === id)?.name || "Client";
  const open = (id: string) => void act({ action: "view", id }, "", "Order");
  const tab = (next: Page) => {
    turn(0);
    void act({ action: "view" }, "", next);
  };
  const create = (id = "") => {
    choose(id);
    change(undefined);
    go(data?.customers.length ? "Templates" : "Customer");
  };
  const searchBox = (
    <input
      type="search"
      placeholder={
        page === "Invitations"
          ? "Name, design or order reference"
          : "Search by name"
      }
      aria-label={
        page === "Invitations"
          ? "Search by name, design or order reference"
          : "Search by name"
      }
      value={search}
      onChange={(e) => find(e.target.value)}
    />
  );
  const matches = (text: string) =>
    text.toLowerCase().includes(search.toLowerCase());
  const visibleProjects =
    data?.projects.filter(
      (p) =>
        (!filter || p.state === filter) &&
        matches(
          [
            clientName(p.customer),
            p.title,
            p.reference,
            getDesign(p.slug)?.name,
          ].join(" "),
        ),
    ) ?? [];
  async function saveDraft(action: "create" | "save", draft: Snapshot) {
    const result = await request(
      action === "create"
        ? { action, customer: client, draft }
        : { action, id: project!.id, version: project!.version, draft },
    );
    apply(result);
    go("Order");
    say("Private draft saved.");
  }
  if (checking)
    return (
      <main className="loading" role="status">
        Checking your session…
      </main>
    );
  if (data?.status === "approved") {
    if (page === "Intake")
      return (
        <Intake
          business={{
            slug,
            save: (d) => saveDraft("create", d),
            back: () => go("Templates"),
          }}
        />
      );
    if (page === "Edit" && project)
      return (
        <Form
          key={project.id}
          existing
          draft={{ ...project.draft, id: project.id, updated: project.updated }}
          design={getDesign(project.slug)!}
          business={{
            close: () => go("Order"),
            save: (content) =>
              saveDraft("save", { ...project.draft, data: content }),
          }}
        />
      );
    if (page === "Preview" && project)
      return (
        <main className="psPreview">
          <header>
            <button className="link" onClick={() => go("Order")}>
              <ArrowLeft size={16} />
              Back to order
            </button>
            Private preview
          </header>
          <div className="guestVisit">
            {project.credit && <div>{project.credit}</div>}
            <GuestLink.Provider value="">
              <Invitation
                design={getDesign(project.slug)!}
                data={guestSnapshot(project.draft, true).data}
              />
            </GuestLink.Provider>
          </div>
        </main>
      );
  }
  const tabs: Page[] = operator
    ? data.activations
      ? [
          "Activations",
          "Partners",
          "Pricing",
          "Custom",
          "Insights",
          "Transactions",
        ]
      : ["Partners", "Pricing", "Custom", "Insights", "Transactions"]
    : ["Invitations", "Customers", "Templates", "Transactions"];
  return (
    <main className="ps">
      <header className="psTop">
        <Logo />
        <span>
          {logged ? data.name : admin ? "Administration" : "For partners"}
        </span>
        {logged ? (
          <button
            className="link"
            disabled={busy}
            onClick={() => void act({ action: "logout" })}
          >
            <LogOut size={16} />
            Sign out
          </button>
        ) : !api || admin ? (
          <Link className="link" href="/">
            Storefront
          </Link>
        ) : (
          <button
            className="link"
            onClick={() => {
              warn("");
              auth(form === "login" ? "register" : "login");
            }}
          >
            {form === "login" ? "Use an invitation" : "Sign in"}{" "}
            <ArrowRight size={16} />
          </button>
        )}
      </header>
      <div className="psWrap">
        {error && (
          <div className="psAlert" role="alert">
            {error}
          </div>
        )}
        {message && (
          <div role="status" className="psAlert success">
            {message}
          </div>
        )}
        {data &&
          data.mode !== "live" &&
          data.mode !== "manual" &&
          data.mode !== "offline" && (
            <p className="psNotice">
              {data.mode === "sandbox" ? "Sandbox" : "Test payments"} ·
              Fictional clients only. No real charges.
            </p>
          )}
        <fieldset disabled={busy} aria-busy={busy}>
          {!logged ? (
            admin && !api ? (
              <section className="psLogin psPanel">
                <h1>Administration</h1>
                <p>Administration needs the connected service.</p>
                <Link className="link" href="/partners">
                  View partner programme
                </Link>
              </section>
            ) : form && api ? (
              <form
                className="psForm psPanel psLogin"
                onSubmit={(e) => {
                  e.preventDefault();
                  void act({
                    action: form,
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                  });
                }}
              >
                <div className="psKicker">
                  {admin ? "Administration" : "Partner account"}
                </div>
                <h2>{form === "register" ? "Accept invitation" : "Sign in"}</h2>
                {form === "register" && (
                  <>
                    <p>
                      After approval, create and sell invitations without a
                      subscription.
                    </p>
                    <label>
                      Invitation code
                      <input
                        name="invite"
                        required
                        autoComplete="off"
                        maxLength={64}
                        minLength={64}
                      />
                    </label>
                    <label>
                      Business name
                      <input
                        name="name"
                        autoComplete="organization"
                        minLength={2}
                        maxLength={80}
                        required
                      />
                    </label>
                  </>
                )}
                <label>
                  Email
                  <input
                    name="email"
                    autoComplete="username"
                    type="email"
                    maxLength={254}
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    autoComplete={
                      form === "register" ? "new-password" : "current-password"
                    }
                    minLength={12}
                    maxLength={128}
                    required
                  />
                </label>
                {form === "register" && (
                  <small>Use at least 12 characters.</small>
                )}
                <button className="btn">
                  {form === "register" ? "Request approval" : "Sign in"}
                </button>
              </form>
            ) : (
              <section className="psPanel psLogin">
                <div className="psKicker">By invitation only</div>
                <h1>Private studio</h1>
                <p>
                  Please use the sign-in address supplied by your account
                  manager.
                </p>
                <Link className="btn" href="/">
                  Explore invitations
                </Link>
              </section>
            )
          ) : !operator && data.status !== "approved" ? (
            <section className="psPanel psLogin">
              <h2>Application received</h2>
              <p>
                Your account is awaiting approval. Check back here to open your
                studio.
              </p>
              <button className="link" onClick={() => tab("Invitations")}>
                Check status
              </button>
            </section>
          ) : (
            <>
              <div className="psTitle">
                <div>
                  <div className="psKicker">
                    {operator ? "Administration" : "Partner studio"} ·{" "}
                    {new Date(data.month + "-01T00:00:00Z").toLocaleDateString(
                      "en-IN",
                      {
                        month: "long",
                        year: "numeric",
                        timeZone: "Asia/Kolkata",
                      },
                    )}{" "}
                    IST
                  </div>
                  <h1>{operator ? "Sales overview" : data.name}</h1>
                </div>
                {!operator && (
                  <button className="btn small" onClick={() => create()}>
                    <Plus size={17} /> New invitation
                  </button>
                )}
              </div>
              <div className="psMetrics">
                {operator ? (
                  <>
                    <div>
                      Direct sales · B2C
                      <strong>{rupees((data.totals?.b2c ?? 0) / 100)}</strong>
                    </div>
                    <div>
                      Partner sales · B2B
                      <strong>{rupees((data.totals?.b2b ?? 0) / 100)}</strong>
                    </div>
                    <div>
                      Partner applications
                      <strong>
                        {
                          data.partners.filter((p) => p.status === "pending")
                            .length
                        }
                      </strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      Paid this month<strong>{data.monthly}</strong>
                    </div>
                    <div>
                      Signature · next<strong>{rupees(data.rate)}</strong>
                    </div>
                    <div>
                      Client balance due
                      <strong>
                        {rupees(
                          data.projects.reduce(
                            (n, p) => n + p.sale - p.collected,
                            0,
                          ),
                        )}
                      </strong>
                    </div>
                  </>
                )}
              </div>
              {operator && (
                <p className="psHint">
                  All-time confirmed sales in this environment, excluding
                  refunds.
                </p>
              )}
              <nav className="psTabs" aria-label="Workspace">
                {tabs.map((t) => (
                  <button
                    key={t}
                    aria-current={page === t ? "page" : undefined}
                    onClick={() => tab(t)}
                  >
                    {t}
                    {t === "Custom" && data.enquiries?.length
                      ? " (" + data.enquiries.length + ")"
                      : ""}
                    {t === "Activations" && data.activations?.length
                      ? " (" + data.activations.length + ")"
                      : ""}
                  </button>
                ))}
              </nav>
              {operator && data.activations && page === "Activations" && (
                <Activations
                  codeCheckout={data.codeCheckout}
                  orders={data.activations}
                  act={act}
                />
              )}
              {operator && data.pendingUpi && (
                <UpiApprovals orders={data.pendingUpi} act={act} />
              )}
              {page === "Partners" && operator && (
                <>
                  <form
                    className="psPanel psForm"
                    onSubmit={(e) => {
                      e.preventDefault();
                      issue("");
                      void act({
                        action: "invite",
                        email: new FormData(e.currentTarget).get("email"),
                      });
                    }}
                  >
                    <h2>Invite a partner</h2>
                    <p>
                      Send the code privately with the partner sign-in address.
                      It expires in 72 hours. Issuing a new code replaces the
                      last one for this email.
                    </p>
                    <label>
                      Partner email
                      <input
                        name="email"
                        type="email"
                        required
                        maxLength={254}
                        onChange={() => issue("")}
                      />
                    </label>
                    <button className="btn">Create invitation code</button>
                    {code && (
                      <>
                        <label>
                          One-time code
                          <input
                            readOnly
                            value={code}
                            onFocus={(e) => e.target.select()}
                          />
                        </label>
                        <button
                          type="button"
                          className="link"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                "Open " +
                                  new URL(
                                    publicPath("/partners/"),
                                    location.origin,
                                  ).href +
                                  " and choose Use an invitation. Your one-time code is " +
                                  code,
                              );
                              copy(true);
                            } catch {
                              warn("Select and copy the code above.");
                            }
                          }}
                        >
                          {copied
                            ? "Invitation copied"
                            : "Copy partner invitation"}
                        </button>
                      </>
                    )}
                  </form>
                  <Accounts data={data} act={act} />
                </>
              )}
              {page === "Pricing" && card && (
                <>
                  {" "}
                  {pickBand}
                  <Settings
                    key={band + card.revision}
                    band={band}
                    config={card}
                    act={act}
                  />
                </>
              )}
              {page === "Custom" && operator && (
                <section className="psPanel bfQueue">
                  <h2>Custom design enquiries</h2>
                  <p>
                    Discuss the concept, delivery date, exclusivity and fee
                    before accepting any payment. Requests leave this queue
                    after 90 days.
                  </p>
                  <button className="link" onClick={() => tab("Custom")}>
                    Refresh enquiries
                  </button>
                  {!data.enquiries?.length && <p>No open requests.</p>}
                  {data.enquiries?.map((r) => (
                    <article key={r.id} style={{ overflowWrap: "anywhere" }}>
                      <small>
                        #{r.id.slice(0, 8)} · Received{" "}
                        {new Date(r.created).toLocaleDateString("en-IN")}
                      </small>
                      <h3>{r.name}</h3>
                      <a className="link" href={"tel:" + r.phone}>
                        {r.phone}
                      </a>
                      {replyChat(r) && (
                        <a
                          href={replyChat(r)}
                          className="link"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Reply on WhatsApp ↗
                        </a>
                      )}
                      <p>Wedding date · {r.date || "To be decided"}</p>
                      <p style={{ whiteSpace: "pre-wrap" }}>{r.idea}</p>
                      <button
                        className="link"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Permanently remove this enquiry and its contact details?",
                            )
                          )
                            void act(
                              { action: "closeEnquiry", id: r.id },
                              "Enquiry removed.",
                            );
                        }}
                      >
                        Close and delete
                      </button>
                    </article>
                  ))}
                </section>
              )}
              {page === "Insights" && operator && (
                <section className="psPanel">
                  <h2>This month’s activity</h2>
                  <p>
                    Anonymous actions, not unique visitors. Requests are unpaid
                    until confirmed. Sales are separated by channel. Refunds are
                    shown separately.
                  </p>
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        textAlign: "left",
                        minWidth: 460,
                      }}
                    >
                      <thead>
                        <tr>
                          <th>Design</th>
                          <th>Action</th>
                          <th>Count</th>
                          <th>Confirmed / refunded</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.insights?.map((r) => (
                          <tr key={r.slug + r.event}>
                            <td>{getDesign(r.slug)?.name ?? "Storefront"}</td>
                            <td>{r.event.replace("pending", "requests")}</td>
                            <td>{r.n}</td>
                            <td>
                              {r.value && !r.event.endsWith("pending")
                                ? rupees(r.value / 100)
                                : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!data.insights?.length && <p>No activity yet.</p>}
                </section>
              )}
              {page === "Transactions" && (
                <History
                  data={data}
                  page={offset}
                  turn={(n) =>
                    void act({ action: "view", page: n }).then((ok) => {
                      if (ok) turn(n);
                    })
                  }
                />
              )}
              {page === "Invitations" && !operator && (
                <>
                  {pickBand}
                  <Earnings
                    tiers={data.schedule?.[band] ?? data.tiers}
                    paid={data.monthly}
                  />
                  <section className="psPanel">
                    <h2>Invitations</h2>
                    {!data.projects.length ? (
                      <>
                        <p>
                          Add a client, choose an invitation and preview your
                          work before buying.
                        </p>
                        <button className="link" onClick={() => create()}>
                          Start your first invitation →
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="psActions">
                          {searchBox}
                          <label>
                            Status{" "}
                            <select
                              value={filter}
                              onChange={(e) => filterBy(e.target.value)}
                            >
                              <option value="">All invitations</option>
                              <option value="new">Draft</option>
                              <option value="pending">
                                Awaiting activation
                              </option>
                              <option value="paid">Ready to publish</option>
                              <option value="published">Published</option>
                            </select>
                          </label>
                        </div>
                        {!visibleProjects.length && (
                          <p>
                            No matches. Try another name or clear the status
                            filter.
                          </p>
                        )}
                      </>
                    )}
                    {visibleProjects.map((p) => (
                      <div key={p.id} className="psRow">
                        <div>
                          <h3>{p.title}</h3>
                          <p>
                            {clientName(p.customer)} · {getDesign(p.slug)?.name}
                          </p>
                        </div>
                        <div>
                          {p.date} · {p.state === "new" ? "draft" : p.state}
                          <p>
                            Received {rupees(p.collected)} of {rupees(p.sale)}
                          </p>
                        </div>
                        <button className="link" onClick={() => open(p.id)}>
                          {p.state === "pending"
                            ? "Complete activation"
                            : p.state === "paid"
                              ? "Review & publish"
                              : p.state === "new"
                                ? "Continue draft"
                                : "Manage"}{" "}
                          →
                        </button>
                      </div>
                    ))}
                  </section>
                </>
              )}
              {page === "Customers" && (
                <section className="psPanel">
                  <h2>Customers</h2>
                  <button
                    className="btn small"
                    onClick={() => {
                      change(undefined);
                      go("Customer");
                    }}
                  >
                    Add customer
                  </button>
                  {data.customers.length > 0 && searchBox}
                  {data.customers
                    .filter((c) => matches(c.name))
                    .map((c) => (
                      <div className="psRow" key={c.id}>
                        <div>
                          <h3>{c.name}</h3>
                          <p>{c.contact}</p>
                        </div>
                        <button
                          className="link"
                          onClick={() => {
                            change(c);
                            go("Customer");
                          }}
                        >
                          Edit customer
                        </button>
                        <button className="link" onClick={() => create(c.id)}>
                          Create invitation
                        </button>
                      </div>
                    ))}
                </section>
              )}
              {page === "Customer" && (
                <form
                  className="psPanel psForm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    choose("");
                    void act(
                      {
                        action: "customer",
                        id: editing?.id,
                        ...Object.fromEntries(new FormData(e.currentTarget)),
                      },
                      "Customer saved.",
                      editing ? "Customers" : "Templates",
                    );
                  }}
                >
                  <h2>{editing ? "Edit customer" : "Add a customer"}</h2>
                  <label>
                    Customer name
                    <input
                      name="name"
                      required
                      maxLength={80}
                      defaultValue={editing?.name}
                    />
                  </label>
                  <label>
                    Email or phone (optional)
                    <input
                      name="contact"
                      maxLength={120}
                      defaultValue={editing?.contact}
                    />
                  </label>
                  <p>
                    Private to your studio. Add guest-facing contacts separately
                    in the invitation.
                  </p>
                  <button className="btn">
                    {editing ? "Save customer" : "Save & choose design"}
                  </button>
                </form>
              )}
              {page === "Templates" && (
                <section className="psBlock">
                  <h2>Choose a design</h2>
                  <div className="psActions">
                    {data.customers.length > 0 && (
                      <label>
                        Customer
                        <select
                          value={client || data.customers[0].id}
                          onChange={(e) => choose(e.target.value)}
                        >
                          {data.customers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <button
                      className="link"
                      onClick={() => {
                        change(undefined);
                        go("Customer");
                      }}
                    >
                      + Add customer
                    </button>
                  </div>
                  <div className="psGallery">
                    {catalogue.map((d) => (
                      <article key={d.id}>
                        <Image
                          width={350}
                          height={280}
                          src={d.listing?.image ?? d.thumbnail}
                          alt=""
                        />
                        <h3>{d.name}</h3>
                        <small>{bandFor(d.id)}</small>
                        <div className="psActions">
                          <Link
                            className="link"
                            href={"/preview/" + d.slug}
                            target="_blank"
                            rel="noopener"
                          >
                            Demo ↗
                          </Link>
                          <button
                            className="btn small"
                            onClick={() => {
                              if (!data.customers.length) {
                                change(undefined);
                                go("Customer");
                                return;
                              }
                              choose(client || data.customers[0].id);
                              design(d.slug);
                              go("Intake");
                            }}
                          >
                            Create ·{" "}
                            {rupees(
                              data.schedule?.[bandFor(d.id)]
                                ?.filter((t) => t.from <= data.monthly + 1)
                                .at(-1)?.price ?? data.rate,
                            )}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
              {page === "Order" && project && (
                <Order
                  key={project.id + "-" + project.version}
                  project={project}
                  customer={clientName(project.customer)}
                  act={act}
                  onEdit={() => go("Edit")}
                  onPreview={() => go("Preview")}
                />
              )}
            </>
          )}
        </fieldset>
      </div>
    </main>
  );
}

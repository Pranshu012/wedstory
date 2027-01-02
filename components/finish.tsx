"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Eye,
  MessageCircle,
  Share2,
  FolderHeart,
  QrCode,
} from "lucide-react";
import { comparePath } from "@/lib/comparison";
import { ResponseLink } from "./response-link";
import { OfflineOrder } from "./offline";
import { UpiPanel } from "./upi";
import { Logo } from "./ornament";
import Image from "./site-image";
import { Modal } from "./dialog";
import { drafts, type Draft } from "@/lib/drafts";
import { getDesign, sample } from "@/lib/catalogue";
import { displayDate, type WeddingContent } from "@/lib/content";
import { VisitCount } from "./market";
import { bandFor, rupees } from "@/lib/brand";
import { guestSnapshot, type Command, type Receipt } from "@/lib/delivery";
import {
  api,
  guestUrl,
  publishedUrl,
  requestOrder,
  returnDraft,
} from "@/lib/owner";

export function SharePanel({
  url,
  data,
  example,
}: {
  url: string;
  data: WeddingContent;
  example: boolean;
}) {
  const title = data.partner1.name + " & " + data.partner2.name;
  const [message, write] = useState(
    example
      ? "Try this sample wedding invitation for " + title + "."
      : "We’d love to celebrate with you! Join " +
          title +
          " on " +
          displayDate(data.date) +
          ".",
  );
  const [notice, say] = useState(""),
    [code, setCode] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const text = [message.trim(), url].filter(Boolean).join("\n");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      say("Guest link copied.");
    } catch {
      field.current?.focus();
      field.current?.select();
      say("Select and copy the link above.");
    }
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, text: message.trim(), url });
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        say("Use Copy link to share in another app.");
    }
  }
  async function qr() {
    try {
      const QR = await import("qrcode");
      setCode(
        await QR.toDataURL(url, {
          width: 1024,
          margin: 4,
          errorCorrectionLevel: "M",
          color: { dark: "#4a1824", light: "#ffffff" },
        }),
      );
    } catch {
      say("Could not create the QR code. Use Copy link instead.");
    }
  }
  return (
    <div className="sharePanel">
      <a className="link" target="_blank" rel="noopener noreferrer" href={url}>
        <Eye size={17} />
        Open {example ? "sample" : "guest"} invitation{" "}
        <ArrowUpRight size={16} />
      </a>
      <label>
        Guest link
        <input
          ref={field}
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
        />
      </label>
      <label>
        Your message
        <textarea
          rows={3}
          maxLength={600}
          value={message}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <a
        className="btn sendWedding"
        href={"https://wa.me/?text=" + encodeURIComponent(text)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={20} />
        Share on WhatsApp
      </a>
      <div className="shareOptions">
        <button onClick={copy}>
          <Copy size={18} />
          Copy link
        </button>
        <button onClick={qr}>
          <QrCode size={18} />
          QR code
        </button>
        {typeof navigator.share === "function" && (
          <button onClick={share}>
            <Share2 size={18} />
            More apps
          </button>
        )}
      </div>
      <div role="status">{notice}</div>
      {code && (
        <Modal
          label="Invitation QR code"
          close={() => setCode("")}
          style="qrDialog"
        >
          <h2>{example ? "Sample QR code" : "Your QR code"}</h2>
          <Image
            src={code}
            unoptimized
            width={256}
            height={256}
            alt="Scan to open the guest invitation"
          />
          <p>
            {example
              ? "Opens a fictional wedding."
              : "Print this on your stationery. It works while this link is active."}
          </p>
          <a
            className="btn"
            href={code}
            download={
              example ? "sample-invitation.png" : "wedding-invitation.png"
            }
          >
            <Download size={18} />
            Save QR code
          </a>
        </Modal>
      )}
    </div>
  );
}

export function Finish() {
  const params = useSearchParams(),
    ref = params.get("order"),
    id = params.get("draft");
  const [draft, load] = useState<Draft | null>(),
    [order, put] = useState<Receipt>(),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  const [demo, show] = useState(false),
    [consent, approve] = useState(false),
    [change, edit] = useState(false),
    [confirm, ask] = useState(false);
  const [feedback, say] = useState("");
  useEffect(() => {
    let active = true;
    async function init() {
      const key = ref ? returnDraft(ref) : id;
      const value = key ? await drafts.find(key) : undefined;
      if (!value || !getDesign(value.slug)) throw Error();
      if (!active) return;
      load(value);
      if (ref) {
        location.replace(location.pathname + "?draft=" + value.id);
        return;
      }
      if (api) {
        try {
          const receipt = await requestOrder(value, "status");
          if (active) put(receipt);
        } catch {
          if (active)
            warn("Couldn’t check your order. Refresh before paying again.");
        }
      }
    }
    void init().catch(() => {
      if (active) load(null);
    });
    return () => {
      active = false;
    };
  }, [id, ref]);
  if (draft === undefined)
    return (
      <div className="loading" role="status">
        Opening your invitation…
      </div>
    );
  if (!draft)
    return (
      <main className="empty">
        <h1>Open your saved invitation</h1>
        <p>
          Use the browser where you created it. If you paid on another device,
          return to the original project to check your order.
        </p>
        <Link href="/dashboard" className="btn">
          My Projects
        </Link>
      </main>
    );
  const design = getDesign(draft.slug)!;
  const example = demo && (!api || !!order?.checkoutPaused);
  // The caption and share message must match the published version until an update is approved.
  const publicCopy = !change && order?.published;
  const data = example
    ? sample(design)
    : publicCopy
      ? {
          ...draft.data,
          partner1: { name: publicCopy.first },
          partner2: { name: publicCopy.second },
          date: publicCopy.date,
        }
      : draft.data;
  const shared = example || !!order?.guest;
  const paid = order?.state === "paid" || !!order?.guest;
  const pending = order?.state === "pending";
  const review = paid && (!shared || change);
  const current = order ? order.amount / 100 : design.price;
  const standard = order?.standard ? order.standard / 100 : design.price;
  const price = rupees(current);
  const guest = example
    ? guestUrl("sample=" + design.slug, design.slug)
    : order?.guest
      ? publishedUrl(order.guest, design.slug)
      : "";
  const trial = order?.mode === "sandbox";
  async function act(
    action: Command["action"],
    buyer?: Command["buyer"],
    activation?: string,
  ) {
    if (!draft || busy) return;
    wait(true);
    warn("");
    say("");
    try {
      if (action === "publish") {
        if (!consent) throw Error("Confirm the guest version first.");
        const saved = await drafts.find(draft.id);
        if (!saved || saved.updated !== draft.updated)
          throw Error(
            "The draft changed. Refresh to review your latest edits.",
          );
      }
      const next = await requestOrder(
        draft,
        action,
        order,
        action === "publish" ? guestSnapshot(draft, true) : undefined,
        buyer,
        activation,
      );
      put(next);
      if (next.checkout) {
        location.assign(next.checkout);
        return;
      }
      if (action === "rotateResponses")
        say("Private link replaced. Previous copies no longer work.");
      if (action === "withdraw")
        say("Link disabled. The old link and QR code no longer work.");
      if (action === "publish" && next.state === "published")
        say(
          order?.guest
            ? "Invitation updated. Your link and QR code are unchanged."
            : "Your guest link is ready.",
        );
      if (action === "status" && next.state === "pending")
        say(
          next.codeIssued
            ? "Your code is ready. Check your WhatsApp conversation."
            : next.mode === "offline"
              ? "Awaiting confirmation from the studio. Your request is saved."
              : "No confirmed payment yet. If you’ve paid, wait a moment and check again.",
        );
      approve(false);
      edit(false);
      ask(false);
      window.scrollTo(0, 0);
    } catch (e) {
      warn(
        e instanceof Error && e.name === "Error"
          ? e.message
          : "Connection interrupted. Check your order before retrying.",
      );
      ask(false);
    } finally {
      wait(false);
    }
  }
  const title = example
    ? "Try sharing a sample"
    : review
      ? change
        ? "Update your invitation"
        : "Ready to publish?"
      : shared
        ? "Invite your guests"
        : pending
          ? order?.mode === "offline"
            ? "Awaiting activation"
            : "Check your payment"
          : "Make it yours";
  return (
    <main className="handoff">
      <header>
        <Logo />
        <Link href="/dashboard" className="link">
          <FolderHeart size={17} />
          My Projects
        </Link>
      </header>
      <div className="handoffSheet">
        <div className="keepsake">
          <Image
            src={design.listing?.image ?? design.thumbnail}
            fill
            sizes="(max-width:760px) 100vw, 480px"
            alt=""
            preload
          />
          <div>
            <small>{design.name}</small>
            <h2>
              {data.partner1.name} <i>&amp;</i> {data.partner2.name}
            </h2>
            <p>{displayDate(data.date)}</p>
          </div>
        </div>
        <section aria-busy={busy}>
          <div className="eyebrow">
            {example
              ? "Sharing demo"
              : paid
                ? order?.mode === "offline"
                  ? "Invitation activated"
                  : order?.mode === "live" || order?.mode === "manual"
                    ? "Payment confirmed"
                    : "Test order · No charge"
                : "Your wedding invitation"}
          </div>
          <h1>{title}</h1>
          {feedback && (
            <p role="status" className="deliveryNote">
              {feedback}
            </p>
          )}
          {error && (
            <p className="error" role="alert">
              {error}{" "}
              <button className="link" onClick={() => location.reload()}>
                Refresh
              </button>
            </p>
          )}
          {paid && order && !example && (
            <ResponseLink
              key={order.responseKey}
              order={order}
              disabled={busy}
              rotate={() => void act("rotateResponses")}
            />
          )}
          {api && !order && !error && <p>Checking your order…</p>}
          {order?.state === "refunded" ? (
            <p>Your payment was refunded. Guest access has been disabled.</p>
          ) : review ? (
            <>
              <p>
                {change
                  ? "Replace the published version without changing your link."
                  : "Your invitation is still private. Publish when you’re ready to send the link."}
              </p>
              <a
                className="link"
                target="_blank"
                rel="noopener noreferrer"
                href={guestUrl("preview=" + draft.id)}
              >
                <Eye size={17} />
                Check guest view
              </a>
              <div className="deliveryNote">
                Anyone with the link can view and forward your wedding details,
                photos and contact information.{" "}
                {draft.data.enabled.rsvp
                  ? "RSVP replies will go to your private dashboard."
                  : "RSVP is off. Enable it under Style to collect replies."}
              </div>
              <label className="confirmGuest">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => approve(e.target.checked)}
                />
                I’ve reviewed the invitation and have permission to share its
                details and media.
              </label>
              <button
                className="btn"
                disabled={busy || !consent}
                onClick={() => act("publish")}
              >
                {change ? "Publish changes" : "Publish invitation"}
                <ArrowRight size={18} />
              </button>
              {change && (
                <button
                  className="link"
                  onClick={() => {
                    edit(false);
                    approve(false);
                  }}
                >
                  Keep current version
                </button>
              )}
            </>
          ) : shared ? (
            <>
              <p>
                {example
                  ? "This link opens a fictional wedding on any device. Your own invitation stays private."
                  : "Anyone with the link can open your published invitation without an account."}
              </p>
              {example && (
                <Link
                  className="link"
                  href="/responses?sample=1"
                  target="_blank"
                >
                  See a sample RSVP dashboard
                </Link>
              )}
              <SharePanel
                key={guest}
                url={guest}
                data={data}
                example={example}
              />
              {example ? (
                <button
                  className="link"
                  onClick={() => {
                    show(false);
                    window.scrollTo(0, 0);
                  }}
                >
                  Back to my invitation
                </button>
              ) : (
                <>
                  <p className="ownerNote">
                    Version {order?.revision} · Edits stay private until you
                    publish them.
                  </p>
                  <div className="manageGuest">
                    <button
                      className="link"
                      onClick={() => {
                        edit(true);
                        say("");
                        window.scrollTo(0, 0);
                      }}
                    >
                      Publish changes
                    </button>
                    <button className="link" onClick={() => ask(true)}>
                      Disable link
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            (!api || order) && (
              <>
                {!pending && <VisitCount event="Review" slug={design.slug} />}
                <div className="bfReview">
                  <small>{bandFor(design.id)} collection</small>
                  <h2>
                    {data.partner1.name} <i>&amp;</i> {data.partner2.name}
                  </h2>
                  <p>
                    {design.opening.name} ·{" "}
                    {new Date(data.date + "T12:00").toLocaleDateString(
                      "en-IN",
                      { dateStyle: "long" },
                    )}
                  </p>
                </div>
                <ul>
                  {[
                    "A guest link without a guest login",
                    ...(data.enabled.rsvp && design.sections.includes("rsvp")
                      ? ["Your private RSVP dashboard"]
                      : []),
                    "WhatsApp sharing and a printable QR code",
                    "Update details without changing the link",
                  ].map((item) => (
                    <li key={item}>
                      <Check size={16} />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="offerTotal">
                  <span>
                    One-time payment
                    {current < standard && (
                      <small style={{ display: "block" }}>
                        Studio rate · No subscription
                      </small>
                    )}
                  </span>
                  <strong>{price}</strong>
                </div>
                {order?.mode === "offline" && order.checkoutPaused ? (
                  <p className="deliveryNote">
                    Activation requests are temporarily paused. Your draft is
                    saved on this device.
                  </p>
                ) : !api || order?.checkoutPaused ? (
                  <>
                    <UpiPanel />
                    <p className="deliveryNote">
                      Demo only. Payments and publishing are off. Try sharing a
                      sample invitation without sending your details.
                    </p>
                    <button
                      className="btn"
                      onClick={() => {
                        show(true);
                        window.scrollTo(0, 0);
                      }}
                    >
                      Try guest sharing <ArrowRight size={18} />
                    </button>
                    <a
                      className="link"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={guestUrl("preview=" + draft.id)}
                    >
                      <Eye size={16} />
                      See my guest view on this device
                    </a>
                  </>
                ) : order?.mode === "offline" ? (
                  <OfflineOrder
                    order={order}
                    busy={busy}
                    redeem={(code) => void act("redeem", undefined, code)}
                    template={design.name}
                    submit={(buyer) => void act("checkout", buyer)}
                    refresh={() => void act("status")}
                  />
                ) : order?.mode === "manual" ? (
                  pending ? (
                    <>
                      <UpiPanel order={order} />
                      <button
                        className="btn"
                        disabled={busy}
                        onClick={() => act("status")}
                      >
                        Check payment
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn"
                      disabled={busy}
                      onClick={() => act("checkout")}
                    >
                      Pay {price} by UPI
                    </button>
                  )
                ) : (
                  <>
                    {order?.mode !== "live" && (
                      <p className="deliveryNote">
                        Test checkout · No real payment. Use fictional details
                        only.
                      </p>
                    )}
                    {pending ? (
                      <>
                        <p>
                          Already paid? Check the payment here before trying
                          again.
                        </p>
                        <button
                          className="btn"
                          disabled={busy}
                          onClick={() => act("status")}
                        >
                          Check payment
                        </button>
                      </>
                    ) : (
                      <p className="ownerNote">
                        Keep this browser’s site data to manage your order. Your
                        private RSVP link is available after payment.
                      </p>
                    )}
                    <button
                      className={pending ? "link" : "btn"}
                      disabled={busy}
                      onClick={() =>
                        act(trial && pending ? "simulate" : "checkout")
                      }
                    >
                      {trial
                        ? pending
                          ? "Simulate payment"
                          : "Start test checkout"
                        : pending
                          ? "Resume checkout"
                          : "Pay " + price + " with Razorpay"}
                      <ArrowRight size={18} />
                    </button>
                  </>
                )}
              </>
            )
          )}
          {!example && (
            <div className="manageGuest">
              <Link
                className="link"
                href={"/create/" + draft.slug + "?draft=" + draft.id}
              >
                Edit details
              </Link>
              <Link
                className="link"
                href={
                  paid || pending
                    ? "/preview/" + draft.slug + "?draft=" + draft.id
                    : comparePath(draft.id)
                }
              >
                {paid || pending ? "Preview draft" : "Compare designs"}{" "}
                <Eye size={16} />
              </Link>
            </div>
          )}
          {order?.reference && (
            <details className="orderInfo">
              <summary>Order details</summary>
              <p>
                {price} · {order.state} · {order.mode}
              </p>
              <p>Reference {order.reference}</p>
              <p>
                Manage this project from My Projects in this browser. Keep this
                reference for support.
              </p>
            </details>
          )}
        </section>
      </div>
      {confirm && (
        <Modal style="qrDialog" close={() => ask(false)} label="Disable link">
          <h2>Disable this link?</h2>
          <p>
            Guests will lose access. Publishing again creates a new link and QR
            code. Your draft and order stay here.
          </p>
          <button
            disabled={busy}
            className="btn"
            onClick={() => act("withdraw")}
          >
            Disable guest link
          </button>
          <button className="link" onClick={() => ask(false)}>
            Cancel
          </button>
        </Modal>
      )}
    </main>
  );
}

"use client";
import { useDeviceFit } from "./device-fit";
import { ReplyChannel } from "./live-reply";
import { GuestLink } from "./guest-tools";
import { useContext, useEffect, useRef, useCallback, useState } from "react";
import { publicPath } from "@/lib/assets";
import { getDraftDesign } from "@/lib/catalogue";
import type { WeddingContent } from "@/lib/content";
import { Cover } from "./covers";

const originalDesign = getDraftDesign("palace-garden-original");

type Props = {
  data: WeddingContent;
  startOpen?: boolean;
  step?: number;
  target?: string;
  onPage?: (open: boolean) => void;
};
export function OriginalInvitation({
  data,
  startOpen = false,
  step,
  target,
  onPage,
}: Props) {
  const channel = useContext(ReplyChannel);
  const guestLink = useContext(GuestLink);
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const sync = useCallback(() => {
    const guest = frame.current?.contentWindow;
    if (!guest) return false;
    try {
      if (
        guest.location.origin !== window.location.origin ||
        !guest.showInvitation
      )
        return false;
      guest.shareURL =
        guestLink ??
        (step !== undefined || new URLSearchParams(location.search).has("draft")
          ? ""
          : new URL(publicPath("/folio/guest.html"), location.origin).href);
      guest.replyChannel = channel;
      guest.onInvitationOpen = () => onPage?.(true);
      guest.showInvitation(data, startOpen, step, target);
      return true;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "SecurityError"))
        throw error;
      return false;
    }
  }, [data, startOpen, step, target, onPage, guestLink, channel]);
  useEffect(() => {
    sync();
  }, [sync]);
  useDeviceFit(frame);
  return (
    <div className="invitation originalFrame">
      {!ready && originalDesign && (
        <div className="previewBoot originalBoot" aria-hidden="true">
          <Cover
            design={originalDesign}
            data={data}
            thumb
            priority
            sizes="340px"
          />
          <span className="previewBootPill">Opening preview…</span>
        </div>
      )}
      <iframe
        ref={frame}
        src={publicPath("/folio/guest.html")}
        title="Palace Garden Original invitation"
        allow="web-share; clipboard-write"
        onLoad={() => {
          if (sync()) setReady(true);
        }}
        style={{
          height: "100%",
          width: "100%",
          border: 0,
          display: "block",
          transformOrigin: "top left",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.24s ease-out",
        }}
      />
    </div>
  );
}

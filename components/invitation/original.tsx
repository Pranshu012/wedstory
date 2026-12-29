"use client";
import { useDeviceFit } from "./device-fit";
import { ReplyChannel } from "./live-reply";
import { GuestLink } from "./guest-tools";
import { useContext, useEffect, useRef, useCallback } from "react";
import { publicPath } from "@/lib/assets";
import type { WeddingContent } from "@/lib/content";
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
  const sync = useCallback(() => {
    const guest = frame.current?.contentWindow;
    if (!guest) return;
    try {
      if (
        guest.location.origin !== window.location.origin ||
        !guest.showInvitation
      )
        return;
      guest.shareURL =
        guestLink ??
        (step !== undefined || new URLSearchParams(location.search).has("draft")
          ? ""
          : new URL(publicPath("/folio/guest.html"), location.origin).href);
      guest.replyChannel = channel;
      guest.onInvitationOpen = () => onPage?.(true);
      guest.showInvitation(data, startOpen, step, target);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "SecurityError"))
        throw error;
    }
  }, [data, startOpen, step, target, onPage, guestLink, channel]);
  useEffect(sync, [sync]);
  useDeviceFit(frame);
  return (
    <div className="invitation originalFrame">
      <iframe
        ref={frame}
        src={publicPath("/folio/guest.html")}
        title="Palace Garden Original invitation"
        allow="web-share; clipboard-write"
        onLoad={sync}
        style={{
          height: "100%",
          width: "100%",
          border: 0,
          display: "block",
          transformOrigin: "top left",
        }}
      />
    </div>
  );
}

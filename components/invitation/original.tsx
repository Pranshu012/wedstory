"use client";
import { useEffect, useRef, useCallback } from "react";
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
        step !== undefined || new URLSearchParams(location.search).has("draft")
          ? ""
          : new URL(publicPath("/folio/guest.html"), location.origin).href;
      guest.onInvitationOpen = () => onPage?.(true);
      guest.showInvitation(data, startOpen, step, target);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "SecurityError"))
        throw error;
    }
  }, [data, startOpen, step, target, onPage]);
  useEffect(sync, [sync]);
  // Lay out the guest at device resolution, then fit it into the miniature.
  // Live previews use the actual browser width and need no scaling.
  useEffect(() => {
    const iframe = frame.current;
    const viewport = iframe?.parentElement;
    const screen = viewport?.closest(".screen");
    if (!iframe || !viewport || !screen) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const scale = Math.min(
        1,
        width / (screen.classList.contains("wide") ? 1280 : 390),
      );
      iframe.style.width = Math.round(width / scale) + "px";
      iframe.style.height = Math.round(height / scale) + "px";
      iframe.style.transform = "scale(" + scale + ")";
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);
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

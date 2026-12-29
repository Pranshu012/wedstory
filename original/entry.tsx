import {
  ReplyChannel,
  type Channel,
} from "../components/invitation/live-reply";
import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import { originalWedding } from "../lib/original";
import type { WeddingContent } from "../lib/content";
import PalaceGardenTemplate from "./templates/palace-garden/v1/PalaceGardenTemplate";
import { snapshot } from "./snapshot";
declare global {
  interface Window {
    inlineAssets?: Record<string, string>;
    startOpen?: boolean;
    onInvitationOpen?: () => void;
    shareURL?: string;
    replyChannel?: Channel | null;
    showInvitation?: (
      data: WeddingContent,
      open: boolean,
      step?: number,
      target?: string,
    ) => void;
  }
}
const root = createRoot(document.getElementById("guest")!);
function Guest({
  data,
  step,
  target,
}: {
  data: WeddingContent;
  step?: number;
  target?: string;
}) {
  useEffect(() => {
    if (!window.startOpen) return;
    const selector =
      target === ".rsvp" || (step === 4 && data.enabled.rsvp)
        ? "#rsvp"
        : target === ".schedule article:last-of-type"
          ? "#program a:last-of-type"
          : target?.startsWith(".schedule") || step === 2
            ? "#program"
            : target === ".gallery"
              ? "#photos"
              : target === ".story" || step === 3
                ? "#intro"
                : "header";
    const frame = requestAnimationFrame(() =>
      Array.from(document.querySelectorAll(selector))
        .at(-1)
        ?.scrollIntoView({ behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [step, target, data.enabled.rsvp]);
  return (
    <PalaceGardenTemplate
      content={snapshot(data)}
      countdown={data.enabled.countdown}
      rsvp={data.enabled.rsvp ? data.rsvp : undefined}
    />
  );
}
window.showInvitation = (data, open, step, target) => {
  window.startOpen ??= open;
  document.title =
    data.partner1.name + " & " + data.partner2.name + " | Wedding Invitation";
  root.render(
    <ReplyChannel.Provider value={window.replyChannel ?? null}>
      <Guest data={data} step={step} target={target} />
    </ReplyChannel.Provider>,
  );
};
document.addEventListener("click", (event) => {
  if (
    event.target instanceof Element &&
    event.target.closest('a[href="#demo"]')
  ) {
    event.preventDefault();
    document.querySelector<HTMLDialogElement>("#sample")?.showModal();
  }
});
window.shareURL =
  location.protocol === "file:" ? "" : location.origin + location.pathname;
if (window.parent === window) {
  const previewReply =
    originalWedding.enabled.rsvp &&
    new URLSearchParams(location.search).get("view") === "rsvp";
  window.showInvitation(
    originalWedding,
    previewReply,
    undefined,
    previewReply ? ".rsvp" : undefined,
  );
}

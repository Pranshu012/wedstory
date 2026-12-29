"use client";
import { useLayoutEffect, useRef } from "react";
import type { WeddingContent } from "@/lib/content";
import { hasContact } from "@/lib/contacts";
import { useDeviceFit, useTourAlignment, alignChapter } from "./device-fit";

export type BookOptions = {
  target?: string;
  step?: number;
  startOpen?: boolean;
};
export function useBookReader(
  data: WeddingContent,
  prefix: "lk" | "bl" | "ga" | "ba" | "js",
  { target, step, startOpen }: BookOptions,
) {
  const stage = useRef<HTMLDivElement>(null),
    reader = useRef<HTMLDivElement>(null);
  const hi = data.language === "Hindi",
    settings = data.rooftops;
  const plan = settings?.timeline !== false || settings?.venue !== false,
    reply = data.enabled.rsvp,
    help = hasContact(data);
  const kin =
    !!data.portrait ||
    [data.partner1, data.partner2].some(
      (p) =>
        p.bio?.trim() || (settings?.families !== false && p.family?.trim()),
    );
  const story = data.enabled.story && !!data.story.trim(),
    album = data.enabled.gallery && !!data.gallery.length;
  const jump =
    target ||
    (startOpen
      ? step === 0
        ? "." + prefix + "Cover"
        : step === 2 && plan
          ? ".schedule"
          : step === 3 && kin
            ? "." + prefix + "Kin"
            : step === 3 && story
              ? ".story"
              : step === 3 && album
                ? ".gallery"
                : step === 4 && reply
                  ? ".rsvp"
                  : "." + prefix + "Letter"
      : "");
  useDeviceFit(stage);
  useTourAlignment(reader, target);
  useLayoutEffect(() => {
    const root = reader.current!,
      dest = jump && root.querySelector<HTMLElement>(jump);
    if (dest) alignChapter(root, dest);
  }, [jump]);
  function go(selector: string) {
    const root = reader.current!,
      dest = root.querySelector<HTMLElement>(selector);
    if (dest) {
      alignChapter(root, dest);
      dest.focus({ preventScroll: true });
    }
  }
  const schedule =
    settings?.timeline === false
      ? hi
        ? "स्थान"
        : "Venues"
      : hi
        ? "कार्यक्रम"
        : "View schedule";
  return {
    stage,
    reader,
    hi,
    settings,
    plan,
    reply,
    help,
    kin,
    story,
    album,
    go,
    schedule,
  };
}

"use client";

import React from "react";
import { Mail } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { WeddingCountdown } from "../../../../components/interactive/countdown/WeddingCountdown";
import { RoyalPaperTexture } from "../components/RoyalArchMotifs";

interface PalaceCountdownSectionProps {
  eventDate: string;
  showReply: boolean;
  eventStartTime?: string;
  timezone?: string;
}

export function PalaceCountdownSection({
  eventDate,
  showReply,
  eventStartTime = "18:00",
  timezone = "Asia/Kolkata",
}: PalaceCountdownSectionProps) {
  const reduce = useReducedMotion();
  function goToReply() {
    const section = document.getElementById("rsvp");
    section?.querySelector("h2")?.focus({ preventScroll: true });
    section?.scrollIntoView({
      block: "center",
      behavior: reduce ? "instant" : "smooth",
    });
  }
  return (
    <section className="relative py-12 sm:py-14 px-4 bg-gradient-to-b from-[#FFF6E9] via-[#F4E7D5] to-[#FFF6E9] border-y border-[#C5A052]/35 overflow-hidden">
      <RoyalPaperTexture opacity={0.12} />
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <WeddingCountdown
          eventDate={eventDate}
          eventStartTime={eventStartTime}
          timezone={timezone}
          title="Until We Celebrate"
          variant="palace"
        />
        {showReply && (
          <button type="button" className="replyJump" onClick={goToReply}>
            <Mail size={16} />
            RSVP
          </button>
        )}
      </div>
    </section>
  );
}

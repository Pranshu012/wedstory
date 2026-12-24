"use client";

import { PalaceRsvpSection } from "./sections/PalaceRsvpSection";
import type { WeddingContent } from "../../../../lib/content";
import React, { useState } from "react";
import { ParchmentBackground } from "./components/ParchmentBackground";
import { PalaceScrollProgress } from "./components/PalaceScrollProgress";
import { PalaceHeroSection } from "./sections/PalaceHeroSection";
import { PalaceCountdownSection } from "./sections/PalaceCountdownSection";
import { PalaceStorySection } from "./sections/PalaceStorySection";
import { PalaceFamilySection } from "./sections/PalaceFamilySection";
import { PalaceItinerarySection } from "./sections/PalaceItinerarySection";
import { PalaceGallerySection } from "./sections/PalaceGallerySection";
import { PalaceVenueSection } from "./sections/PalaceVenueSection";
import { PalaceContactSection } from "./sections/PalaceContactSection";
import { PalaceFooterSection } from "./sections/PalaceFooterSection";
import { isGroomSideSlug } from "../../../side";
import { RoyalAudioPlayer } from "../../../components/interactive/audio-player/RoyalAudioPlayer";
import {
  FloatingShareButton,
  WeddingShareModal,
} from "../../../components/interactive/share/WeddingShareControl";

import type { PublicWeddingSnapshot } from "../../../modules/publishing/domain/public-snapshot.schema";
import { Initials } from "../../../components/shared/CoupleMonogram";
export function PalaceGardenTemplate({
  content,
  countdown,
  rsvp,
}: {
  content: PublicWeddingSnapshot;
  countdown: boolean;
  rsvp?: WeddingContent["rsvp"];
}) {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const isGroomFirst = isGroomSideSlug(content.slug);
  const coupleNames = isGroomFirst
    ? `${content.couple.groom.fullName} & ${content.couple.bride.fullName}`
    : `${content.couple.bride.fullName} & ${content.couple.groom.fullName}`;

  return (
    <Initials.Provider
      value={[content.couple.groom.fullName, content.couple.bride.fullName]
        .map((n) => Array.from(n.trim())[0] || "")
        .join("")}
    >
      <ParchmentBackground
        className="antialiased selection:bg-[#721F37] selection:text-[#FFF6E9]"
        style={{
          fontFamily: "Cormorant Garamond, Georgia, serif",
        }}
      >
        {/* Subtle Top Scroll Progress Hairline */}
        <PalaceScrollProgress />

        {/* 1. Hero Opening (Preserved Rajasthani Courtyard Backdrop & Burgundy Curtain Entrance) */}
        <PalaceHeroSection content={content} />

        {/* 2. Wedding Countdown Transition Band (Warm Parchment & Gold) */}
        {countdown && (
          <PalaceCountdownSection
            showReply={!!rsvp}
            eventDate={content.eventDate}
            eventStartTime={content.eventStartTime || "18:00"}
            timezone={content.timezone || "Asia/Kolkata"}
          />
        )}

        {/* 3. Couple Introduction & Invitation Note (Champagne Ivory #FFF6E9) */}
        {content.couple.story && (
          <PalaceStorySection
            couple={content.couple}
            groomFirst={isGroomFirst}
          />
        )}

        {/* 4. Family Section (Warm Sandstone #EDE0CE, Two Symmetrical Columns) */}
        {content.family.length > 0 && (
          <PalaceFamilySection
            family={content.family}
            groomFirst={isGroomFirst}
          />
        )}

        {/* 5. Wedding Celebrations / Event Timeline (Rich Deep Burgundy #54172C Centerpiece) */}
        <PalaceItinerarySection schedule={content.schedule} content={content} />

        {/* 6. Photo Gallery (Champagne Ivory #FFF6E9, Editorial Masonry) */}
        {content.gallery.length > 0 && (
          <PalaceGallerySection
            key={content.gallery.length}
            items={content.gallery}
            coupleNames={coupleNames}
          />
        )}

        {/* 7. Venue & Framed Google Maps (Warm Sandstone #EDE0CE) */}
        {content.isVenueEnabled && content.venue && (
          <PalaceVenueSection
            venue={content.venue}
            isEnabled={content.isVenueEnabled}
          />
        )}

        {rsvp && <PalaceRsvpSection rsvp={rsvp} coupleNames={coupleNames} />}
        {/* 8. Contact / Get in Touch (Champagne Ivory #FFF6E9) */}
        <PalaceContactSection contacts={content.contacts} />

        {/* 9. Deep Burgundy Palace Arch Footer */}
        <PalaceFooterSection
          coupleNames={coupleNames}
          onOpenShare={() => setIsShareOpen(true)}
        />

        {/* Floating Share Action & Share Modal */}
        <FloatingShareButton
          onClick={() => setIsShareOpen(true)}
          coupleNames={coupleNames}
        />
        {isShareOpen && (
          <WeddingShareModal
            content={content}
            isOpen={isShareOpen}
            onClose={() => setIsShareOpen(false)}
          />
        )}

        {/* 9. Floating Background Audio Player (Explicit Playback) */}
        <RoyalAudioPlayer
          audioUrl={content.interactive?.backgroundMusicUrl}
          trackTitle={content.interactive?.musicTitle}
          variant="palace"
        />
      </ParchmentBackground>
    </Initials.Provider>
  );
}

export default PalaceGardenTemplate;

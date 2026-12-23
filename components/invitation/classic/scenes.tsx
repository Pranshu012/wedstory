import type { ReactNode } from "react";
import { displayDate, directions, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { PalaceHeroSection } from "./sections/PalaceHeroSection";
import { PalaceStorySection } from "./sections/PalaceStorySection";
import { PalaceItinerarySection } from "./sections/PalaceItinerarySection";
import { PalaceVenueSection } from "./sections/PalaceVenueSection";
import { PalaceFamilySection } from "./sections/PalaceFamilySection";
import { PalacePhotoDeck } from "./components/PalacePhotoDeck";
export function ClassicScenes({
  data,
  date,
  plan,
}: {
  data: WeddingContent;
  date: ReactNode;
  plan: ReactNode;
}) {
  const { partner1: a, partner2: b, events } = data;
  const family = [a, b].flatMap((partner, i) =>
    partner.family?.trim()
      ? [
          {
            side: i === 0 ? ("bride" as const) : ("groom" as const),
            name: partner.family,
            relation: partner.name,
          },
        ]
      : [],
  );
  const featured = events.find((e) => e.date === data.date) ?? events[0];
  const profile = (p: typeof a) => ({
    fullName: p.name,
    bio: p.bio,
    avatarUrl: data.portrait,
  });
  return (
    <>
      <div data-chapter="date" tabIndex={-1}>
        <PalaceHeroSection data={data}>
          <div className="pgInside classicDate">{date}</div>
        </PalaceHeroSection>
      </div>
      {data.enabled.story && data.story && (
        <div className="story" data-chapter="story" tabIndex={-1}>
          <PalaceStorySection
            couple={{ bride: profile(a), groom: profile(b), story: data.story }}
          />
        </div>
      )}
      {!!family.length && (
        <div data-chapter="family" tabIndex={-1}>
          <PalaceFamilySection family={family} />
        </div>
      )}
      <div className="schedule" data-chapter="events" tabIndex={-1}>
        <PalaceItinerarySection
          schedule={events.map((e, i) => ({
            id: String(i),
            name: e.title,
            date: displayDate(e.date),
            startTime: guestTime(e.time),
            description: e.address,
            venueName: e.venue,
            directionsUrl: directions(e),
          }))}
        />
        {plan}
      </div>
      {data.enabled.gallery && !!data.gallery.length && (
        <div className="gallery" data-chapter="pictures" tabIndex={-1}>
          <PalacePhotoDeck
            key={data.gallery.length}
            items={data.gallery.map((url) => ({ url }))}
            title="Captured Moments"
            subtitle={
              data.gallery.length > 1
                ? "Swipe or use Next photo. Tap a picture to enlarge it."
                : "Tap the picture to enlarge it."
            }
            coupleNames={a.name + " & " + b.name}
          />
        </div>
      )}
      {featured && (
        <div data-chapter="venue" tabIndex={-1}>
          <PalaceVenueSection
            venue={{
              name: featured.venue,
              address: featured.address,
              directionsUrl: directions(featured),
            }}
          />
        </div>
      )}
    </>
  );
}

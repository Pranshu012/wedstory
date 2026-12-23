import { createContext, type RefObject } from "react";
import type { Variants } from "motion/react";
export const ReaderContext = createContext<
  RefObject<HTMLDivElement | null> | undefined
>(undefined);
export type PublicFamilyMember = {
  side: "bride" | "groom";
  name: string;
  relation: string;
};
type Partner = { fullName: string; bio?: string; avatarUrl?: string };
export type PublicCouple = { bride: Partner; groom: Partner; story: string };
export type PublicGalleryItem = { url: string; caption?: string };
export type PublicVenue = {
  name: string;
  address: string;
  directionsUrl: string;
};
export type PublicEventScheduleItem = {
  id: string;
  name: string;
  startTime: string;
  date: string;
  description: string;
  venueName: string;
  directionsUrl: string;
};
export const MOTION_EASINGS = {
  ceremonial: [0.22, 1, 0.36, 1],
  spring: [0.34, 1.56, 0.64, 1],
  easeOut: "easeOut",
} as const;
export const MOTION_DURATIONS = {
  cardReveal: 0.65,
  headingReveal: 0.6,
  marker: 0.5,
};
export function getHeadingVariants(reduce: boolean): Variants {
  return {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0.01 : 0.6,
        ease: MOTION_EASINGS.ceremonial,
      },
    },
  };
}

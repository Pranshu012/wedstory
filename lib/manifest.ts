import { z } from "zod";
import type { Design } from "./catalogue";
import type { WeddingContent } from "./content";
import { lightAt } from "./hours";

const featurePolicy = z.enum([
  "fixed",
  "whenFilled",
  "optionalOn",
  "optionalOff",
  "unsupported",
]);

const actionSchema = z.object({
  intent: z.string().min(1),
  requires: z.array(z.string()),
  inputs: z.array(z.string()).nonempty(),
  alternative: z.string().min(1),
  reducedMotion: z.string().min(1),
});

export const legacyManifestSchema = z.object({
  manifestVersion: z.literal(1),
  profile: z.literal("legacy"),
  designId: z.string().min(1),
  designVersion: z.number().int().positive(),
  renderer: z.string().min(1),
  content: z.object({
    fields: z.array(z.string()).nonempty(),
    eventLimit: z.number().int().min(1).max(15),
    galleryLimit: z.number().int().min(0).max(6),
    languages: z.array(z.enum(["English", "Hindi"])).nonempty(),
  }),
  features: z.object({
    countdown: featurePolicy,
    families: featurePolicy,
    timeline: featurePolicy,
    gallery: featurePolicy,
    blessing: featurePolicy,
    venue: featurePolicy,
    rsvp: featurePolicy,
    itinerary: featurePolicy,
    story: featurePolicy,
    assistance: featurePolicy,
  }),
  personalization: z.object({
    palettes: z.enum(["catalogue", "fixed"]),
    visualControls: z.array(z.string()),
    aiPolicy: z.enum(["disabled", "consentAndReview"]),
  }),
  artworkSlots: z.record(
    z.string(),
    z.object({
      role: z.string().min(1),
      inputs: z.array(z.string()).nonempty(),
      crop: z.string().min(1),
      fallback: z.string().min(1),
      ai: z.enum(["none", "consentAndReview"]),
      assetKey: z.string().min(1),
    }),
  ),
  music: z.object({
    sources: z.array(z.enum(["none", "library", "upload"])).nonempty(),
    defaultSource: z.enum(["none", "library", "upload"]),
    controls: z.array(z.string()),
    start: z.literal("explicitPlay"),
    transition: z.string().min(1),
  }),
  interactions: z.record(z.string(), actionSchema),
});

export type LegacyManifest = z.infer<typeof legacyManifestSchema>;
export type FeatureKey = keyof LegacyManifest["features"];
export type ResolutionReason =
  | "active"
  | "disabled"
  | "empty"
  | "unsupported"
  | "unavailable"
  | "prerequisiteMissing";

export type ResolvedState = Readonly<{
  active: boolean;
  reason: ResolutionReason;
}>;

export type ResolvedInvitation = Readonly<{
  designId: string;
  designVersion: number;
  renderer: Design["renderer"];
  palette: Design["palettes"][number];
  language: WeddingContent["language"];
  roles: Readonly<Record<FeatureKey, ResolvedState>>;
  actions: Readonly<Record<string, ResolvedState>>;
  assets: Readonly<{
    courtyard?: Readonly<{
      morning: string;
      noon: string;
      gold: string;
      night: string;
      share: string;
    }>;
    housePetal?: string;
    gallery: readonly string[];
  }>;
  events: Readonly<{
    count: number;
    days: readonly string[];
    lights: readonly ReturnType<typeof lightAt>[];
  }>;
  audio: ResolvedState;
}>;

/**
 * Pure, off-runtime capability resolver for parity verification (P0).
 * Does not mutate inputs, read storage, fetch media or activate legacy URLs.
 */
export function resolveInvitation(
  design: Design,
  data: WeddingContent,
  manifest: LegacyManifest,
): ResolvedInvitation {
  const checked = legacyManifestSchema.parse(manifest);
  if (
    checked.designId !== design.id ||
    checked.designVersion !== design.version ||
    checked.renderer !== design.renderer
  ) {
    throw new Error(
      `Manifest mismatch: expected ${design.id}@v${design.version} (${design.renderer}), got ${checked.designId}@v${checked.designVersion} (${checked.renderer}).`,
    );
  }

  const hasFamilies = Boolean(
    data.partner1.family?.trim() || data.partner2.family?.trim(),
  );
  const hasBlessing = Boolean(data.blessing?.trim());
  const hasStory = Boolean(data.story.trim());
  const hasGallery = data.gallery.length > 0;
  const hasAssistance = Boolean(data.contacts?.length || data.contact?.trim());
  const hasEvents = data.events.length > 0;
  const days = Array.from(new Set(data.events.map((e) => e.date)));

  const evaluate = (
    policy: LegacyManifest["features"][FeatureKey],
    enabled: boolean,
    ready: boolean,
  ): ResolvedState => {
    if (policy === "unsupported")
      return { active: false, reason: "unsupported" };
    if (policy === "fixed")
      return ready
        ? { active: true, reason: "active" }
        : { active: false, reason: "empty" };
    if (policy === "whenFilled")
      return ready
        ? { active: true, reason: "active" }
        : { active: false, reason: "empty" };
    if (!enabled) return { active: false, reason: "disabled" };
    return ready
      ? { active: true, reason: "active" }
      : { active: false, reason: "empty" };
  };

  const roles: Record<FeatureKey, ResolvedState> = {
    countdown: evaluate(
      checked.features.countdown,
      data.enabled.countdown,
      Boolean(data.date),
    ),
    families: evaluate(checked.features.families, hasFamilies, hasFamilies),
    timeline: evaluate(checked.features.timeline, true, hasEvents),
    gallery: evaluate(
      checked.features.gallery,
      data.enabled.gallery,
      hasGallery,
    ),
    blessing: evaluate(checked.features.blessing, hasBlessing, hasBlessing),
    venue: evaluate(checked.features.venue, true, hasEvents),
    rsvp: evaluate(checked.features.rsvp, data.enabled.rsvp, true),
    itinerary: evaluate(checked.features.itinerary, false, false),
    story: evaluate(checked.features.story, data.enabled.story, hasStory),
    assistance: evaluate(
      checked.features.assistance,
      hasAssistance,
      hasAssistance,
    ),
  };

  const actions: Record<string, ResolvedState> = {};
  for (const [id, spec] of Object.entries(checked.interactions)) {
    const missing = spec.requires.some(
      (req) => !roles[req as FeatureKey]?.active,
    );
    if (missing) {
      actions[id] = { active: false, reason: "prerequisiteMissing" };
    } else if (id === "dayJump" && days.length <= 1) {
      actions[id] = { active: false, reason: "unavailable" };
    } else if (
      id === "eventJump" &&
      (data.events.length <= 1 || data.events.length > 5)
    ) {
      actions[id] = { active: false, reason: "unavailable" };
    } else if (id === "changeLight" && !hasEvents) {
      actions[id] = { active: false, reason: "unavailable" };
    } else {
      actions[id] = { active: true, reason: "active" };
    }
  }

  const audioSupported = checked.music.sources.some((s) => s !== "none");
  const audio: ResolvedState = audioSupported
    ? { active: true, reason: "active" }
    : { active: false, reason: "unsupported" };

  return {
    designId: design.id,
    designVersion: design.version,
    renderer: design.renderer,
    palette: design.palettes[data.palette] ?? design.palettes[0],
    language: design.languages.includes(data.language)
      ? data.language
      : design.languages[0],
    roles,
    actions,
    assets:
      design.renderer === "hours" && design.assets.length >= 5
        ? {
            courtyard: {
              morning: design.assets[0],
              share: design.assets[1],
              noon: design.assets[2],
              gold: design.assets[3],
              night: design.assets[4],
            },
            housePetal: "/art/house-petal.webp",
            gallery: roles.gallery.active ? [...data.gallery] : [],
          }
        : {
            gallery: roles.gallery.active ? [...data.gallery] : [],
          },
    events: {
      count: data.events.length,
      days,
      lights: data.events.map((e) => lightAt(e.time)),
    },
    audio,
  };
}

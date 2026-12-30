import { publicPath } from "@/lib/assets";
import { thumbPath } from "@/lib/thumbs";
import { type Design } from "@/lib/catalogue";

export type RendererKey =
  | "ocean"
  | "wild"
  | "cinema"
  | "sun"
  | "lake"
  | "bells"
  | "garba"
  | "baraat"
  | "jasmine"
  | "ivory"
  | "tide"
  | "windowSeat"
  | "register"
  | "rooftops"
  | "river"
  | "original"
  | "palace"
  | "house"
  | "inside"
  | "legacyOpening";

export const rendererLoaders = {
  ocean: () => import("./ocean").then((m) => ({ default: m.Ocean })),
  wild: () => import("./wild").then((m) => ({ default: m.Wild })),
  cinema: () => import("./cinema").then((m) => ({ default: m.Cinema })),
  sun: () => import("./sun").then((m) => ({ default: m.Sun })),
  lake: () => import("./lake").then((m) => ({ default: m.Lake })),
  bells: () => import("./bells").then((m) => ({ default: m.Bells })),
  garba: () => import("./garba").then((m) => ({ default: m.Garba })),
  baraat: () => import("./baraat").then((m) => ({ default: m.Baraat })),
  jasmine: () => import("./jasmine").then((m) => ({ default: m.Jasmine })),
  ivory: () => import("./ivory").then((m) => ({ default: m.Ivory })),
  tide: () => import("./tide").then((m) => ({ default: m.Tide })),
  windowSeat: () =>
    import("./window-seat").then((m) => ({ default: m.WindowSeat })),
  register: () =>
    import("./register").then((m) => ({ default: m.RegisterInvitation })),
  rooftops: () => import("./rooftops").then((m) => ({ default: m.Rooftops })),
  river: () => import("./river").then((m) => ({ default: m.RiverInvitation })),
  original: () =>
    import("./original").then((m) => ({ default: m.OriginalInvitation })),
  palace: () => import("./palace").then((m) => ({ default: m.PalaceCover })),
  house: () => import("./house").then((m) => ({ default: m.HouseCover })),
  inside: () => import("./inside").then((m) => ({ default: m.Inside })),
  legacyOpening: () =>
    import("./legacy-opening").then((m) => ({ default: m.LegacyOpening })),
} as const;

const cachedModules = new Map<string, Promise<unknown>>();
const resolvedModules = new Map<string, unknown>();
const warmedImages = new Set<string>();
let viewerWarmed = false;

function saveDataEnabled(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  return Boolean(conn?.saveData);
}

export function loadRenderer<K extends RendererKey>(key: K) {
  let promise = cachedModules.get(key);
  if (!promise) {
    promise = rendererLoaders[key]().then((mod) => {
      if (typeof window !== "undefined") {
        resolvedModules.set(key, mod.default);
      }
      return mod;
    });
    cachedModules.set(key, promise);
  }
  return promise as ReturnType<(typeof rendererLoaders)[K]>;
}

export function getLoadedRenderer<K extends RendererKey>(key: K) {
  if (typeof window === "undefined") return undefined;
  return resolvedModules.get(key) as
    Awaited<ReturnType<(typeof rendererLoaders)[K]>>["default"] | undefined;
}

export function rendererKeyFor(design: Design): RendererKey {
  if (design.renderer === "rain" || design.renderer === "lake") return "lake";
  if (design.renderer === "hours") return "house";
  if (design.renderer === "palace" || design.renderer === "classic")
    return "palace";
  if (
    design.renderer === "royal" ||
    design.renderer === "bloom" ||
    design.renderer === "editorial"
  )
    return "legacyOpening";
  return design.renderer;
}

export function warmImage(src?: string) {
  if (!src || src.startsWith("data:") || typeof window === "undefined") return;
  const resolved = publicPath(src);
  if (warmedImages.has(resolved)) return;
  warmedImages.add(resolved);
  const img = new window.Image();
  img.decoding = "async";
  img.src = resolved;
}

export function preloadRenderer(design: Design) {
  if (saveDataEnabled()) return;
  const key = rendererKeyFor(design);
  void loadRenderer(key);
  if (key === "palace" || key === "house" || key === "legacyOpening") {
    void loadRenderer("inside");
  }
}

export function preloadInvitation(design: Design) {
  if (typeof window === "undefined" || saveDataEnabled()) return;
  if (!viewerWarmed) {
    viewerWarmed = true;
    void import("./viewer");
  }
  preloadRenderer(design);
  const opener =
    design.renderer === "hours" ? design.assets[1] : design.assets[0];
  warmImage(thumbPath(opener));
  warmImage(opener);
  if (design.renderer === "lake" || design.renderer === "rain") {
    warmImage("/art/lake-envelope.webp");
  }
}

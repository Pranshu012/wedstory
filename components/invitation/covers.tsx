import type { CSSProperties } from "react";
import Image from "@/components/site-image";
import { type Design } from "@/lib/catalogue";
import { thumbPath } from "@/lib/thumbs";
import { displayDate, type WeddingContent } from "@/lib/content";
import { Flourish, Lotus } from "../ornament";
export type InviteProps = { design: Design; data: WeddingContent };
export function theme({ design, data }: InviteProps) {
  const palette = design.palettes[data.palette] || design.palettes[0];
  const names = [data.partner1.name, data.partner2.name];
  const longest = Math.max(
    ...names.flatMap((name) =>
      name.split(/\s+/).map((part) => Array.from(part).length),
    ),
    1,
  );
  const indic = /[\u0900-\u097F]/.test(names.join(""));
  // Fit individual words before shrinking multi-part names. Allow wrapping at spaces.
  const [max, width] = {
    cinema: [14, 92],
    ocean: [14, 92],
    wild: [14, 92],
    sun: [14, 96],
    rain: [15, 100],
    lake: [14, 99],
    stationery: [16, 98],
    bells: [17, 100],
    garba: [15, 106],
    baraat: [14, 96],
    jasmine: [15, 102],
    ivory: [15, 108],
    tide: [16.4, 120],
    windowSeat: [15, 110],
    register: [13, 110],
    rooftops: [15, 118],
    river: [13, 115],
    original: [14, 105],
    classic: [14, 105],
    palace: [14, 105],
    hours: [15, 118],
    royal: [17, 115],
    bloom: [18, 125],
    editorial: [15, 105],
  }[design.renderer];
  const coverSize = Math.min(
    indic ? 10 : max,
    (indic ? 95 : width) / longest,
    195 / Math.max(...names.map((n) => n.length), 1),
  );
  return {
    "--opening-duration": design.opening.duration + "s",
    "--cover-size": Math.max(4.5, coverSize) + "cqw",
    "--letter-size": Math.min(12, 102 / longest) + "cqw",
    "--ink": palette.ink,
    "--paper": palette.paper,
    "--accent": palette.accent,
  } as CSSProperties;
}
export function Photo({
  src,
  alt,
  priority = false,
  loading,
  fetchPriority,
  decoding,
  sizes = "(max-width: 600px) 95vw, 540px",
}: {
  src: string;
  alt: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "sync" | "auto";
  sizes?: string;
}) {
  return (
    <Image
      fill
      sizes={sizes}
      preload={priority}
      loading={priority ? undefined : loading}
      fetchPriority={priority ? "high" : fetchPriority}
      decoding={decoding}
      unoptimized={src.startsWith("data:")}
      src={src}
      alt={alt}
    />
  );
}
export function Names({ data }: { data: WeddingContent }) {
  return (
    <>
      {data.partner1.name || "…"} <em>&amp;</em> {data.partner2.name || "…"}
    </>
  );
}
function Royal({ data }: InviteProps) {
  const hi = data.language === "Hindi";
  return (
    <div className="inscription">
      <Lotus />
      <span className="inviteLabel">{hi ? "शुभ विवाह" : "The wedding of"}</span>
      <span className="coverNames">
        <Names data={data} />
      </span>
      <span className="coverDate">{displayDate(data.date, hi)}</span>
      <Flourish />
    </div>
  );
}
function Bloom({ data }: InviteProps) {
  const hi = data.language === "Hindi";
  return (
    <div className="inscription">
      <span className="inviteLabel">
        {hi ? "हमारा शुभ विवाह" : "Together in love"}
      </span>
      <span className="coverNames">
        <Names data={data} />
      </span>
      <Flourish />
      <span className="coverDate">{displayDate(data.date, hi)}</span>
    </div>
  );
}
function Editorial({ data }: InviteProps) {
  return (
    <div className="inscription">
      <span className="inviteLabel">We’re getting married</span>
      <span className="coverNames">
        <Names data={data} />
      </span>
      <span className="coverDate">{displayDate(data.date)}</span>
    </div>
  );
}
function HouseMini({ data }: InviteProps) {
  return (
    <div className="inscription">
      <span className="coverNames">
        <Names data={data} />
      </span>
      <span className="coverDate">
        {displayDate(data.date, data.language === "Hindi")}
      </span>
    </div>
  );
}
const covers = {
  cinema: HouseMini,
  ocean: HouseMini,
  wild: HouseMini,
  sun: HouseMini,
  rain: HouseMini,
  lake: HouseMini,
  stationery: HouseMini,
  bells: HouseMini,
  garba: HouseMini,
  baraat: HouseMini,
  jasmine: HouseMini,
  ivory: HouseMini,
  tide: HouseMini,
  windowSeat: HouseMini,
  register: HouseMini,
  rooftops: HouseMini,
  river: HouseMini,
  original: HouseMini,
  classic: HouseMini,
  palace: HouseMini,
  hours: HouseMini,
  royal: Royal,
  bloom: Bloom,
  editorial: Editorial,
};
export function Cover({
  design,
  data,
  priority = false,
  loading,
  fetchPriority,
  decoding,
  sizes,
  thumb = false,
}: {
  priority?: boolean;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "sync" | "auto";
  sizes?: string;
  thumb?: boolean;
} & InviteProps) {
  const Content = covers[design.renderer];
  const rawSrc =
    design.medium === "Photo" && data.portrait
      ? data.portrait
      : design.assets[0];
  return (
    <div
      lang={data.language === "Hindi" ? "hi" : "en"}
      style={theme({ design, data })}
      className={
        "cover " +
        (design.renderer === "original" || design.renderer === "classic"
          ? "palace classic"
          : design.renderer === "stationery"
            ? "stationery " + design.id
            : design.renderer) +
        (/[\u0900-\u097F]/.test(data.partner1.name + data.partner2.name)
          ? " indicNames"
          : "")
      }
    >
      <Photo
        src={thumb && !rawSrc.startsWith("data:") ? thumbPath(rawSrc) : rawSrc}
        alt=""
        priority={priority}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding={decoding}
        sizes={sizes}
      />
      <Content design={design} data={data} />
    </div>
  );
}

import type { CSSProperties } from "react";
import Image from "@/components/site-image";
import { type Design } from "@/lib/catalogue";
import { displayDate, type WeddingContent } from "@/lib/content";
import { Flourish, Lotus } from "../ornament";
export type InviteProps = { design: Design; data: WeddingContent };
export function theme({ design, data }: InviteProps) {
  const palette = design.palettes[data.palette] || design.palettes[0];
  return {
    "--ink": palette.ink,
    "--paper": palette.paper,
    "--accent": palette.accent,
  } as CSSProperties;
}
export function Photo({
  src,
  alt,
  priority = false,
  sizes = "(max-width: 600px) 95vw, 540px",
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      fill
      sizes={sizes}
      preload={priority}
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
  const longest = Math.max(
    6,
    data.partner1.name.length,
    data.partner2.name.length,
  );
  const hi = data.language === "Hindi";
  return (
    <div className="inscription">
      <Lotus />
      <span className="inviteLabel">{hi ? "शुभ विवाह" : "The wedding of"}</span>
      <span
        className="coverNames"
        style={{ fontSize: Math.max(4.5, Math.min(17, 115 / longest)) + "cqw" }}
      >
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
      <span
        className="coverNames"
        style={{
          fontSize:
            Math.max(
              5,
              Math.min(
                18,
                125 /
                  Math.max(
                    1,
                    data.partner1.name.length,
                    data.partner2.name.length,
                  ),
              ),
            ) + "cqw",
        }}
      >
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
      <span
        className="coverNames"
        style={{
          fontSize:
            Math.max(
              5,
              Math.min(
                15,
                105 /
                  Math.max(
                    1,
                    data.partner1.name.length,
                    data.partner2.name.length,
                  ),
              ),
            ) + "cqw",
        }}
      >
        <Names data={data} />
      </span>
      <span className="coverDate">{displayDate(data.date)}</span>
    </div>
  );
}
const covers = { royal: Royal, bloom: Bloom, editorial: Editorial };
export function Cover({
  design,
  data,
  priority = false,
}: { priority?: boolean } & InviteProps) {
  const Content = covers[design.renderer];
  return (
    <div
      lang={data.language === "Hindi" ? "hi" : "en"}
      style={theme({ design, data })}
      className={"cover " + design.renderer}
    >
      <Photo
        src={
          design.medium === "Photo" && data.portrait
            ? data.portrait
            : design.assets[0]
        }
        alt=""
        priority={priority}
      />
      <Content design={design} data={data} />
    </div>
  );
}

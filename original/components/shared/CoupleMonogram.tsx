import { createContext, useContext } from "react";
export const Initials = createContext("");
export function CoupleMonogram({
  tone,
  className,
  decorative,
}: {
  tone: "gold" | "burgundy";
  className?: string;
  decorative?: boolean;
}) {
  const letters = useContext(Initials);
  return (
    <svg
      className={className}
      aria-hidden={decorative}
      viewBox="0 0 100 100"
      style={{ overflow: "visible" }}
      fill={tone === "gold" ? "#e8d4a4" : "#721f37"}
    >
      <text
        fontFamily="Great Vibes, cursive"
        x="42"
        y="72"
        fontSize="61"
        textAnchor="middle"
        letterSpacing="-11"
      >
        {letters}
      </text>
    </svg>
  );
}

import { publicPath } from "@/lib/assets";
import Link from "next/link";
import { brand } from "@/lib/brand";
export function Lotus() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      className="lotus"
    >
      <path d="M32 44C13 28 29 6 32 4C35 6 51 28 32 44ZM32 44Q9 40 10 12Q28 18 32 44Q36 18 54 12Q55 40 32 44ZM32 44Q8 47 2 26Q16 26 32 44Q48 26 62 26Q56 47 32 44Z" />
      <path d="M32 44Q15 45 12 49M32 44Q49 45 52 49M32 44V22" />
      <circle cx="32" cy="19" r="2" fill="currentColor" />
    </svg>
  );
}
export function Logo() {
  return (
    <Link href="/" className="logo" aria-label={brand.name}>
      {brand.name === "BeyondFolio" ? (
        <span
          className="bfLockup"
          aria-hidden
          style={{
            backgroundImage: "url(" + publicPath("/beyondfolio.webp") + ")",
          }}
        >
          <span />
          <i />
        </span>
      ) : (
        brand.name
      )}
    </Link>
  );
}
export function Flourish() {
  return (
    <span className="flourish" aria-hidden="true">
      <i />✦<i />
    </span>
  );
}

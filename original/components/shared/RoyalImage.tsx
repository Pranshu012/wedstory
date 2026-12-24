"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { assetUrl } from "../../lib/utils";

interface RoyalAvatarProps {
  src?: string;
  alt: string;
  fallbackLetter: string;
  className?: string;
  roleTitle?: string;
  shape?: "circle" | "arch";
  themeVariant?: "royal" | "palace";
  animatePortrait?: boolean;
  animationDelay?: number;
}

function resolveMediaSrc(src?: string): string | undefined {
  if (!src) return undefined;
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:")
  ) {
    return src;
  }
  return assetUrl(src);
}

export function RoyalAvatar({
  src,
  alt,
  fallbackLetter,
  className = "w-44 h-56 sm:w-52 sm:h-64",
  roleTitle,
  shape = "arch",
  themeVariant = "royal",
  animatePortrait = false,
  animationDelay = 0,
}: RoyalAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const resolvedSrc = resolveMediaSrc(src);
  const showFallback = !resolvedSrc || hasError;

  const shapeClass =
    shape === "arch" ? "rounded-t-full rounded-b-xl" : "rounded-full";
  const isRoyal = themeVariant === "royal";

  return (
    <div
      className={`group relative ${shapeClass} p-1.5 overflow-hidden flex items-center justify-center transition-all duration-500 ${
        isRoyal
          ? "border border-[#D4AF37]/80 bg-gradient-to-b from-[#4A0B24] to-[#2B0514] shadow-lg"
          : "border border-[#C5A052]/80 bg-[#FFFDF9] shadow-[0_14px_34px_rgba(84,23,44,0.09)] hover:shadow-[0_18px_42px_rgba(84,23,44,0.14)]"
      } ${className}`}
    >
      {/* Inner Delicate Gold Filigree Frame */}
      <div
        className={`absolute inset-1.5 border ${shapeClass} pointer-events-none z-10 ${
          isRoyal ? "border-[#F3D794]/30" : "border-[#E8D4A4]/90"
        }`}
      />

      {!showFallback ? (
        animatePortrait && !shouldReduceMotion ? (
          <motion.img
            src={resolvedSrc}
            style={{
              objectPosition: roleTitle === "The Bride" ? "right" : "left",
            }}
            alt={alt}
            onError={() => setHasError(true)}
            animate={{
              scale: [1, 1.055, 1],
              y: [0, -3, 0],
            }}
            transition={{
              duration: 7.5,
              delay: animationDelay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`w-full h-full object-cover object-top ${shapeClass} opacity-100 will-change-transform`}
          />
        ) : (
          <img
            src={resolvedSrc}
            style={{
              objectPosition: roleTitle === "The Bride" ? "right" : "left",
            }}
            alt={alt}
            onError={() => setHasError(true)}
            className={`w-full h-full object-cover object-top ${shapeClass} transition-transform duration-700 group-hover:scale-[1.03] opacity-100`}
          />
        )
      ) : null}

      {showFallback && (
        <div
          className={`w-full h-full ${shapeClass} flex flex-col items-center justify-center p-4 text-center select-none ${
            isRoyal
              ? "bg-gradient-to-b from-[#4A0B24] via-[#38061B] to-[#240310] text-[#FDFBF7]"
              : "bg-gradient-to-b from-[#FFFDF9] via-[#FFF6E9] to-[#EDE0CE] text-[#721F37]"
          }`}
        >
          <div
            aria-hidden="true"
            className={`w-8 h-px mb-3 ${isRoyal ? "bg-[#D4AF37]/60" : "bg-[#C5A052]/65"}`}
          />
          <span
            className={`text-5xl sm:text-6xl font-cormorant font-semibold tracking-wider ${
              isRoyal ? "text-[#F3D794]" : "text-[#721F37]"
            }`}
          >
            {fallbackLetter}
          </span>
          {roleTitle && (
            <span
              className={`text-[9px] uppercase font-cinzel tracking-[0.22em] mt-2 line-clamp-1 font-semibold ${
                isRoyal ? "text-[#D4AF37]" : "text-[#A17C43]"
              }`}
            >
              {roleTitle}
            </span>
          )}
          <div
            aria-hidden="true"
            className={`w-8 h-px mt-3 ${isRoyal ? "bg-[#D4AF37]/60" : "bg-[#C5A052]/65"}`}
          />
        </div>
      )}
    </div>
  );
}

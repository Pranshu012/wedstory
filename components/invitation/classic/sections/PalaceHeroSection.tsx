"use client";
/* Local, already-optimised art and guest data URIs. */
/* eslint-disable @next/next/no-img-element */

import { ReaderContext } from "../model";
import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { PalaceHeroIllustration } from "../components/PalaceHeroIllustration";
import { SectionDivider } from "../components/SectionDivider";
import type { WeddingContent } from "@/lib/content";
import { greetings } from "@/lib/palace";
import { MOTION_EASINGS } from "../model";
import { publicPath as assetUrl } from "@/lib/assets";

export function PalaceHeroSection({
  data,
  children,
}: {
  data: WeddingContent;
  children: React.ReactNode;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const coupleNames = data.partner1.name + " & " + data.partner2.name;
  const { scrollYProgress } = useScroll({
    container: React.useContext(ReaderContext),
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const bgParallaxScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const copyParallaxY = useTransform(scrollYProgress, [0, 1], [0, -16]);

  return (
    <header
      ref={heroRef}
      className="relative min-h-[96vh] @2xl:min-h-screen flex flex-col items-center justify-start text-center! pt-6 @2xl:pt-10 pb-14 overflow-hidden bg-[#FFF9F2]"
    >
      {/* 1. Continuous Editorial Rajasthani Palace Courtyard Background */}
      <PalaceHeroIllustration
        parallaxY={bgParallaxY}
        parallaxScale={bgParallaxScale}
      />

      {/* 4. Central Content Area (Warm Ivory, Deep Burgundy #851B3D, Deep Teal #125144, Gold #B58A3B) */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: copyParallaxY }}
        className="relative z-20 px-5 @2xl:px-6 max-w-4xl mx-auto flex flex-col items-center mt-2 @2xl:mt-4 [text-shadow:0_1px_10px_rgba(255,249,242,0.92)] @3xl:[text-shadow:none]"
      >
        {data.blessing && (
          <>
            <motion.div
              initial={
                shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: MOTION_EASINGS.ceremonial }}
              className="mb-5 @2xl:mb-6"
            >
              <span
                lang="sa"
                className="text-[#805318]! text-base! @2xl:text-lg! font-devanagari tracking-normal! font-semibold!"
              >
                {data.blessing}
              </span>
            </motion.div>

            {/* Original Sacred Antique-Gold Jain Symbol SVG Asset */}
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.85 }
              }
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.65,
                delay: 0.1,
                ease: MOTION_EASINGS.ceremonial,
              }}
              className="flex items-center justify-center"
            >
              {data.blessing === greetings.Jain ? (
                <img
                  src={assetUrl("/art/garden-jain.webp")}
                  alt="Jain symbol"
                  className="w-9 h-10 object-contain"
                />
              ) : data.blessing === greetings.Hindu ? (
                <span className="text-4xl! text-[#936526]!">ॐ</span>
              ) : null}
            </motion.div>
          </>
        )}{" "}
        {/* Families Eyebrow in Deep Teal (#125144, Lato) */}
        <motion.p
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.2,
            ease: MOTION_EASINGS.ceremonial,
          }}
          className="text-[#125144]! text-[11px]! @2xl:text-[13px]! uppercase tracking-[0.2em]! @2xl:tracking-[0.24em]! font-lato mt-4 @2xl:mt-6 font-bold!"
        >
          Together with their families
        </motion.p>
        {/* Grand Couple Names in Deep Burgundy (#851B3D, Cormorant Garamond, 42-48px mobile / 76-84px desktop) */}
        <motion.h1
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.75,
            delay: 0.3,
            ease: MOTION_EASINGS.ceremonial,
          }}
          className="text-[42px]! @min-[390px]:text-[46px]! @2xl:text-[62px]! @3xl:text-[76px]! @5xl:text-[80px]! leading-[1.08]! font-cormorant font-bold! text-[var(--ink)]! tracking-[0.01em]! @2xl:tracking-[0.02em]! mt-4 @2xl:mt-5 px-1 drop-shadow-[0_2px_8px_rgba(133,27,61,0.06)]"
        >
          {coupleNames}
        </motion.h1>
        {/* Editorial Hero Tagline (#851B3D) & Supporting Sentence (#55443C, Lato) */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.42,
            ease: MOTION_EASINGS.ceremonial,
          }}
          className="mt-5 @2xl:mt-6 max-w-md mx-auto flex flex-col items-center"
        >
          <p className="text-xs! @2xl:text-sm! font-cormorant uppercase tracking-[0.22em]! @2xl:tracking-[0.25em]! text-[#851B3D]! font-bold!">
            The Beginning of Forever
          </p>
          <p className="text-sm! @2xl:text-[15px]! font-lato text-[#55443C]! mt-3 @2xl:mt-4 font-normal! leading-relaxed!">
            {data.message}
          </p>
        </motion.div>
        {/* Antique Gold Ornamental Divider (Tightened top/bottom margin) */}
        <SectionDivider className="mt-4 mb-0 @2xl:mt-5 @2xl:mb-0" />
        {/* 4. Royal Ornamental Gold Mandala Scratch-to-Reveal Wedding Date (36-44px mobile / 55-65px desktop gap) */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            delay: 0.65,
            ease: MOTION_EASINGS.ceremonial,
          }}
          className="w-full flex justify-center mt-3"
        >
          {children}
        </motion.div>
      </motion.div>
    </header>
  );
}

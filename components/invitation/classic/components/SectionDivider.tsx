"use client";
/* Local, already-optimised art and guest data URIs. */
/* eslint-disable @next/next/no-img-element */

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { publicPath as assetUrl } from "@/lib/assets";
import { MOTION_EASINGS } from "../model";

interface SectionDividerProps {
  className?: string;
  animated?: boolean;
}

export function SectionDivider({
  className = "",
  animated = true,
}: SectionDividerProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!animated) {
    return (
      <div
        className={`flex items-center justify-center my-4 ${className}`}
        aria-hidden="true"
      >
        <img
          src={assetUrl("/art/garden-divider.svg")}
          alt=""
          className="w-48 @2xl:w-64 h-auto opacity-80"
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={
        shouldReduceMotion
          ? { opacity: 0.85, scaleX: 1 }
          : { opacity: 0, scaleX: 0.78 }
      }
      whileInView={{ opacity: 1, scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.65, ease: MOTION_EASINGS.ceremonial }}
      className={`flex items-center justify-center my-4 ${className}`}
      aria-hidden="true"
    >
      <img
        src={assetUrl("/art/garden-divider.svg")}
        alt=""
        className="w-48 @2xl:w-64 h-auto opacity-80"
      />
    </motion.div>
  );
}

"use client";
import { motion } from "motion/react";
import { Cover, type InviteProps } from "./covers";

export function LegacyOpening({
  design,
  data,
  onOpen,
}: InviteProps & { onOpen: () => void }) {
  const hi = data.language === "Hindi";
  return (
    <>
      {(design.renderer === "royal" ? [-1, 1] : [1]).map((side, i) => (
        <motion.div
          key={side}
          className="leaf"
          style={{
            clipPath:
              design.renderer === "royal"
                ? "inset(0 " + (side === -1 ? "49.9% 0 0" : "0 0 49.9%") + ")"
                : undefined,
          }}
          animate={
            design.renderer === "royal"
              ? { x: side * 54 + "%" }
              : design.renderer === "bloom"
                ? { scale: 1.38, rotate: 6, opacity: 0 }
                : { y: "-100%" }
          }
          transition={{
            duration: design.opening.duration,
            ease: [0.65, 0, 0.22, 1],
          }}
          onAnimationComplete={i === 0 ? onOpen : undefined}
        >
          <Cover design={design} data={data} />
        </motion.div>
      ))}
      <button
        ref={(button) => {
          button?.focus({ preventScroll: true });
        }}
        className="openLabel"
        type="button"
        onClick={onOpen}
      >
        {hi ? "आगे बढ़ें" : "Skip opening"}
      </button>
    </>
  );
}

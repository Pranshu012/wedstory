"use client";
import {
  useRef,
  useState,
  type PointerEvent,
  type ButtonHTMLAttributes,
} from "react";

// Share input and cancellation only. Each keepsake owns its geometry and timing.
export function usePullReveal(motion: "pull" | "turn" | "swing" = "pull") {
  const [open, setOpen] = useState(false);
  const [spread, setSpread] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const grip = useRef<{
    id: number;
    x: number;
    extent: number;
    cx: number;
    cy: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const skipClick = useRef(false);
  const p = spread ?? Number(open);
  function track(e: PointerEvent<HTMLButtonElement>) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    let distance = Math.abs(dx);
    // Follow the tangent near the rim. Through the hub use horizontal travel,
    // where an angle would jump by half a revolution on crossing the centre.
    if (motion === "turn") {
      let turns = dx / g.extent;
      if (Math.abs(g.y - g.cy) > g.extent * 0.42) {
        const start = Math.atan2(g.y - g.cy, g.x - g.cx);
        const delta = Math.atan2(e.clientY - g.cy, e.clientX - g.cx) - start;
        turns = Math.atan2(Math.sin(delta), Math.cos(delta)) / (Math.PI / 2);
      }
      distance = Math.abs(turns) * g.extent;
      if (distance > 6 && !open) setDirection(Math.sign(turns));
    }
    if (motion === "swing" && distance > 6) setDirection(-Math.sign(dx));
    if (distance > 6) g.moved = true;
    if (g.moved) {
      const amount = Math.min(1, distance / g.extent);
      const next = open ? 1 - amount : amount;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        setSpread(next);
      return amount;
    }
  }
  const controls: ButtonHTMLAttributes<HTMLButtonElement> & {
    "data-drag": boolean;
  } = {
    "data-drag": spread !== null,
    onPointerDown: (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      skipClick.current = false;
      const rect = e.currentTarget.getBoundingClientRect();
      grip.current = {
        id: e.pointerId,
        x: e.clientX,
        extent: rect.width * 0.38,
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        y: e.clientY,
        moved: false,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: track,
    onPointerUp: (e) => {
      const amount = track(e);
      if (grip.current?.id !== e.pointerId) return;
      if (amount !== undefined) {
        skipClick.current = true;
        if (amount > 0.38) setOpen(!open);
      }
      grip.current = null;
      setSpread(null);
    },
    onLostPointerCapture: (e) => {
      if (grip.current?.id === e.pointerId) {
        grip.current = null;
        setSpread(null);
      }
    },
    onClick: (e) => {
      if (!skipClick.current || e.detail === 0) setOpen(!open);
      skipClick.current = false;
    },
  };
  return { open, progress: p, controls, direction };
}

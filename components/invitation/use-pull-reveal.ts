"use client";
import {
  useRef,
  useState,
  type PointerEvent,
  type ButtonHTMLAttributes,
} from "react";

// Share input and cancellation only. Each keepsake owns its geometry and timing.
export function usePullReveal() {
  const [open, setOpen] = useState(false);
  const [spread, setSpread] = useState<number | null>(null);
  const grip = useRef<{
    id: number;
    x: number;
    extent: number;
    moved: boolean;
  } | null>(null);
  const skipClick = useRef(false);
  const p = spread ?? Number(open);
  function track(e: PointerEvent<HTMLButtonElement>) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const distance = Math.abs(e.clientX - g.x);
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
      grip.current = {
        id: e.pointerId,
        x: e.clientX,
        extent: e.currentTarget.getBoundingClientRect().width * 0.38,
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
  return { open, progress: p, controls };
}

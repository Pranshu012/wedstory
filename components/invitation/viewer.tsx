"use client";
import { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Monitor,
  Smartphone,
  RotateCcw,
  Maximize2,
  MailOpen,
} from "lucide-react";
import Link from "next/link";
import { Cover, theme, type InviteProps } from "./covers";
import { Inside } from "./inside";
export function Invitation({
  design,
  data,
  startOpen = false,
  target,
  step,
  onPage,
}: {
  startOpen?: boolean;
  target?: string;
  step?: number;
  onPage?: (details: boolean) => void;
} & InviteProps) {
  const [phase, change] = useState<"closed" | "opening" | "open">(
    startOpen ? "open" : "closed",
  );
  const reduce = useReducedMotion(),
    reader = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = reader.current;
    if (!el || phase !== "open") return;
    const section =
      target ||
      (step === 2 ? ".schedule" : step === 3 ? ".story, .gallery" : null);
    const to = section ? el.querySelector(section) : null;
    if (to)
      el.scrollTop =
        el.scrollTop +
        ((to.getBoundingClientRect().top - el.getBoundingClientRect().top) *
          el.offsetHeight) /
          el.getBoundingClientRect().height;
  }, [step, phase, target]);
  const hi = data.language === "Hindi";
  const open = () => {
    change("open");
    onPage?.(true);
    requestAnimationFrame(() => reader.current?.focus({ preventScroll: true }));
  };
  return (
    <div
      className={"invitation " + design.renderer}
      style={theme({ design, data })}
    >
      {phase !== "closed" && (
        <div
          className="reader"
          inert={phase === "opening"}
          tabIndex={0}
          aria-label="Invitation details"
          role="region"
          ref={reader}
        >
          <Inside design={design} data={data}>
            <button
              type="button"
              className="link"
              onClick={() => {
                change("closed");
                onPage?.(false);
              }}
            >
              {hi ? "फिर से खोलें" : "Back to cover"}
            </button>
          </Inside>
        </div>
      )}
      {phase !== "open" && (
        <div className="coverFrame">
          {phase === "closed" ? (
            <button
              className="unseal"
              type="button"
              onClick={() => (reduce ? open() : change("opening"))}
            >
              <Cover design={design} data={data} />
              <span className="openLabel">
                <MailOpen size={16} />
                {hi ? "निमंत्रण खोलें" : "Open invitation"}
              </span>
            </button>
          ) : (
            <>
              {(design.renderer === "royal" ? [-1, 1] : [1]).map((side, i) => (
                <motion.div
                  key={side}
                  className="leaf"
                  style={{
                    clipPath:
                      design.renderer === "royal"
                        ? "inset(0 " +
                          (side === -1 ? "49.9% 0 0" : "0 0 49.9%") +
                          ")"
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
                  onAnimationComplete={i === 0 ? open : undefined}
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
                onClick={open}
              >
                {hi ? "आगे बढ़ें" : "Skip opening"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
export function Device({
  design,
  data,
  editor = false,
  draft,
  revision = 0,
  step,
  target,
  onReturn,
}: {
  revision?: number;
  target?: string;
  onReturn?: () => void;
  editor?: boolean;
  draft?: string;
  step?: number;
} & InviteProps) {
  const [desktop, wide] = useState(false),
    [key, restart] = useState(0),
    [detail, setDetail] = useState(!!target || (editor && step !== 5));
  return (
    <div className="device">
      <div className="deviceTools">
        {editor && (
          <button
            type="button"
            onClick={() => {
              setDetail(!detail);
              restart(key + 1);
            }}
          >
            {detail ? "Show cover" : "Show details"}
          </button>
        )}
        <button
          type="button"
          className="icon"
          aria-pressed={!desktop}
          aria-label="Mobile preview"
          onClick={() => wide(false)}
        >
          <Smartphone size={18} />
        </button>
        <button
          type="button"
          className="icon"
          aria-pressed={desktop}
          aria-label="Desktop preview"
          onClick={() => wide(true)}
        >
          <Monitor size={19} />
        </button>
        <button
          type="button"
          className="icon"
          aria-label="Restart opening"
          onClick={() => {
            setDetail(false);
            onReturn?.();
            restart(key + 1);
          }}
        >
          <RotateCcw size={17} />
        </button>
        {(!editor || draft) && (
          <Link
            aria-label="Full screen preview"
            className="icon"
            href={"/preview/" + design.slug + (draft ? "?draft=" + draft : "")}
          >
            <Maximize2 size={17} />
          </Link>
        )}
      </div>
      <div className={"screen " + (desktop ? "wide" : "phone")}>
        <Invitation
          key={key + "-" + revision}
          design={design}
          data={data}
          startOpen={editor ? detail : !!target}
          step={step}
          target={target}
          onPage={(open) => {
            setDetail(open);
            if (!open) onReturn?.();
          }}
        />
      </div>
    </div>
  );
}

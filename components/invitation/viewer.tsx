"use client";
import { GuestTools } from "./guest-tools";
import { MarginTrail } from "./margin-trail";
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
import { ReaderContext } from "./classic/model";
import { Lake } from "./lake";
import { Bells } from "./bells";
import { Garba } from "./garba";
import { Baraat } from "./baraat";
import { Jasmine } from "./jasmine";
import { Ivory } from "./ivory";
import { Tide } from "./tide";
import { WindowSeat } from "./window-seat";
import { RegisterInvitation } from "./register";
import { Rooftops } from "./rooftops";
import { RiverInvitation } from "./river";
import { OriginalInvitation } from "./original";
import { PalaceCover } from "./palace";
import { HouseCover, scrollReader } from "./house";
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
  const agenda = useRef(false);
  const reduce = useReducedMotion(),
    reader = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = reader.current;
    if (!el || phase !== "open") return;
    const section = agenda.current
      ? ".schedule"
      : target ||
        (step === 2 ? ".schedule" : step === 3 ? ".story, .gallery" : null);
    const to = section ? el.querySelector(section) : null;
    if (to) {
      scrollReader(el, to);
      if (design.renderer === "palace" || design.renderer === "classic")
        el.scrollTop -=
          el.querySelector<HTMLElement>(".pgBar")?.offsetHeight || 0;
      if (to.matches("article") && design.renderer === "hours") {
        el.scrollTop -=
          el.querySelector<HTMLElement>(".hoursDial")?.offsetHeight || 0;
      }
    }
    if (agenda.current)
      to?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    agenda.current = false;
  }, [step, phase, target, design.renderer]);
  if (design.renderer === "rain" || design.renderer === "lake")
    return <Lake {...{ design, data, target, step, startOpen }} />;
  if (design.renderer === "bells")
    return <Bells {...{ design, data, target, step, startOpen }} />;
  if (design.renderer === "garba")
    return <Garba {...{ design, data, target, step, startOpen }} />;
  if (design.renderer === "baraat")
    return <Baraat {...{ design, data, target, step, startOpen }} />;
  if (design.renderer === "jasmine")
    return <Jasmine {...{ design, data, target, step, startOpen }} />;
  if (design.renderer === "ivory")
    return <Ivory {...{ design, data, target, step, startOpen }} />;
  if (design.renderer === "tide")
    return <Tide {...{ design, data, step, target, startOpen }} />;
  if (design.renderer === "windowSeat")
    return <WindowSeat {...{ design, data, step, target, startOpen }} />;
  if (design.renderer === "register")
    return (
      <RegisterInvitation {...{ design, data, step, target, startOpen }} />
    );
  if (design.renderer === "rooftops")
    return <Rooftops {...{ design, data, step, target, startOpen, onPage }} />;
  if (design.renderer === "river")
    return (
      <RiverInvitation
        design={design}
        data={data}
        step={step}
        target={target}
        startOpen={startOpen}
        onPage={onPage}
      />
    );
  if (design.renderer === "original")
    return (
      <OriginalInvitation
        data={data}
        startOpen={startOpen}
        step={step}
        target={target}
        onPage={onPage}
      />
    );
  const hi = data.language === "Hindi";
  const open = () => {
    change("open");
    onPage?.(true);
    if (!agenda.current)
      requestAnimationFrame(() =>
        reader.current?.focus({ preventScroll: true }),
      );
  };
  return (
    <div
      className={
        "invitation " +
        (design.renderer === "classic" ? "palace classic" : design.renderer)
      }
      style={theme({ design, data })}
    >
      {phase === "open" && <GuestTools data={data} />}
      {phase === "open" && (
        <MarginTrail reader={reader} theme={design.renderer} />
      )}
      {phase !== "closed" && (
        <div
          className="reader"
          inert={phase === "opening"}
          tabIndex={0}
          aria-label="Invitation details"
          role="region"
          ref={reader}
        >
          <ReaderContext.Provider value={reader}>
            <Inside
              design={design}
              data={data}
              initialEvent={
                target === ".schedule article:last-of-type"
                  ? data.events.length - 1
                  : 0
              }
            >
              <button
                type="button"
                className="link"
                onClick={() => {
                  if (
                    design.renderer === "hours" ||
                    design.renderer === "palace" ||
                    design.renderer === "classic"
                  ) {
                    const parent = reader.current?.parentElement;
                    requestAnimationFrame(() =>
                      parent
                        ?.querySelector<HTMLButtonElement>(
                          ".hoursOpen, .pgOpen",
                        )
                        ?.focus({ preventScroll: true }),
                    );
                  }
                  change("closed");
                  onPage?.(false);
                }}
              >
                {hi ? "फिर से खोलें" : "Back to cover"}
              </button>
            </Inside>
          </ReaderContext.Provider>
        </div>
      )}
      {phase !== "open" && (
        <div className="coverFrame">
          {design.renderer === "palace" || design.renderer === "classic" ? (
            <PalaceCover
              design={design}
              data={data}
              opening={phase === "opening"}
              onOpen={() => (reduce ? open() : change("opening"))}
              onSkip={open}
              onEvents={() => {
                agenda.current = true;
                open();
              }}
            />
          ) : design.renderer === "hours" ? (
            <HouseCover
              design={design}
              data={data}
              opening={phase === "opening"}
              onOpen={() => (reduce ? open() : change("opening"))}
              onSkip={open}
              onEvents={() => {
                agenda.current = true;
                open();
              }}
            />
          ) : phase === "closed" ? (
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

"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Monitor,
  Smartphone,
  RotateCcw,
  Maximize2,
  MailOpen,
} from "lucide-react";
import { GuestTools } from "./guest-tools";
import { MarginTrail } from "./margin-trail";
import { Cover, theme, type InviteProps } from "./covers";
import { ReaderContext } from "./classic/model";
import { scrollReader } from "./scroll-reader";
import { Ocean } from "./ocean";
import { Wild } from "./wild";
import { Cinema } from "./cinema";
import { Sun } from "./sun";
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
import { HouseCover } from "./house";
import { Inside } from "./inside";
import { LegacyOpening } from "./legacy-opening";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return reduced;
}

export function DirectInvitation({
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
    if (!section) {
      agenda.current = false;
      return;
    }
    const performScroll = () => {
      const to = el.querySelector(section);
      if (!to) return false;
      scrollReader(el, to);
      if (design.renderer === "palace" || design.renderer === "classic")
        el.scrollTop -=
          el.querySelector<HTMLElement>(".pgBar")?.offsetHeight || 0;
      if (to.matches("article") && design.renderer === "hours") {
        el.scrollTop -=
          el.querySelector<HTMLElement>(".hoursDial")?.offsetHeight || 0;
      }
      if (agenda.current)
        to.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
      agenda.current = false;
      return true;
    };
    if (performScroll()) return;
    const observer = new MutationObserver(() => {
      if (performScroll()) observer.disconnect();
    });
    observer.observe(el, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [step, phase, target, design.renderer]);

  const shared = { design, data, target, step, startOpen };
  if (design.renderer === "ocean") return <Ocean {...shared} />;
  if (design.renderer === "wild") return <Wild {...shared} />;
  if (design.renderer === "cinema") return <Cinema {...shared} />;
  if (design.renderer === "sun") return <Sun {...shared} />;
  if (design.renderer === "rain" || design.renderer === "lake")
    return <Lake {...shared} />;
  if (design.renderer === "bells") return <Bells {...shared} />;
  if (design.renderer === "garba") return <Garba {...shared} />;
  if (design.renderer === "baraat") return <Baraat {...shared} />;
  if (design.renderer === "jasmine") return <Jasmine {...shared} />;
  if (design.renderer === "ivory") return <Ivory {...shared} />;
  if (design.renderer === "tide") return <Tide {...shared} />;
  if (design.renderer === "windowSeat") return <WindowSeat {...shared} />;
  if (design.renderer === "register") return <RegisterInvitation {...shared} />;
  if (design.renderer === "rooftops")
    return <Rooftops {...shared} onPage={onPage} />;
  if (design.renderer === "river")
    return <RiverInvitation {...shared} onPage={onPage} />;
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
            <LegacyOpening design={design} data={data} onOpen={open} />
          )}
        </div>
      )}
    </div>
  );
}

export function DirectDevice({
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
        <DirectInvitation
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

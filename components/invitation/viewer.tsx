"use client";
import { GuestTools } from "./guest-tools";
import { MarginTrail } from "./margin-trail";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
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
import { scrollReader } from "./scroll-reader";

const Loading = () => (
  <div className="loading" role="status">
    Opening preview…
  </div>
);

const Cinema = dynamic(() => import("./cinema").then((m) => m.Cinema), {
  loading: Loading,
});
const Sun = dynamic(() => import("./sun").then((m) => m.Sun), {
  loading: Loading,
});
const Lake = dynamic(() => import("./lake").then((m) => m.Lake), {
  loading: Loading,
});
const Bells = dynamic(() => import("./bells").then((m) => m.Bells), {
  loading: Loading,
});
const Garba = dynamic(() => import("./garba").then((m) => m.Garba), {
  loading: Loading,
});
const Baraat = dynamic(() => import("./baraat").then((m) => m.Baraat), {
  loading: Loading,
});
const Jasmine = dynamic(() => import("./jasmine").then((m) => m.Jasmine), {
  loading: Loading,
});
const Ivory = dynamic(() => import("./ivory").then((m) => m.Ivory), {
  loading: Loading,
});
const Tide = dynamic(() => import("./tide").then((m) => m.Tide), {
  loading: Loading,
});
const WindowSeat = dynamic(
  () => import("./window-seat").then((m) => m.WindowSeat),
  { loading: Loading },
);
const RegisterInvitation = dynamic(
  () => import("./register").then((m) => m.RegisterInvitation),
  { loading: Loading },
);
const Rooftops = dynamic(() => import("./rooftops").then((m) => m.Rooftops), {
  loading: Loading,
});
const RiverInvitation = dynamic(
  () => import("./river").then((m) => m.RiverInvitation),
  { loading: Loading },
);
const OriginalInvitation = dynamic(
  () => import("./original").then((m) => m.OriginalInvitation),
  { loading: Loading },
);
const PalaceCover = dynamic(
  () => import("./palace").then((m) => m.PalaceCover),
  { loading: Loading },
);
const HouseCover = dynamic(() => import("./house").then((m) => m.HouseCover), {
  loading: Loading,
});
const Inside = dynamic(() => import("./inside").then((m) => m.Inside), {
  loading: Loading,
});
const LegacyOpening = dynamic(
  () => import("./legacy-opening").then((m) => m.LegacyOpening),
  { loading: Loading },
);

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
  if (design.renderer === "cinema")
    return <Cinema {...{ design, data, target, step, startOpen }} />;
  if (design.renderer === "sun")
    return <Sun {...{ design, data, target, step, startOpen }} />;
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
            <LegacyOpening design={design} data={data} onOpen={open} />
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

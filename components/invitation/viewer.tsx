"use client";
import { GuestTools } from "./guest-tools";
import { MarginTrail } from "./margin-trail";
import { Suspense, lazy, useState, useRef, useEffect } from "react";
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
import { loadRenderer, preloadRenderer } from "./preload";

function CoverFallback({ design, data }: InviteProps) {
  return (
    <div className="previewBoot" role="status" aria-live="polite">
      <Cover design={design} data={data} thumb priority sizes="340px" />
      <span className="previewBootPill">Opening preview…</span>
    </div>
  );
}

const Cinema = lazy(() => loadRenderer("cinema"));
const Sun = lazy(() => loadRenderer("sun"));
const Lake = lazy(() => loadRenderer("lake"));
const Bells = lazy(() => loadRenderer("bells"));
const Garba = lazy(() => loadRenderer("garba"));
const Baraat = lazy(() => loadRenderer("baraat"));
const Jasmine = lazy(() => loadRenderer("jasmine"));
const Ivory = lazy(() => loadRenderer("ivory"));
const Tide = lazy(() => loadRenderer("tide"));
const WindowSeat = lazy(() => loadRenderer("windowSeat"));
const RegisterInvitation = lazy(() => loadRenderer("register"));
const Rooftops = lazy(() => loadRenderer("rooftops"));
const RiverInvitation = lazy(() => loadRenderer("river"));
const OriginalInvitation = lazy(() => loadRenderer("original"));
const PalaceCover = lazy(() => loadRenderer("palace"));
const HouseCover = lazy(() => loadRenderer("house"));
const Inside = lazy(() => loadRenderer("inside"));
const LegacyOpening = lazy(() => loadRenderer("legacyOpening"));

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
  const fallback = <CoverFallback design={design} data={data} />;
  if (design.renderer === "cinema")
    return (
      <Suspense fallback={fallback}>
        <Cinema {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "sun")
    return (
      <Suspense fallback={fallback}>
        <Sun {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "rain" || design.renderer === "lake")
    return (
      <Suspense fallback={fallback}>
        <Lake {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "bells")
    return (
      <Suspense fallback={fallback}>
        <Bells {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "garba")
    return (
      <Suspense fallback={fallback}>
        <Garba {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "baraat")
    return (
      <Suspense fallback={fallback}>
        <Baraat {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "jasmine")
    return (
      <Suspense fallback={fallback}>
        <Jasmine {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "ivory")
    return (
      <Suspense fallback={fallback}>
        <Ivory {...{ design, data, target, step, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "tide")
    return (
      <Suspense fallback={fallback}>
        <Tide {...{ design, data, step, target, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "windowSeat")
    return (
      <Suspense fallback={fallback}>
        <WindowSeat {...{ design, data, step, target, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "register")
    return (
      <Suspense fallback={fallback}>
        <RegisterInvitation {...{ design, data, step, target, startOpen }} />
      </Suspense>
    );
  if (design.renderer === "rooftops")
    return (
      <Suspense fallback={fallback}>
        <Rooftops {...{ design, data, step, target, startOpen, onPage }} />
      </Suspense>
    );
  if (design.renderer === "river")
    return (
      <Suspense fallback={fallback}>
        <RiverInvitation
          design={design}
          data={data}
          step={step}
          target={target}
          startOpen={startOpen}
          onPage={onPage}
        />
      </Suspense>
    );
  if (design.renderer === "original")
    return (
      <Suspense fallback={fallback}>
        <OriginalInvitation
          data={data}
          startOpen={startOpen}
          step={step}
          target={target}
          onPage={onPage}
        />
      </Suspense>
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
            <Suspense fallback={fallback}>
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
            </Suspense>
          </ReaderContext.Provider>
        </div>
      )}
      {phase !== "open" && (
        <div className="coverFrame">
          {design.renderer === "palace" || design.renderer === "classic" ? (
            <Suspense fallback={fallback}>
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
            </Suspense>
          ) : design.renderer === "hours" ? (
            <Suspense fallback={fallback}>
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
            </Suspense>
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
            <Suspense fallback={fallback}>
              <LegacyOpening design={design} data={data} onOpen={open} />
            </Suspense>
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
  useEffect(() => {
    preloadRenderer(design);
  }, [design]);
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

"use client";
import { useEffect, useRef, useState } from "react";
import { Music2, Pause } from "lucide-react";
import { publicPath } from "@/lib/assets";
import type { WeddingContent } from "@/lib/content";

type Settings = WeddingContent["rooftops"];
export function Score({
  settings,
  hindi = false,
}: {
  settings: Settings;
  hindi?: boolean;
}) {
  const src =
    settings?.track === "upload"
      ? settings.mp3
      : publicPath("/audio/two-banks.mp3");
  if (settings?.track === "none" || !src) return null;
  return (
    <Playback
      key={[settings?.track, settings?.start, settings?.end].join("-")}
      settings={settings}
      src={src}
      hindi={hindi}
    />
  );
}
function Playback({
  settings,
  src,
  hindi,
}: {
  settings: Settings;
  src: string;
  hindi: boolean;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, set] = useState(false),
    [failed, fail] = useState(false);
  const start = Math.max(0, settings?.start || 0),
    stop = settings?.end || Infinity,
    volume = (settings?.volume ?? 52) / 100;
  const gain = useRef(volume);
  useEffect(() => {
    gain.current = volume;
  }, [volume]);
  useEffect(() => {
    const a = ref.current!;
    let frame = 0;
    const hide = () => {
      if (document.hidden) a.pause();
    };
    function update() {
      const end = Math.min(a.duration, stop);
      if (a.currentTime >= end || a.currentTime < start - 0.1)
        a.currentTime = start;
      if (!Number.isFinite(end)) return;
      a.volume = Math.min(
        1,
        Math.max(
          0,
          gain.current *
            Math.min(
              1,
              (a.currentTime - start) / 0.6,
              (end - a.currentTime) / 0.65,
            ),
        ),
      );
      if (!a.paused) frame = requestAnimationFrame(update);
    }
    const begin = () => {
      if (start >= Math.min(a.duration, stop)) {
        a.pause();
        fail(true);
        return;
      }
      cancelAnimationFrame(frame);
      update();
    };
    const reset = () => {
      set(false);
      cancelAnimationFrame(frame);
    };
    a.addEventListener("playing", begin);
    a.addEventListener("pause", reset);
    document.addEventListener("visibilitychange", hide);
    if (!a.paused) begin();
    return () => {
      cancelAnimationFrame(frame);
      a.removeEventListener("playing", begin);
      a.removeEventListener("pause", reset);
      document.removeEventListener("visibilitychange", hide);
      a.pause();
    };
  }, [start, stop, src]);
  return (
    <>
      <audio
        preload="none"
        ref={ref}
        src={src}
        loop
        onPause={() => set(false)}
        onError={() => fail(true)}
        onLoadedMetadata={(e) => {
          const a = e.currentTarget;
          if (start >= Math.min(a.duration, stop)) {
            a.pause();
            fail(true);
          } else a.currentTime = start;
        }}
        onPlaying={() => {
          set(true);
          fail(false);
        }}
      />
      <button
        type="button"
        aria-pressed={playing}
        onClick={() => {
          const a = ref.current!;
          if (!a.paused) {
            a.pause();
            return;
          }
          if (start >= Math.min(a.duration, stop)) {
            fail(true);
            return;
          }
          a.volume = 0;
          void a.play().catch(() => fail(true));
        }}
      >
        {playing ? <Pause size={15} /> : <Music2 size={15} />}
        {hindi
          ? failed
            ? "ध्वनि अनुपलब्ध"
            : playing
              ? "रोकें"
              : "संगीत"
          : failed
            ? "Check audio"
            : playing
              ? "Pause music"
              : "Play music"}
      </button>
    </>
  );
}

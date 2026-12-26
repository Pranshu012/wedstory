"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, VolumeOff } from "lucide-react";
import { publicPath } from "@/lib/assets";
import type { WeddingContent } from "@/lib/content";

type Settings = WeddingContent["rooftops"];
export function Score({
  settings,
  iconOnly = false,
  hindi = false,
}: {
  settings: Settings;
  iconOnly?: boolean;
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
      iconOnly={iconOnly}
      hindi={hindi}
    />
  );
}
function Playback({
  settings,
  src,
  iconOnly,
  hindi,
}: {
  settings: Settings;
  src: string;
  iconOnly: boolean;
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
  const label = hindi
    ? failed
      ? "ध्वनि अनुपलब्ध"
      : playing
        ? "रोकें"
        : "संगीत"
    : failed
      ? "Check audio"
      : playing
        ? "Pause music"
        : "Play music";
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
        aria-label={label}
        title={label}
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
        {failed ? (
          <VolumeOff size={18} aria-hidden />
        ) : playing ? (
          <Volume2 size={18} aria-hidden />
        ) : (
          <VolumeX size={18} aria-hidden />
        )}
        {!iconOnly && label}
      </button>
    </>
  );
}

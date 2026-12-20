"use client";

import { Pause, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppWindow, type WindowGroup } from "@/components/app-window";
import { Art } from "@/components/art";
import { CHAPTERS } from "@/components/home/film";
import { reducedMotion } from "@/components/motion";
import { hasFilm, site } from "@/lib/site";

/** How long each chapter rests on its last picture: long enough to read its caption. */
const HOLD = [2.8, 2.6, 2.4, 3.4];
const length = (i: number) => CHAPTERS[i].to - CHAPTERS[i].from + HOLD[i];

export default function DemoModal({
  groups,
  selected,
  total,
  onClose,
}: {
  groups: WindowGroup[];
  selected: number;
  total: number;
  onClose: () => void;
}) {
  return hasFilm() ? <Film onClose={onClose} /> : <Player groups={groups} selected={selected} total={total} onClose={onClose} />;
}

/** The film, playing with its sound. Nothing comes from YouTube until this is open. */
function Film({ onClose }: { onClose: () => void }) {
  return (
    <div className="relative animate-[settle_0.4s_cubic-bezier(0.16,1,0.3,1)_backwards]">
      <div className="aspect-video overflow-hidden rounded-[18px] bg-black shadow-[0_40px_100px_-30px_rgb(0_0_0/0.8)]">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${site.film.youtube}?autoplay=1&rel=0&playsinline=1`}
          title={site.film.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="size-full"
        />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close the film"
        className="absolute -top-12 right-0 grid size-9 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/**
 * The story, playing by itself: chapter by chapter at its own pace, resting on each with
 * its caption, then looping.
 */
function Player({ groups, selected, total, onClose }: { groups: WindowGroup[]; selected: number; total: number; onClose: () => void }) {
  const steps = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [time, setTime] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const clock = useRef({ chapter: 0, elapsed: 0, paused: false, still: false });

  const go = useCallback((i: number) => {
    const c = clock.current;
    const ch = CHAPTERS[i];
    c.chapter = i;
    c.elapsed = c.paused || c.still ? ch.to - ch.from : 0;
    setChapter(i);
    setTime(ch.from + c.elapsed);
    steps.current?.style.setProperty("--progress", String(c.still ? 1 : c.elapsed / length(i)));
  }, []);

  const toggle = () => {
    const c = clock.current;
    c.paused = !c.paused;
    setPaused(c.paused);
  };

  useEffect(() => {
    const c = clock.current;
    c.still = reducedMotion();
    setStill(c.still);
    go(0);
    if (c.still) return;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (!c.paused && !document.hidden) {
        c.elapsed += dt;
        const ch = CHAPTERS[c.chapter];
        if (c.elapsed >= length(c.chapter)) {
          go((c.chapter + 1) % CHAPTERS.length);
        } else {
          setTime(ch.from + Math.min(c.elapsed, ch.to - ch.from));
          steps.current?.style.setProperty("--progress", (c.elapsed / length(c.chapter)).toFixed(4));
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go]);

  const onClean = useCallback(() => go(2), [go]);
  const onRescan = useCallback(() => go(0), [go]);

  return (
    <div className="animate-[settle_0.4s_cubic-bezier(0.16,1,0.3,1)_backwards]">
      <div className="relative isolate overflow-hidden rounded-[22px] px-[4%] pt-14 pb-[4%]">
        <Art name="hero" sizes="(min-width: 1240px) 1200px, 100vw" className="absolute inset-0 -z-10 size-full object-cover" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the demo"
          className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full bg-black/25 text-white transition-colors hover:bg-black/40"
        >
          <X className="size-4" />
        </button>
        <div className="mx-auto" style={{ width: "min(100%, calc((100svh - 260px) * 70 / 42.5))" }}>
          <AppWindow groups={groups} selected={selected} total={total} time={time} camera={!still} onClean={onClean} onRescan={onRescan} />
        </div>
      </div>

      <div className="mt-5 grid gap-4 px-2 text-center sm:grid-cols-[1fr_auto] sm:items-center sm:text-left">
        <div className="grid" aria-live={paused || still ? "polite" : "off"}>
          {CHAPTERS.map((c, i) => (
            <p
              key={c.label}
              aria-hidden={i !== chapter}
              className="col-start-1 row-start-1 transition-[opacity,translate,filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ opacity: i === chapter ? 1 : 0, filter: i === chapter ? "none" : "blur(6px)", translate: `0 ${i === chapter ? 0 : 6}px` }}
            >
              <span className="block text-lg font-semibold tracking-tight">{c.title}</span>
              <span className="block text-[15px] text-muted">{c.text}</span>
            </p>
          ))}
        </div>

        <div ref={steps} className="flex items-center justify-center gap-1">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.label}
              type="button"
              aria-current={i === chapter ? "step" : undefined}
              aria-label={`${i + 1}. ${c.label}: ${c.title}`}
              onClick={() => go(i)}
              className={`flex w-16 cursor-pointer flex-col gap-1.5 py-1 text-left text-xs transition-colors sm:w-20 ${i === chapter ? "text-text" : "text-faint hover:text-muted"}`}
            >
              <span className="block h-0.5 overflow-hidden rounded-full bg-white/15">
                <span
                  className="block h-full origin-left rounded-full bg-white"
                  style={{ transform: i < chapter ? "none" : i > chapter ? "scaleX(0)" : "scaleX(var(--progress, 0))" }}
                />
              </span>
              {c.label}
            </button>
          ))}
          {!still && (
            <button
              type="button"
              onClick={toggle}
              aria-label={paused ? "Play the demo" : "Pause the demo"}
              className="ml-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-line-strong text-muted transition-colors hover:bg-white/5 hover:text-text"
            >
              {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, type RefObject } from "react";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Whether a little story should play. The page renders the finished state ("final"),
 * so it reads right without JavaScript and when it is already on screen at load.
 * Otherwise it goes back to its start ("armed") and plays once ("playing") when it is
 * well into view; scrolling away never replays or undoes it.
 */
export function usePlay(ref: RefObject<Element | null>, margin = "0px 0px -28% 0px") {
  const [state, setState] = useState<"final" | "armed" | "playing">("final");
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !("IntersectionObserver" in window)) return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;
    setState("armed");
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        watch.disconnect();
        setState("playing");
      },
      { rootMargin: margin },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, margin]);
  return state;
}

/** Runs `steps` (delay in ms, action) once `active` turns true. */
export function useSteps(active: boolean, steps: [number, () => void][]) {
  useEffect(() => {
    if (!active) return;
    const timers = steps.map(([ms, run]) => window.setTimeout(run, ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
    // The steps are fixed for a component; only `active` starts them.
  }, [active]);
}

/** A number that eases from 0 to 1 over `ms` once `active` is true (1 when not armed). */
export function useTween(active: boolean, armed: boolean, ms = 1200, wait = 0) {
  const [t, setT] = useState(armed ? 0 : 1);
  useEffect(() => {
    if (!armed) {
      setT(1);
      return;
    }
    if (!active) {
      setT(0);
      return;
    }
    let raf = 0;
    const start = performance.now() + wait;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      setT(1 - (1 - p) ** 4);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, armed, ms, wait]);
  return t;
}

/** Marks an element `data-paused` while it is off screen, which pauses its CSS loops. */
export function usePauseOffscreen(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const watch = new IntersectionObserver(([e]) => el.toggleAttribute("data-paused", !e?.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);
}

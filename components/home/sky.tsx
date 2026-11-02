"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Art } from "@/components/art";
import { reducedMotion } from "@/components/motion";

// Back to front. The deeper ribbon leans less with the pointer and floats more slowly.
// Everything that doesn't move is baked into hero-bg (scripts/art.mjs), so the browser
// only has these two layers to move.
const LAYERS = [
  { name: "hero-a", depth: 0.6, float: "float-a 21s" },
  { name: "hero-b", depth: 1, float: "float-b 25s" },
] as const;

/**
 * The hero's sky, alive: its silk floats on slow currents and leans with the pointer by
 * its depth (following a little behind it). The stage it sits on pauses it while it is
 * off screen; with reduced motion it is a still picture.
 */
export function Sky({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const aim = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let raf = 0;
    const step = () => {
      now.x += (aim.x - now.x) * 0.05;
      now.y += (aim.y - now.y) * 0.05;
      el.style.setProperty("--px", now.x.toFixed(4));
      el.style.setProperty("--py", now.y.toFixed(4));
      raf = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.0004 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      aim.x = e.clientX / window.innerWidth - 0.5;
      aim.y = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const fit = "absolute inset-0 size-full object-cover object-[50%_0%] max-sm:object-[78%_0%]";

  return (
    <div ref={ref} aria-hidden="true" className={`overflow-hidden [--px:0] [--py:0] ${className}`}>
      <Art name="hero-bg" priority sizes="max(100vw, 1500px)" className={fit} />
      {LAYERS.map((l) => (
        <div
          key={l.name}
          className="sky-layer absolute inset-0"
          style={{ "--depth": l.depth, animation: `${l.float} ease-in-out infinite` } as CSSProperties}
        >
          <Art name={l.name} priority sizes="max(100vw, 1500px)" className={fit} />
        </div>
      ))}
    </div>
  );
}

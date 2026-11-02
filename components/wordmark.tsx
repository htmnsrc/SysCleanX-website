"use client";

import { useEffect, useRef } from "react";

/**
 * The name set huge above the footer. Its letters are barely lighter than the page;
 * a soft light finds their edges where the pointer is (following a little behind
 * it), and rests in the middle when there is no pointer.
 */
export function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const zone = el.closest("section") ?? el;
    const aim = { x: 0, y: 0 };
    const now = { x: Number.NaN, y: 0 };
    let raf = 0;
    const step = () => {
      now.x += (aim.x - now.x) * 0.14;
      now.y += (aim.y - now.y) * 0.14;
      el.style.setProperty("--x", `${now.x.toFixed(1)}px`);
      el.style.setProperty("--y", `${now.y.toFixed(1)}px`);
      raf = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: Event) => {
      const p = e as PointerEvent;
      const box = el.getBoundingClientRect();
      aim.x = p.clientX - box.left;
      aim.y = p.clientY - box.top;
      if (Number.isNaN(now.x)) {
        now.x = box.width / 2;
        now.y = box.height * 0.45;
      }
      if (!raf) raf = requestAnimationFrame(step);
    };
    zone.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      zone.removeEventListener("pointermove", move);
    };
  }, []);

  const text =
    "block text-center text-[clamp(3.5rem,16.5vw,15rem)] leading-[0.8] font-semibold tracking-[-0.065em] whitespace-nowrap select-none";

  return (
    <div ref={ref} aria-hidden="true" className="relative mt-20 -mb-[0.2em] [--x:50%] [--y:45%]">
      <span
        className={`${text} text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.08)]`}
        style={{
          backgroundImage: "linear-gradient(180deg, rgb(255 255 255 / 0.14) 0%, rgb(255 255 255 / 0.04) 55%, transparent 100%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
      >
        SysCleanX
      </span>
      <span
        className={`${text} absolute inset-0 text-white/[0.06] [-webkit-text-stroke:1.2px_rgb(255_255_255/0.85)]`}
        style={{
          WebkitMaskImage: "radial-gradient(circle clamp(160px, 22vw, 320px) at var(--x) var(--y), #000, transparent 72%)",
          maskImage: "radial-gradient(circle clamp(160px, 22vw, 320px) at var(--x) var(--y), #000, transparent 72%)",
          filter: "drop-shadow(0 0 12px rgb(255 255 255 / 0.3))",
        }}
      >
        SysCleanX
      </span>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const ROW = 60;
const VISIBLE = 7;
/** Names drawn either side of the middle: the three on show, plus enough for a turn of three. */
const RANGE = 6;
/** After the visitor turns it, the wheel waits this long before turning by itself again. */
const IDLE = 6000;

export type WheelItem = { name: string; detail: string };

/**
 * A picker drum that turns by itself, one item at a time, and can be turned: click a
 * name, drag it with a mouse (a flick carries on), use the arrow keys, or scroll over it
 * once it has been clicked. On a touch screen a swipe always scrolls the page, never the
 * wheel (it is most of a phone's screen tall); tapping a name turns it. It is endless:
 * place k shows item k mod n, and only the names near the middle are drawn.
 */
export function Wheel({ items }: { items: WheelItem[] }) {
  const n = items.length;
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const [animate, setAnimate] = useState(true);
  const touched = useRef(0);
  const hovered = useRef(false);
  const visible = useRef(false);
  const engaged = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const turnByWheel = useRef<((e: WheelEvent) => void) | null>(null);
  const pointer = useRef<{ id: number; y: number; t: number; v: number } | null>(null);

  const choose = (i: number) => {
    touched.current = Date.now();
    setAnimate(true);
    setIndex(i);
  };

  // Until it has been touched there is no wheel listener at all: one that can cancel
  // scrolling makes the browser wait for the page before any scroll that starts over it.
  const engage = () => {
    if (engaged.current) return;
    engaged.current = true;
    if (turnByWheel.current) box.current?.addEventListener("wheel", turnByWheel.current, { passive: false });
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let acc = 0;
    const turn = (e: WheelEvent) => {
      if (!hovered.current) return;
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) >= 50) {
        const step = Math.sign(acc);
        acc = 0;
        touched.current = Date.now();
        setAnimate(true);
        setIndex((i) => i + step);
      }
    };
    turnByWheel.current = turn;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const stop = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    };
    const syncTimer = () => {
      if (reduced || !visible.current || document.hidden) {
        stop();
        return;
      }
      if (!timer) {
        timer = window.setInterval(() => {
          if (!hovered.current && !pointer.current && Date.now() - touched.current > IDLE) {
            setAnimate(true);
            setIndex((i) => i + 1);
          }
        }, 1700);
      }
    };

    const watch = new IntersectionObserver(([e]) => {
      visible.current = !!e?.isIntersecting;
      syncTimer();
    });
    watch.observe(el);
    document.addEventListener("visibilitychange", syncTimer);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", syncTimer);
      el.removeEventListener("wheel", turn);
      watch.disconnect();
    };
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // A touch is left to the page, to scroll it; a tap still reaches the names.
    if (e.pointerType === "touch") return;
    // A press with the mouse is deliberate.
    if (e.pointerType === "mouse") engage();
    pointer.current = { id: e.pointerId, y: e.clientY, t: performance.now(), v: 0 };
    touched.current = Date.now();
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const dy = e.clientY - p.y;
    if (Math.abs(dy) > 4 && !e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setAnimate(false);
    }
    const now = performance.now();
    p.v = (dy / ROW - drag) / Math.max(1, now - p.t);
    p.t = now;
    setDrag(dy / ROW);
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    pointer.current = null;
    if (!p || p.id !== e.pointerId) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; // a click, handled by the item
    // Where the drag left it, plus a little of its last speed, at most three names further.
    const flick = Math.max(-3, Math.min(3, p.v * 180));
    setDrag(0);
    choose(index - Math.round(drag + flick));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (step) {
      e.preventDefault();
      engage();
      choose(index + step);
    }
  };

  const pos = index - drag;
  const mid = Math.round(pos);
  const slot = (k: number) => ((k % n) + n) % n;
  const current = items[slot(mid)];
  const near = Array.from({ length: 2 * RANGE + 1 }, (_, j) => mid - RANGE + j);

  return (
    <div>
      <div
        ref={box}
        role="listbox"
        tabIndex={0}
        aria-label="Places SysCleanX never deletes from"
        aria-activedescendant={`wheel-${mid}`}
        className="relative mx-auto w-full max-w-md cursor-grab touch-pan-y select-none outline-none [contain:layout_style_paint] active:cursor-grabbing focus-visible:[&>div:first-child]:border-white/40"
        style={{ height: ROW * VISIBLE }}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <div className="absolute inset-x-4 top-1/2 h-[64px] -translate-y-1/2 rounded-[18px] border border-line-strong bg-white/[0.05] transition-colors" />
        <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(transparent,black_32%,black_68%,transparent)]">
          <ul
            className={`relative ${animate ? "transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]" : ""}`}
            style={{ transform: `translateY(${(VISIBLE / 2 - 0.5 - pos) * ROW}px)` }}
          >
            {near.map((k) => {
              const d = Math.abs(k - pos);
              return (
                <li
                  key={k}
                  id={`wheel-${k}`}
                  role="option"
                  aria-selected={k === mid}
                  aria-posinset={slot(k) + 1}
                  aria-setsize={n}
                  onClick={() => {
                    engage();
                    choose(k);
                  }}
                  className={`absolute inset-x-0 grid place-items-center font-semibold tracking-tight ${animate ? "transition-[opacity,transform,color] duration-[900ms]" : ""}`}
                  style={{
                    top: k * ROW,
                    height: ROW,
                    fontSize: 34,
                    color: d < 0.5 ? "#fff" : "rgb(243 244 246 / 0.5)",
                    opacity: d < 0.5 ? 1 : Math.max(0, 0.78 - d * 0.18),
                    transform: `scale(${Math.max(0.72, 1 - Math.min(d, 1) * 0.1 - Math.max(0, d - 1) * 0.06)})`,
                  }}
                >
                  {items[slot(k)].name}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p key={current.name} className="mx-auto mt-6 min-h-[3em] max-w-sm animate-[settle_0.5s_ease-out_backwards] text-center text-sm leading-relaxed text-muted">
        <span className="font-medium text-text">{current.name}.</span> {current.detail}
      </p>
    </div>
  );
}

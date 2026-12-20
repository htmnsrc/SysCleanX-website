"use client";

import { Check, ChevronRight, Cog, LayoutGrid, ListFilter, Minus, Power, Settings, Shield, Square, SquareMinus, Wrench, X } from "lucide-react";
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { formatBytes, formatCount } from "@/lib/format";
import s from "./app-window.module.css";

const GB = 1024 ** 3;
const MB = 1024 ** 2;

export type WindowGroup = { name: string; blurb: string; picked: number; total: number };

/** Sample sizes per category: [found, cleaned when only some items are selected]. */
const SIZES: Record<string, [number, number]> = {
  System: [1.9 * GB, 1.8 * GB],
  Browsers: [2.3 * GB, 2.2 * GB],
  Applications: [2.0 * GB, 1.9 * GB],
  Developer: [1.5 * GB, 1.2 * GB],
  "Deep Clean": [640 * MB, 0.5 * GB],
};
const FOUND = 13.1 * GB;
const DRIVE = 953 * GB;
const FREE = 412 * GB;
const FILES_SCANNED = 41_386;
const FILES_REMOVED = 23_418;

// The window's story in seconds: scan, the cursor clicks "Clean now", clean, done.
// The page decides which moment to show (see components/home/scene.tsx).
export const SCAN_END = 3.6;
export const CLICK = 6.1;
export const CLEAN_START = 6.5;
export const CLEAN_END = 10.1;
export const END = 13;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
const easeOut = (v: number) => 1 - (1 - v) ** 3;

type Row = WindowGroup & { size: number; clean: number; check: "on" | "off" | "mixed" };

function frame(t: number, rows: Row[]) {
  const ready = rows.reduce((sum, r) => sum + r.clean, 0);
  const scanP = ease(clamp(t / SCAN_END));
  const cleanP = ease(clamp((t - CLEAN_START) / (CLEAN_END - CLEAN_START)));
  const phase = t < SCAN_END ? "scan" : t < CLEAN_START ? "ready" : t < CLEAN_END ? "clean" : "done";
  const order = rows.flatMap((r, i) => (r.clean > 0 ? [i] : []));
  const cleaned = ready * cleanP;

  const rowStates = rows.map((r, i) => {
    const since = t - 0.25 - i * 0.42;
    const share = order.includes(i) ? clamp(cleanP * order.length - order.indexOf(i)) : 0;
    return {
      shown: phase === "scan" ? easeOut(clamp(since / 0.5)) : 1,
      size: phase === "scan" ? r.size * easeOut(clamp(since / 1.4)) : r.size - r.clean * share,
      active: phase === "clean" && share > 0 && share < 1,
      done: share >= 1 && r.clean >= r.size,
    };
  });
  const current = rows[order[Math.min(order.length - 1, Math.floor(cleanP * order.length))]];

  return {
    phase,
    ready,
    number: phase === "scan" ? ready * scanP : phase === "ready" ? ready : phase === "clean" ? cleaned : ready,
    progress: phase === "scan" ? scanP : cleanP,
    scanned: { files: FILES_SCANNED * scanP, bytes: FOUND * scanP },
    removed: FILES_REMOVED * cleanP,
    current: current?.name ?? "",
    free: FREE + (phase === "clean" || phase === "done" ? cleaned : 0),
    junk: phase === "scan" ? ready * scanP : ready - (phase === "clean" || phase === "done" ? cleaned : 0),
    rows: rowStates,
    cursor: {
      // To the Recommended preset, a press there, then on to Clean now.
      toPreset: ease(clamp((t - 4.4) / 0.6)),
      toButton: ease(clamp((t - 5.45) / 0.55)),
      opacity: clamp((t - 4.3) / 0.25) * (1 - clamp((t - CLEAN_START - 0.5) / 0.3)),
      presetDown: t >= 5.1 && t < 5.32,
      down: t >= CLICK - 0.1 && t < CLICK + 0.15,
    },
    toast: clamp((t - CLEAN_END - 0.1) / 0.3),
  };
}

const NAV = [
  { label: "Clean", icon: ListFilter },
  { label: "Apps", icon: LayoutGrid },
  { label: "Startup", icon: Power },
  { label: "Services", icon: Cog },
  { label: "Debloat", icon: SquareMinus },
  { label: "Tools", icon: Wrench },
  { label: "Settings", icon: Settings },
];

type Props = {
  groups: WindowGroup[];
  selected: number;
  total: number;
  /** The moment of the story to show, in seconds. */
  time: number;
  /** Clicking Clean now or Rescan in the picture jumps the demo there. */
  onClean?: () => void;
  onRescan?: () => void;
  /** Let a camera follow the action: close up on the choice, the cleaning and the result. */
  camera?: boolean;
};

type Point = { x: number; y: number };

const W = 70;
const H = 42.5;

/**
 * Where the camera looks at a moment of the story: a point of the window, in em, and a
 * zoom. Like a screen recording that zooms in where the clicks are: the choice of preset
 * and Clean now up close, then the list as it empties, then the result.
 */
function shotAt(t: number, at: { preset: Point; button: Point }) {
  if (t >= 4.15 && t < CLEAN_START + 0.35) return { ...mid(at.preset, at.button), zoom: 1.5 };
  if (t >= CLEAN_START + 0.35 && t < CLEAN_END) return { x: 41, y: 25, zoom: 1.16 };
  if (t >= CLEAN_END + 0.15) return { x: 45, y: 26, zoom: 1.14 };
  return { x: W / 2, y: H / 2, zoom: 1 };
}

const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 1.5 });

/** The lens's transform for a shot: the point in the middle, without showing past the edges. */
function lens({ x, y, zoom }: Point & { zoom: number }) {
  if (zoom === 1) return "none";
  const tx = Math.min(0, Math.max(W * (1 - zoom), W / 2 - zoom * x));
  const ty = Math.min(0, Math.max(H * (1 - zoom), H / 2 - zoom * y));
  return `translate(${tx.toFixed(3)}em, ${ty.toFixed(3)}em) scale(${zoom})`;
}

const TITLEBAR = (
  <div className={s.titlebar}>
    <span className={s.titleApp}>
      <img src="/logo-64.webp" width={16} height={16} decoding="async" alt="" />
      SysCleanX
    </span>
    <span className={s.controls}>
      <span><Minus /></span>
      <span><Square /></span>
      <span><X /></span>
    </span>
  </div>
);

const SIDEBAR_TOP = (
  <>
    <div className={s.wordmark}>
      <img src="/logo-64.webp" width={24} height={24} decoding="async" alt="" />
      <span className={s.brandText}>
        SysCleanX<span className={s.version}>v2.1</span>
      </span>
    </div>
    <nav className={s.nav}>
      {NAV.map(({ label, icon: Icon }, i) => (
        <span key={label} className={`${s.navItem} ${i === 0 ? s.navActive : ""}`}>
          <Icon />
          {label}
        </span>
      ))}
    </nav>
  </>
);

const SIDEBAR_ADMIN = (
  <>
    <span className={s.driveTotal}>of {formatBytes(DRIVE)} total</span>
    <span className={s.admin}>
      <Shield /> Administrator
    </span>
  </>
);

const LIST_HEAD = (
  <div className={s.listHead}>
    What to clean
    <span className={s.legend}>
      <span><i style={{ background: "var(--dot-safe)" }} />Safe</span>
      <span><i style={{ background: "var(--dot-mid)" }} />Recommended</span>
      <span><i style={{ background: "var(--dot-high)" }} />Expert</span>
    </span>
  </div>
);

function Window({ groups, selected, total, time, onClean, onRescan, camera = false }: Props) {
  const { rows, maxRow } = useMemo(() => {
    const list: Row[] = groups.map((g) => {
      const [size, partial] = SIZES[g.name] ?? [1 * GB, 0.5 * GB];
      const check = g.picked === 0 ? "off" : g.picked === g.total ? "on" : "mixed";
      return { ...g, size, clean: check === "on" ? size : check === "off" ? 0 : partial, check };
    });
    return { rows: list, maxRow: Math.max(...list.map((r) => r.size)) };
  }, [groups]);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);
  const presetRef = useRef<HTMLSpanElement>(null);
  const [target, setTarget] = useState({ x: 62, y: 12 });
  const [preset, setPreset] = useState({ x: 52, y: 4.5 });

  // Where the preset and "Clean now" are, in em, so the cursor lands on them and the
  // camera finds them at any size. Measured in the lens, whose zoom (like any scaling of
  // the window around it) is on both sides of the sum.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const button = buttonRef.current;
    const seg = presetRef.current;
    if (!root || !button || !seg) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const em = (parseFloat(getComputedStyle(root).fontSize) || 16) * (r.width / root.offsetWidth || 1);
      const at = (el: Element, fx: number, fy: number) => {
        const b = el.getBoundingClientRect();
        return { x: (b.left - r.left + b.width * fx) / em, y: (b.top - r.top + b.height * fy) / em };
      };
      setTarget(at(button, 0.5, 0.55));
      setPreset(at(seg, 0.55, 0.6));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  const f = frame(time, rows);
  const busy = f.phase === "scan" || f.phase === "clean";
  const finished = f.phase === "done";
  const usedPct = ((DRIVE - f.free) / DRIVE) * 100;
  const junkPct = (f.junk / DRIVE) * 100;
  const cursorFrom = { x: target.x + 6, y: target.y + 16 };
  const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
  const { x: cx, y: cy } = f.cursor.toButton > 0 ? lerp(preset, target, f.cursor.toButton) : lerp(cursorFrom, preset, f.cursor.toPreset);
  const ready = f.phase === "ready";
  const view = camera ? lens(shotAt(time, { preset, button: target })) : "none";

  return (
    <div className={s.frame}>
      <div className={s.window} role="img" aria-label={`SysCleanX scanning a PC, finding ${formatBytes(f.ready)} of junk and cleaning it`}>
        <div ref={rootRef} className={s.lens} style={{ transform: view }}>
          {TITLEBAR}

          <div className={s.body}>
            <aside className={s.sidebar}>
              {SIDEBAR_TOP}
              <div className={s.sideFoot}>
                <div className={s.sideDivider} />
                <div className={s.driveRow}>
                  <span className={s.driveLabel}>C:</span>
                  <span>{formatBytes(f.free)} free</span>
                </div>
                <div className={s.track}>
                  <i style={{ transform: `scaleX(${usedPct / 100})` }} />
                </div>
                {SIDEBAR_ADMIN}
              </div>
            </aside>

            <div className={s.main}>
              <div className={s.head}>
                <div>
                  <div className={s.title}>Clean</div>
                  <div className={s.subtitle}>Remove junk files, caches and leftovers</div>
                </div>
                <div className={s.segmented}>
                  <span>Safe</span>
                  <span ref={presetRef} className={s.segOn} data-pressed={f.cursor.presetDown ? "" : undefined}>
                    Recommended
                  </span>
                  <span>Custom</span>
                </div>
              </div>

              <div className={s.summary}>
                <div className={s.sumTop}>
                  <div>
                    <div className={s.big}>
                      <span className={s.bigNum}>{formatBytes(f.number)}</span>
                      <span className={s.bigLabel}>{f.phase === "clean" || finished ? "freed" : "ready to clean"}</span>
                    </div>
                    <div className={s.statLine}>
                      {busy ? (
                        <>
                          <span className={s.statBusy}>
                            {f.phase === "scan" ? "Scanning…" : `Cleaning ${f.current}…`}
                            <span className={s.dim}>
                              {"  ·  "}
                              {f.phase === "scan"
                                ? `${formatCount(f.scanned.files)} files, ${formatBytes(f.scanned.bytes)}`
                                : `${formatCount(f.removed)} files removed`}
                            </span>
                          </span>
                          <span className={s.progress}>
                            <i style={{ transform: `scaleX(${f.progress})` }} />
                          </span>
                          <span className={s.cancel}>Cancel</span>
                        </>
                      ) : finished ? (
                        <span>
                          {formatCount(FILES_REMOVED)} files removed. Every deleted file is in the log.
                        </span>
                      ) : (
                        <span>
                          {formatBytes(FOUND)} found in total · {selected} of {total} items selected
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={s.actions}>
                    <span className={s.rescan} data-clickable={onRescan && !busy ? "" : undefined} onClick={!busy ? onRescan : undefined}>
                      Rescan
                    </span>
                    <span
                      ref={buttonRef}
                      className={s.cleanBtn}
                      data-disabled={busy || finished ? "" : undefined}
                      data-pressed={f.cursor.down ? "" : undefined}
                      data-clickable={onClean && ready ? "" : undefined}
                      onClick={ready ? onClean : undefined}
                    >
                      {f.phase === "clean" ? "Cleaning…" : "Clean now"}
                    </span>
                  </div>
                </div>

                <div className={s.drive}>
                  <div className={s.driveBar}>
                    <i className={s.used} style={{ transform: `scaleX(${Math.max(0, (usedPct - junkPct) / 100)})` }} />
                    <i className={s.junk} style={{ left: `${usedPct - junkPct}%`, width: `${junkPct}%`, opacity: f.junk > 1 * MB ? 1 : 0 }} />
                  </div>
                  <div className={s.driveText}>
                    <b>Drive C:</b> {formatBytes(f.free)} free of {formatBytes(DRIVE)}
                    {f.junk > 1 * MB && <span className={s.gain}>{`  ·  +${formatBytes(f.junk)} after cleaning`}</span>}
                  </div>
                </div>

                <div className={s.divider} />
                <div className={s.sumFoot}>
                  <span className={s.toggle} />
                  Create a restore point first
                  <span className={s.lastClean}>
                    {finished ? `Last clean just now · ${formatBytes(13.9 * GB + f.ready)} freed in total` : "Last clean 3 days ago · 13.9 GB freed in total"}
                  </span>
                </div>
              </div>

              {LIST_HEAD}

              <div className={s.list}>
                {rows.map((r, i) => {
                  const st = f.rows[i];
                  return (
                    <div
                      key={r.name}
                      className={s.row}
                      data-active={st.active ? "" : undefined}
                      style={{ opacity: st.shown, transform: `translateY(${(1 - st.shown) * 0.6}em)` }}
                    >
                      <span className={`${s.check} ${r.check !== "off" ? s.checkOn : ""}`}>
                        {r.check === "on" && <Check />}
                        {r.check === "mixed" && <Minus />}
                      </span>
                      <span className={s.rowText}>
                        <span className={s.rowName}>{r.name}</span>
                        <span className={s.rowSub}>
                          {r.picked} of {r.total} selected · {r.blurb}
                        </span>
                      </span>
                      <span className={s.rowRight}>
                        {st.done ? (
                          <span className={s.cleaned}>
                            <Check /> Cleaned
                          </span>
                        ) : (
                          <span className={s.rowSize}>{formatBytes(st.size)}</span>
                        )}
                        <span className={s.mini}>
                          <i style={{ transform: `scaleX(${st.size / maxRow})` }} />
                        </span>
                        <ChevronRight className={s.chev} />
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className={s.toast} style={{ opacity: f.toast, transform: `translateY(${(1 - f.toast) * 0.8}em)` }}>
            <span className={s.ok}>
              <Check />
            </span>
            Freed {formatBytes(f.ready)}
            <span className={s.toastLink}>Details</span>
          </div>

          <svg
            className={s.cursor}
            viewBox="0 0 24 24"
            style={{ transform: `translate(${cx}em, ${cy}em) scale(${f.cursor.down ? 0.86 : 1})`, opacity: f.cursor.opacity }}
          >
            <path d="M4 2.5 19.5 13l-6.8 1.3 3.9 7.2-2.6 1.4-3.9-7.3L5 20.5Z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** The window re-renders only when its moment (or its data) actually changes. */
export const AppWindow = memo(Window);

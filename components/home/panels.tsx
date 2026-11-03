"use client";

// Replicas of parts of the app, shown on the wallpapers and drawn the way the app draws
// itself: solid, in its own colours, with its violet for actions. Each tells its own
// short story the first time it is well into view (components/motion.ts), then stays
// put; the startup switches stay clickable.
import { Check, FileWarning, FolderOpen, KeyRound, Lock, Minus } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { usePlay, useSteps, useTween } from "@/components/motion";
import { formatBytes, formatCount } from "@/lib/format";

const GB = 1024 ** 3;

function Panel({ children, className = "", ref }: { children: React.ReactNode; className?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      className={`relative w-full max-w-[400px] overflow-hidden rounded-[14px] border border-app-border bg-app-card p-1.5 text-[13px] text-app-text shadow-[0_30px_60px_-30px_rgb(0_0_0/0.75)] ${className}`}
    >
      {children}
    </div>
  );
}

/** The app's buttons: its violet for the main action, and plain violet words (like its
 * Refresh) for the quiet ones. */
function Button({
  children,
  pressed = false,
  quiet = false,
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  pressed?: boolean;
  quiet?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const look = quiet
    ? `ml-auto inline-block px-1 py-1 text-[12px] font-medium text-accent transition-opacity max-sm:whitespace-nowrap duration-200 ${pressed ? "opacity-60" : ""}`
    : `ml-auto inline-block rounded-[7px] bg-accent px-2.5 py-1 text-[12px] font-medium text-on-accent transition-[transform,filter,opacity] max-sm:whitespace-nowrap duration-200 ${
        pressed ? "scale-90 brightness-90" : ""
      }`;
  if (!onClick) return <span className={look}>{children}</span>;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${look} cursor-pointer active:scale-95 disabled:cursor-default disabled:opacity-40 ${quiet ? "hover:opacity-75" : "hover:brightness-110"}`}
    >
      {children}
    </button>
  );
}

/** A row the visitor can tick, like the app's own lists. */
function ToggleRow({ on, onToggle, disabled = false, children }: { on: boolean; onToggle: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      disabled={disabled}
      onClick={onToggle}
      className="flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors hover:bg-app-hover disabled:cursor-default disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function PanelHead({ title, meta, action }: { title: string; meta?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-3 pt-2.5 pb-2 max-sm:flex-wrap max-sm:gap-y-1">
      <span className="font-medium max-sm:whitespace-nowrap">{title}</span>
      {meta && <span className="text-app-muted max-sm:whitespace-nowrap">{meta}</span>}
      {action}
    </div>
  );
}

function Tick({ on = true, mixed = false }: { on?: boolean; mixed?: boolean }) {
  return (
    <span
      className={`grid size-4 shrink-0 place-items-center rounded-[4px] border transition-[background-color,border-color] duration-300 ${
        on ? "border-accent bg-accent text-on-accent" : "border-app-border-strong"
      }`}
    >
      <span className={`transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${on ? "scale-100" : "scale-0"}`}>
        {mixed ? <Minus className="size-3" strokeWidth={3.5} /> : <Check className="size-3" strokeWidth={3.5} />}
      </span>
    </span>
  );
}

function Row({ children, style, className = "" }: { children: React.ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <div className={`flex items-center gap-3 rounded-[8px] px-3 py-2.5 ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Rows that slide in one by one once `shown`. */
const arrive = (shown: boolean, i: number, gap = 130): CSSProperties => ({
  opacity: shown ? 1 : 0,
  transform: shown ? "none" : "translateY(8px)",
  transition: "opacity 0.5s ease-out, transform 0.6s cubic-bezier(0.16,1,0.3,1)",
  transitionDelay: shown ? `${i * gap}ms` : "0ms",
});

/** Uninstalls, looks for leftovers, then lists what it found. */
export function UninstallPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const play = usePlay(ref);
  const [phase, setPhase] = useState(3); // ready, uninstalling, scanning, found
  useEffect(() => {
    if (play === "armed") setPhase(0);
  }, [play]);
  useSteps(play === "playing", [
    [250, () => setPhase(1)],
    [1950, () => setPhase(2)],
    [2900, () => setPhase(3)],
  ]);
  const bar = useTween(phase >= 1, play !== "final", 1500);
  const [removed, setRemoved] = useState(false);
  const rows = [
    { icon: FolderOpen, path: "AppData\\Local\\Discord", size: "412 MB" },
    { icon: FolderOpen, path: "AppData\\Roaming\\discord", size: "96 MB" },
    { icon: KeyRound, path: "HKCU\\Software\\Discord", size: "registry" },
  ];
  const status = ["Ready to uninstall", "Uninstalling…", "Looking for leftovers…", "Uninstalled · 3 leftovers found"][phase];

  return (
    <Panel ref={ref}>
      <div className="flex items-center gap-3 px-3 pt-2.5 pb-2">
        <span className="grid size-7 place-items-center rounded-[8px] bg-[#5865f2] text-[11px] font-bold">D</span>
        <div className="leading-tight">
          <div className="font-medium">Discord</div>
          <div key={phase} className="animate-[settle_0.4s_ease-out_backwards] text-[12px] text-app-muted">
            {status}
          </div>
        </div>
        <span
          className="ml-auto flex items-center gap-1 text-[12px] text-safe transition-[opacity,transform] duration-500"
          style={{ opacity: phase === 3 ? 1 : 0, transform: phase === 3 ? "none" : "scale(0.8)" }}
        >
          <Check className="size-3.5" /> Gone
        </span>
      </div>
      <div className="mx-3 mb-1 h-[3px] overflow-hidden rounded-capsule bg-app-border transition-opacity duration-500" style={{ opacity: phase === 1 || phase === 2 ? 1 : 0 }}>
        {phase === 2 ? (
          <div className="h-full w-1/3 animate-[scan_1s_ease-in-out_infinite] rounded-capsule bg-accent" />
        ) : (
          <div className="h-full rounded-capsule bg-accent" style={{ width: `${bar * 100}%` }} />
        )}
      </div>
      {rows.map((r, i) => (
        <Row key={r.path} style={arrive(phase === 3, i)}>
          <Tick on={!removed} />
          <r.icon className="size-4 shrink-0 text-app-muted" />
          <span className={`relative truncate transition-opacity duration-500 ${removed ? "opacity-45" : ""}`}>
            {r.path}
            <span className="absolute top-1/2 left-0 h-px w-full origin-left bg-app-muted transition-transform duration-500 ease-out" style={{ transform: `scaleX(${removed ? 1 : 0})`, transitionDelay: `${i * 90}ms` }} />
          </span>
          <span className="ml-auto shrink-0 text-app-muted">{r.size}</span>
        </Row>
      ))}
      <div className="flex items-center gap-3 px-3 pt-2 pb-1.5 transition-opacity duration-500 max-sm:flex-wrap max-sm:gap-y-2" style={{ opacity: phase === 3 ? 1 : 0.35 }}>
        <span key={String(removed)} className="animate-[settle_0.35s_ease-out_backwards] text-app-muted">
          {removed ? "508 MB moved to the Recycle Bin" : "508 MB · backed up first"}
        </span>
        <span className={`ml-auto rounded-[7px] ${phase === 3 && play === "playing" && !removed ? "animate-[ring_1.6s_ease-out_0.6s_2]" : ""}`}>
          <Button quiet={removed} onClick={() => setRemoved((r) => !r)} disabled={phase !== 3}>
            {removed ? "Undo" : "Remove leftovers"}
          </Button>
        </span>
      </div>
    </Panel>
  );
}

const STARTUP = [
  { name: "Discord", where: "Your account", final: true },
  { name: "Steam", where: "Your account", final: false },
  { name: "Spotify", where: "Startup folder", final: true },
  { name: "Microsoft Teams", where: "Your account", final: false },
  { name: "OldUpdater", where: "All users", final: false, missing: true },
];

/** The Startup page's switches: three flip off by themselves, then they are yours. */
export function StartupPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const play = usePlay(ref);
  const [on, setOn] = useState(STARTUP.map((e) => e.final));
  const off = (i: number) => () => setOn((list) => list.map((v, j) => (j === i ? false : v)));
  useEffect(() => {
    if (play === "armed") setOn(STARTUP.map(() => true));
  }, [play]);
  useSteps(play === "playing", [
    [600, off(1)],
    [1000, off(3)],
    [1400, off(4)],
  ]);
  const count = on.filter(Boolean).length;

  return (
    <Panel ref={ref}>
      <PanelHead title="Startup" meta={`${count} of ${STARTUP.length} start with Windows`} />
      {STARTUP.map((e, i) => (
        <Row key={e.name}>
          <button
            type="button"
            role="switch"
            aria-checked={on[i]}
            aria-label={`Start ${e.name} with Windows`}
            onClick={() => setOn((list) => list.map((v, j) => (j === i ? !v : v)))}
            className={`relative h-[18px] w-8 shrink-0 cursor-pointer rounded-capsule transition-colors duration-300 pointer-coarse:before:absolute pointer-coarse:before:-inset-3 ${on[i] ? "bg-accent" : "bg-app-border-strong"}`}
          >
            <span
              className={`absolute top-[2px] left-0 size-[14px] rounded-full bg-white shadow transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                on[i] ? "translate-x-[16px]" : "translate-x-[2px]"
              }`}
            />
          </button>
          <span className={`transition-colors duration-300 ${on[i] ? "" : "text-app-muted"}`}>{e.name}</span>
          {e.missing && <span className="rounded-[5px] bg-expert/20 px-1.5 py-px text-[11px] text-expert">missing</span>}
          <span className="ml-auto text-[12px] text-app-muted">{e.where}</span>
        </Row>
      ))}
    </Panel>
  );
}

const STORE = ["Candy Crush Saga", "Clipchamp", "Microsoft Bing News", "Solitaire Collection", "Xbox"];
const BLOAT = 4;

/** Ticks the bloat, presses Remove, and each app goes. Then the list is yours to try. */
export function DebloatPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const play = usePlay(ref);
  const [ticked, setTicked] = useState(STORE.map((_, i) => i < BLOAT));
  const [removed, setRemoved] = useState(STORE.map((_, i) => i < BLOAT));
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (play === "armed") {
      setTicked(STORE.map(() => false));
      setRemoved(STORE.map(() => false));
    }
  }, [play]);
  const tick = (i: number) => () => setTicked((l) => l.map((v, j) => (j === i ? true : v)));
  const remove = (i: number) => () => setRemoved((l) => l.map((v, j) => (j === i ? true : v)));
  useSteps(play === "playing", [
    ...Array.from({ length: BLOAT }, (_, i) => [300 + i * 170, tick(i)] as [number, () => void]),
    [1350, () => setPressed(true)],
    [1600, () => setPressed(false)],
    ...Array.from({ length: BLOAT }, (_, i) => [1750 + i * 180, remove(i)] as [number, () => void]),
  ]);
  const waiting = STORE.map((_, i) => i).filter((i) => ticked[i] && !removed[i]);
  const gone = removed.filter(Boolean).length;
  const act = () => {
    if (waiting.length) {
      waiting.forEach((i, k) => window.setTimeout(remove(i), k * 160));
    } else {
      setRemoved(STORE.map(() => false));
      setTicked(STORE.map(() => false));
    }
  };

  return (
    <Panel ref={ref} className="max-w-[420px]">
      <PanelHead
        title="Store apps"
        meta={waiting.length ? `${waiting.length} selected` : gone ? `${gone} removed` : "Tick to remove"}
        action={
          <Button pressed={pressed} quiet={!waiting.length && gone > 0} onClick={act} disabled={!waiting.length && !gone}>
            {waiting.length ? `Remove (${waiting.length})` : gone ? "Undo" : "Remove"}
          </Button>
        }
      />
      {STORE.map((name, i) => (
        <ToggleRow key={name} on={ticked[i]} disabled={removed[i]} onToggle={() => setTicked((l) => l.map((v, j) => (j === i ? !v : v)))}>
          <Tick on={ticked[i]} />
          <span className={`relative transition-opacity duration-500 ${removed[i] ? "opacity-45" : ""}`}>
            {name}
            <span className="absolute top-1/2 left-0 h-px w-full origin-left bg-app-muted transition-transform duration-500 ease-out" style={{ transform: `scaleX(${removed[i] ? 1 : 0})` }} />
          </span>
          <span className={`ml-auto text-[12px] transition-colors ${removed[i] ? "text-safe" : "text-app-muted"}`}>
            {removed[i] ? "Removed" : i >= BLOAT ? "Optional" : ""}
          </span>
        </ToggleRow>
      ))}
      <Row>
        <Lock className="size-4 shrink-0 text-app-muted" />
        <span className="text-app-muted">Microsoft Store</span>
        <span className="ml-auto text-[12px] text-app-muted">Windows component</span>
      </Row>
    </Panel>
  );
}

const BROKEN = [
  { name: "Photoshop CS6", what: "Shortcut to a missing program" },
  { name: "OldUpdater", what: "Starts a program that's gone" },
  { name: "Some Tool 1.2", what: "Uninstaller no longer exists" },
];

/** Ticks what is broken, presses Fix, and each item is fixed in turn. Then it is yours to try. */
export function RepairPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const play = usePlay(ref);
  const [ticked, setTicked] = useState(BROKEN.map(() => true));
  const [fixed, setFixed] = useState(BROKEN.map(() => true));
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (play === "armed") {
      setTicked(BROKEN.map(() => false));
      setFixed(BROKEN.map(() => false));
    }
  }, [play]);
  const fix = (i: number) => () => setFixed((l) => l.map((v, j) => (j === i ? true : v)));
  useSteps(play === "playing", [
    ...BROKEN.map((_, i) => [300 + i * 170, () => setTicked((l) => l.map((v, j) => (j === i ? true : v)))] as [number, () => void]),
    [1150, () => setPressed(true)],
    [1400, () => setPressed(false)],
    ...BROKEN.map((_, i) => [1500 + i * 260, fix(i)] as [number, () => void]),
  ]);
  const waiting = BROKEN.map((_, i) => i).filter((i) => ticked[i] && !fixed[i]);
  const done = fixed.filter(Boolean).length;
  const act = () => {
    if (waiting.length) waiting.forEach((i, k) => window.setTimeout(fix(i), k * 220));
    else {
      setFixed(BROKEN.map(() => false));
      setTicked(BROKEN.map(() => false));
    }
  };

  return (
    <Panel ref={ref}>
      <PanelHead
        title="Broken items"
        meta={done && !waiting.length ? `${done} fixed` : `${BROKEN.length - done} found`}
        action={
          <Button pressed={pressed} quiet={!waiting.length && done > 0} onClick={act} disabled={!waiting.length && !done}>
            {waiting.length ? `Fix (${waiting.length})` : done ? "Undo" : "Fix"}
          </Button>
        }
      />
      {BROKEN.map((b, i) => (
        <ToggleRow key={b.name} on={ticked[i]} disabled={fixed[i]} onToggle={() => setTicked((l) => l.map((v, j) => (j === i ? !v : v)))}>
          <Tick on={ticked[i]} />
          <div className="min-w-0 leading-tight">
            <div>{b.name}</div>
            <div className="grid text-[12px]">
              <span className="col-start-1 row-start-1 truncate text-app-muted transition-opacity duration-300" style={{ opacity: fixed[i] ? 0 : 1 }}>
                {b.what}
              </span>
              <span
                className="col-start-1 row-start-1 flex items-center gap-1 text-safe transition-[opacity,transform] duration-500"
                style={{ opacity: fixed[i] ? 1 : 0, transform: fixed[i] ? "none" : "translateY(4px)" }}
              >
                <Check className="size-3" strokeWidth={3} /> Fixed
              </span>
            </div>
          </div>
        </ToggleRow>
      ))}
    </Panel>
  );
}

const DRIVES = {
  "C:": {
    total: 451 * GB,
    files: 968_003,
    folders: [
      { name: "Users", size: 212 * GB, pct: 100 },
      { name: "Games", size: 148 * GB, pct: 70 },
      { name: "Windows", size: 31 * GB, pct: 15 },
      { name: "Program Files", size: 27 * GB, pct: 13 },
    ],
    largest: { name: "hiberfil.sys", size: 12.8 * GB },
  },
  "D:": {
    total: 893 * GB,
    files: 412_356,
    folders: [
      { name: "Games", size: 610 * GB, pct: 100 },
      { name: "Videos", size: 166 * GB, pct: 27 },
      { name: "Backups", size: 96 * GB, pct: 16 },
      { name: "Music", size: 21 * GB, pct: 3.5 },
    ],
    largest: { name: "Backup 2026-10.zip", size: 64 * GB },
  },
} as const;

/** Measures the drive: the bars grow and the totals count up. The drives can be switched. */
export function DiskPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const play = usePlay(ref);
  const t = useTween(play === "playing", play !== "final", 1600, 150);
  const full = play === "final" || play === "playing";
  const [drive, setDrive] = useState<keyof typeof DRIVES>("C:");
  const d = DRIVES[drive];

  return (
    <Panel ref={ref}>
      <div className="flex items-center gap-3 px-3 pt-2.5 pb-2">
        <span className="flex rounded-[8px] border border-app-border bg-app-bg p-0.5" role="group" aria-label="Drive">
          {(Object.keys(DRIVES) as (keyof typeof DRIVES)[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={drive === k}
              onClick={() => setDrive(k)}
              className={`cursor-pointer rounded-[6px] px-2 py-0.5 text-[12px] font-medium transition-colors pointer-coarse:relative pointer-coarse:before:absolute pointer-coarse:before:-inset-x-1 pointer-coarse:before:-inset-y-3 ${drive === k ? "bg-app-hover text-app-text" : "text-app-muted hover:text-app-text"}`}
            >
              {k}
            </button>
          ))}
        </span>
        <span className="text-app-muted tabular-nums">{`${formatBytes(d.total * t)} in ${formatCount(d.files * t)} files`}</span>
      </div>
      <div className="space-y-3 px-3 pt-1 pb-2.5">
        {d.folders.map((f, i) => (
          <div key={i}>
            <div className="flex justify-between">
              <span key={f.name} className="animate-[settle_0.35s_ease-out_backwards]">{f.name}</span>
              <span className="text-app-muted tabular-nums">{formatBytes(f.size * t)}</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-capsule bg-app-border">
              <div
                className="h-full rounded-capsule bg-accent transition-[width] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ width: full ? `${f.pct}%` : "0%", transitionDelay: play === "playing" && t < 1 ? `${200 + i * 120}ms` : "0ms" }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-app-border px-3 pt-2.5 pb-1.5 text-app-muted transition-opacity duration-700" style={{ opacity: t > 0.85 ? 1 : 0 }}>
        <FileWarning className="size-4 shrink-0" />
        <span className="truncate">Largest file: {d.largest.name}</span>
        <span className="ml-auto shrink-0 text-app-text">{formatBytes(d.largest.size)}</span>
      </div>
    </Panel>
  );
}

const GROUPS = [
  { name: "Project final.mp4", size: 1.2 * GB, copies: [{ where: "Videos", date: "Sep 22" }, { where: "Downloads", date: "Oct 20" }] },
  { name: "setup.exe", size: 300 * 1024 ** 2, copies: [{ where: "Downloads", date: "Aug 3" }, { where: "Desktop", date: "Oct 2" }] },
];

/** Compares files, presses Keep newest, and the extra copies are ticked. Then newest and oldest can be swapped. */
export function DuplicatesPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const play = usePlay(ref);
  const [phase, setPhase] = useState(2); // comparing, found, picked
  const [pressed, setPressed] = useState(false);
  const [keep, setKeep] = useState<"newest" | "oldest">("newest");
  useEffect(() => {
    if (play === "armed") setPhase(0);
  }, [play]);
  useSteps(play === "playing", [
    [900, () => setPhase(1)],
    [1500, () => setPressed(true)],
    [
      1750,
      () => {
        setPressed(false);
        setPhase(2);
      },
    ],
  ]);
  const freed = useTween(phase === 2, play !== "final", 1000, 250);
  const kept = keep === "newest" ? 1 : 0;
  let row = 0;

  return (
    <Panel ref={ref}>
      <PanelHead
        title={phase === 0 ? "Comparing files…" : "2 groups"}
        meta={phase === 2 ? <span className="tabular-nums">{`${formatBytes(1.5 * GB * freed)} to free`}</span> : undefined}
        action={
          <Button quiet pressed={pressed} onClick={phase === 2 ? () => setKeep((k) => (k === "newest" ? "oldest" : "newest")) : undefined}>
            {keep === "newest" ? "Keep newest" : "Keep oldest"}
          </Button>
        }
      />
      <div className="mx-3 mb-1 h-[3px] overflow-hidden rounded-capsule bg-app-border transition-opacity duration-500" style={{ opacity: phase === 0 ? 1 : 0 }}>
        {/* It only runs while it is on show: hidden, it would loop for nothing. */}
        <div className={`h-full w-1/3 rounded-capsule bg-accent ${phase === 0 && play === "playing" ? "animate-[scan_1s_ease-in-out_infinite]" : "-translate-x-full"}`} />
      </div>
      {GROUPS.map((g) =>
        g.copies.map((c, i) => {
          const keepThis = i === kept;
          return (
            <Row key={g.name + c.where} style={arrive(phase >= 1, row++, 110)}>
              <Tick on={phase === 2 && !keepThis} />
              <div className="min-w-0 leading-tight">
                <div className="truncate">{g.name}</div>
                <div className="text-[12px] text-app-muted">
                  {c.where} · {c.date}
                </div>
              </div>
              <span className={`ml-auto shrink-0 text-[12px] transition-colors duration-300 ${keepThis && phase === 2 ? "text-safe" : "text-app-muted"}`}>
                {keepThis && phase === 2 ? "kept" : formatBytes(g.size)}
              </span>
            </Row>
          );
        }),
      )}
    </Panel>
  );
}

"use client";

import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AppWindow, type WindowGroup } from "@/components/app-window";
import { openDemo } from "@/components/demo-player";
import { Sky } from "@/components/home/sky";
import { reducedMotion } from "@/components/motion";
import { hasFilm } from "@/lib/site";
import { CHAPTERS, READY, SCENE_SCREENS, SCROLL, advance, chapterAt, chapterOf, restAt } from "./film";
import s from "./scene.module.css";

/** One screen of the story, in pixels: the screen's smallest height (see scene.module.css). */
const screenOf = (section: HTMLElement, stage: HTMLElement) =>
  (section.getBoundingClientRect().height - stage.getBoundingClientRect().height) / (SCENE_SCREENS - 1) || window.innerHeight;

/** Where the opening starts on the page. */
const topOf = (section: HTMLElement) => section.getBoundingClientRect().top + window.scrollY;

/**
 * The opening of the site, as a film you scroll through: the promise over the sky, then
 * the app's window rises into the middle of the screen and cleans a PC chapter by
 * chapter while the stage stays pinned. Scrolling chooses the chapter and each one plays
 * at its own pace (film.ts); a camera follows the clicks; and night falls on the sky as
 * the scene ends, so the page carries on into the dark without a seam.
 *
 * The page scrolls natively and nothing is held or snapped. The window's rise follows
 * the scroll on a spring, so a flick glides instead of jumping. With reduced motion the
 * window still rises with the page, but every chapter is a still picture.
 */
export function Scene({ children, groups, selected, total }: { children: ReactNode; groups: WindowGroup[]; selected: number; total: number }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // The page is rendered showing the finished scan, so it reads right without the script.
  const [time, setTime] = useState<number>(READY);
  const [camera, setCamera] = useState(false);
  const touched = useRef(false);
  const chapter = chapterOf(time);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = stage?.querySelector<HTMLElement>("[data-frame]");
    const copy = stage?.querySelector<HTMLElement>("[data-copy]");
    if (!section || !stage || !frame || !copy) return;
    const still = reducedMotion();
    setCamera(!still);

    // Each value is written only to the pieces that read it, and only when it changed.
    const intros = stage.querySelectorAll<HTMLElement>("[data-intro]");
    const exits = stage.querySelectorAll<HTMLElement>("[data-exit]");
    const written = new Map<string, string>();
    const put = (key: string, value: string, targets: Iterable<HTMLElement>) => {
      if (written.get(key) === value) return;
      written.set(key, value);
      for (const target of targets) target.style.setProperty(key, value);
    };

    // Where scrolling says things should be, and where they are.
    const goal = { intro: 0, exit: 0, chapter: 0 };
    const now = { intro: -1, exit: 0 };
    let t = still ? READY : 0;
    let arrived = false;
    let visible = true;
    let settled = false;
    let raf = 0;
    let last = 0;
    let screen = screenOf(section, stage);
    let top = topOf(section);
    let sky: boolean | null = null;
    setTime(t);

    // How far the window travels: from just under the promise to its place in the middle.
    // Measured here, not while scrolling, so scrolling never makes the page lay itself out.
    const measure = () => {
      screen = screenOf(section, stage);
      top = topOf(section);
      const start = Math.max(copy.offsetTop + copy.offsetHeight + 40, Math.min(screen * 0.62, screen - 120));
      put("--drop", `${Math.max(0, start - frame.offsetTop).toFixed(1)}px`, [frame]);
    };

    const write = () => {
      put("--intro", now.intro.toFixed(4), intros);
      put("--exit", now.exit.toFixed(4), exits);
      const rest = now.intro > 0.98;
      if (rest !== settled) {
        settled = rest;
        stage.toggleAttribute("data-settled", rest);
      }
    };

    const tick = (stamp: number) => {
      const dt = last ? Math.min(0.05, (stamp - last) / 1000) : 1 / 60;
      last = stamp;
      if (still || now.intro < 0) {
        now.intro = goal.intro;
        now.exit = goal.exit;
      } else {
        // A critically damped follow.
        now.intro += (goal.intro - now.intro) * (1 - Math.exp(-dt * 9));
        now.exit += (goal.exit - now.exit) * (1 - Math.exp(-dt * 9));
      }
      // The first time the window arrives, a scan that finished while it waited at the
      // bottom of the screen runs again, in full view.
      if (!arrived && goal.intro >= 1) {
        arrived = true;
        if (!still && !touched.current && goal.chapter === 0 && t >= READY) t = 0;
      }
      const end = CHAPTERS[goal.chapter].to;
      const next = still ? end : advance(t, goal.chapter, dt);
      if (next !== t) {
        t = next;
        setTime(t);
      }
      const moving = Math.abs(goal.intro - now.intro) > 0.0005 || Math.abs(goal.exit - now.exit) > 0.0005 || t !== end;
      if (!moving) {
        now.intro = goal.intro;
        now.exit = goal.exit;
      }
      write();
      if (moving && visible) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        last = 0;
      }
    };

    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const read = () => {
      const screens = Math.max(0, window.scrollY - top) / screen;
      goal.intro = Math.min(1, screens / SCROLL.intro);
      const exitFrom = SCENE_SCREENS - 1 - SCROLL.exit;
      goal.exit = Math.min(1, Math.max(0, (screens - exitFrom) / SCROLL.exit));
      goal.chapter = chapterAt(screens);
      // The navigation sits on the sky without a bar of its own, and takes one on as
      // night falls and the page carries on.
      const onSky = goal.exit < 0.3;
      if (onSky !== sky) {
        sky = onSky;
        document.documentElement.toggleAttribute("data-sky", onSky);
      }
      wake();
    };

    // On a phone the address bar resizes the window by height alone; the stage is sized
    // in fixed viewport units (svh, lvh) that ignore it, so only a new width is worth a
    // remeasure.
    let wide = window.innerWidth;
    const resize = () => {
      if (window.innerWidth === wide) return;
      wide = window.innerWidth;
      measure();
      read();
    };

    // Everything on the stage rests while it is out of sight, the story included.
    const sight = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      stage.toggleAttribute("data-paused", !visible);
      if (visible) wake();
    });
    sight.observe(stage);

    // The promise can grow after the first paint (the note for other platforms arrives
    // with the script), so the window's starting place follows its height.
    const grow = new ResizeObserver(() => {
      measure();
      read();
    });
    grow.observe(copy);

    measure();
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      grow.disconnect();
      sight.disconnect();
      cancelAnimationFrame(raf);
      document.documentElement.removeAttribute("data-sky");
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", resize);
    };
  }, []);

  /** Scrolls the page to where a chapter begins; the story follows. */
  const go = useCallback((i: number) => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    touched.current = true;
    window.scrollTo({ top: topOf(section) + screenOf(section, stage) * restAt(i), behavior: reducedMotion() ? "auto" : "smooth" });
  }, []);
  const onClean = useCallback(() => go(2), [go]);
  const onRescan = useCallback(() => go(0), [go]);

  return (
    <section ref={sectionRef} className={s.scene} style={{ "--screens": SCENE_SCREENS } as CSSProperties} aria-labelledby="hero-title">
      <div ref={stageRef} className={s.stage}>
        <Sky className={s.sky} />

        <div className={s.copy} data-intro data-copy>
          {children}
        </div>

        <div className={s.frame} data-intro data-frame>
          <a href="#features" className={s.skip}>
            Skip the demo
          </a>
          <AppWindow groups={groups} selected={selected} total={total} time={time} camera={camera} onClean={onClean} onRescan={onRescan} />
        </div>

        <div className={s.under} data-intro>
          <div className={s.caption} aria-live="polite">
            {CHAPTERS.map((c, i) => (
              <p key={c.label} data-on={i === chapter || undefined} aria-hidden={i !== chapter}>
                <b>{c.title}</b>
                <span>{c.text}</span>
              </p>
            ))}
          </div>
          <nav className={s.steps} aria-label="Chapters of the demo">
            {CHAPTERS.map((c, i) => (
              <button
                key={c.label}
                type="button"
                data-on={i === chapter || undefined}
                data-past={i < chapter || undefined}
                aria-current={i === chapter ? "step" : undefined}
                aria-label={`${i + 1}. ${c.label}: ${c.title}`}
                onClick={() => go(i)}
              >
                {c.label}
              </button>
            ))}
            <button type="button" className={s.watch} onClick={openDemo}>
              <Play className="size-3.5" aria-hidden="true" />
              {hasFilm() ? "Watch the film" : "Watch it play"}
            </button>
          </nav>
        </div>

        <span className={s.dusk} aria-hidden="true" data-exit />
      </div>
    </section>
  );
}

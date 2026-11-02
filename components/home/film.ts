import { CLEAN_END, CLEAN_START, END, SCAN_END } from "@/components/app-window";

/*
 * The opening as a film you scroll through. Scrolling chooses the chapter; the chapter
 * then plays at its own pace and rests on its last picture, so nothing crawls when
 * someone scrolls slowly. When scrolling races ahead the story catches up quickly, and
 * goes back the same way, so even a hard flick shows every chapter on its way past.
 */

/** When the scan has settled on what it found. */
export const READY = SCAN_END + 0.5;

/** The story in chapters, in seconds of the window's story (see components/app-window.tsx). */
export const CHAPTERS = [
  {
    label: "Scan",
    title: "It finds the junk.",
    text: "SysCleanX scans the moment it opens: Windows, every browser profile and your apps.",
    from: 0,
    to: READY,
  },
  {
    label: "Choose",
    title: "You decide what goes.",
    text: "Every item shows its size, what it removes and how safe it is. Expert items are never ticked for you.",
    from: READY,
    to: CLEAN_START,
  },
  {
    label: "Clean",
    title: "It cleans, carefully.",
    text: "Folders are emptied, never deleted. Files in use are skipped, and a restore point comes first.",
    from: CLEAN_START,
    to: CLEAN_END,
  },
  {
    label: "Done",
    title: "Nothing important touched.",
    text: "Every deleted file is logged, and anything you remove yourself can be brought back.",
    from: CLEAN_END,
    to: END,
  },
] as const;

const LAST = CHAPTERS.length - 1;

/** Screens of scroll: the window rising, each chapter, and night falling as it ends. */
export const SCROLL = { intro: 0.8, chapter: 0.9, exit: 0.7 } as const;

/** The scene's full height, in screens; the last one is the pinned stage itself. */
export const SCENE_SCREENS = SCROLL.intro + CHAPTERS.length * SCROLL.chapter + SCROLL.exit + 1;

/** The chapter scrolling asks for, `screens` from the top of the scene. */
export function chapterAt(screens: number) {
  return Math.min(LAST, Math.max(0, Math.floor((screens - SCROLL.intro) / SCROLL.chapter)));
}

/** Where a chapter begins, in screens from the top of the scene. */
export function restAt(chapter: number) {
  return SCROLL.intro + chapter * SCROLL.chapter + 0.05;
}

/** Story seconds per second while a chapter plays, and while catching up or going back. */
const PLAY = 1.25;
const FAST = 4;

/** The story's next moment on its way to the end of `chapter`, `dt` seconds on. */
export function advance(t: number, chapter: number, dt: number) {
  const { from, to } = CHAPTERS[chapter];
  if (t > to) return Math.max(to, t - FAST * dt);
  return Math.min(to, t + (t < from ? FAST : PLAY) * dt);
}

/** The chapter a moment of the story belongs to; a chapter's last picture is still its own. */
export function chapterOf(t: number) {
  const i = CHAPTERS.findIndex((c) => t <= c.to + 1e-6);
  return i < 0 ? LAST : i;
}

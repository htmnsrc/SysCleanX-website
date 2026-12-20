"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";

const API = site.repo.replace("https://github.com/", "https://api.github.com/repos/");
const KEY = "syscleanx:stars";
// GitHub answers 60 unsigned questions an hour per visitor, so the answer is kept a while.
const FRESH = 10 * 60 * 1000;

let asking: Promise<number | null> | null = null;

/** The repository's star count, asked of GitHub once per visit; null if it can't be had. */
function ask(): Promise<number | null> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (saved && Date.now() - saved.at < FRESH) return Promise.resolve(saved.stars);
  } catch {}
  asking ??= fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : null))
    .then((repo) => {
      const stars = typeof repo?.stargazers_count === "number" ? repo.stargazers_count : null;
      if (stars !== null) {
        try {
          sessionStorage.setItem(KEY, JSON.stringify({ stars, at: Date.now() }));
        } catch {}
      }
      return stars;
    })
    .catch(() => null);
  return asking;
}

/**
 * The live star count. The page is built with the count from the last sync, so it reads
 * right before (and without) the script; the browser then asks GitHub for today's.
 */
export function useStars(built: number) {
  const [stars, setStars] = useState(built);
  useEffect(() => {
    let live = true;
    const run = () => {
      ask().then((n) => {
        if (live && n !== null) setStars(n);
      });
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 1500 });
      return () => {
        live = false;
        w.cancelIdleCallback?.(id);
      };
    }
    const id = window.setTimeout(run, 1200);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, []);
  return stars;
}

/** "4 stars", kept up to date. */
export function Stars({ built }: { built: number }) {
  const stars = useStars(built);
  return (
    <>
      {stars} {stars === 1 ? "star" : "stars"}
    </>
  );
}

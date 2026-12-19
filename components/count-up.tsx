"use client";

import { useRef } from "react";
import { usePlay, useTween } from "@/components/motion";

/** A number that counts up the first time it is well into view (final value without JavaScript). */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const play = usePlay(ref, "0px 0px -15% 0px");
  const t = useTween(play === "playing", play !== "final", 1600);
  const current = decimals > 0 ? (value * t).toFixed(decimals) : String(Math.round(value * t));
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {current}
      {suffix}
    </span>
  );
}

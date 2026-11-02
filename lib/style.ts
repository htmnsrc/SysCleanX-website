import type { CSSProperties } from "react";

/** Staggers a `data-reveal` element. */
export const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

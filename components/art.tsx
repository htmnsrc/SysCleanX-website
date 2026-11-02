import type { CSSProperties } from "react";
import { art } from "@/lib/data";

/** One of the site's wallpapers in public/art (drawn by scripts/art.mjs): AVIF with a WebP fallback. */
export function Art({
  name,
  alt = "",
  sizes = "100vw",
  className = "",
  style,
  priority = false,
}: {
  name: keyof typeof art;
  alt?: string;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
}) {
  const p = art[name];
  const set = (ext: string) => p.widths.map((w) => `/art/${name}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={`/art/${name}-${p.widths[p.widths.length - 1]}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
        width={p.width}
        height={p.height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
        style={style}
      />
    </picture>
  );
}

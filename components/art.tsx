import type { CSSProperties } from "react";
import { preload } from "react-dom";
import art from "@/data/art.json";

export type ArtName = keyof typeof art;

/** One of the site's wallpapers in public/art (drawn by scripts/art.mjs): AVIF with a WebP fallback. */
export function Art({
  name,
  alt = "",
  sizes = "100vw",
  className = "",
  style,
  priority = false,
}: {
  name: ArtName;
  alt?: string;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
}) {
  const p = art[name];
  const set = (ext: string) => p.widths.map((w) => `/art/${name}-${w}.${ext} ${w}w`).join(", ");
  const avifSet = set("avif");
  if (priority) {
    preload(`/art/${name}-${p.widths[p.widths.length - 1]}.avif`, {
      as: "image",
      type: "image/avif",
      imageSrcSet: avifSet,
      imageSizes: sizes,
      fetchPriority: "high",
    });
  }
  return (
    <picture>
      <source type="image/avif" srcSet={avifSet} sizes={sizes} />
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

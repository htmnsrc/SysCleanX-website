import type { CSSProperties } from "react";
import { DemoPoster } from "@/components/demo-player";
import { demoWindow } from "@/lib/data";
import { hasFilm, site } from "@/lib/site";
import { delay } from "@/lib/style";

/** The launch film, with sound. Left out until there is one. */
export function InMotion() {
  if (!hasFilm()) return null;
  return (
    <section
      id="film"
      className="cv-section container-page mt-32 md:mt-44"
      style={{ "--cv-m": "415px", "--cv-d": "980px" } as CSSProperties}
    >
      <div className="max-w-2xl">
        <h2 data-reveal className="text-headline font-semibold">
          See it in motion.
        </h2>
        <p data-reveal style={delay(80)} className="mt-4 text-lede text-muted">
          {site.film.title} — clean, services, debloat, and safety in under two minutes.
        </p>
      </div>
      <div data-reveal="fade" style={delay(120)} className="mt-12">
        <DemoPoster {...demoWindow} />
      </div>
    </section>
  );
}

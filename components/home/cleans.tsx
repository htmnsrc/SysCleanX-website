import type { CSSProperties } from "react";
import { TargetsExplorer } from "@/components/targets-explorer";
import { catalog, groupBlurbs } from "@/lib/data";
import { site } from "@/lib/site";
import { delay } from "@/lib/style";

export function Cleans() {
  return (
    <section id="cleans" className="cv-section container-page mt-32 md:mt-44" style={{ "--cv-m": "1730px", "--cv-d": "1316px" } as CSSProperties}>
      <div className="max-w-2xl">
        <h2 data-reveal className="text-headline font-semibold">
          {catalog.count} cleaning targets. <span className="text-quiet">Every one explained.</span>
        </h2>
        <p data-reveal style={delay(120)} className="mt-5 text-lede text-muted">
          From Windows Update leftovers to the caches of every browser profile. Expert items are never selected for you, and
          this list comes straight from the app’s own source.
        </p>
      </div>
      <div data-reveal style={delay(160)} className="mt-12">
        <TargetsExplorer targets={catalog.targets} groups={catalog.groups} browsers={catalog.browsers} blurbs={groupBlurbs} />
      </div>
      <p data-reveal className="mt-6 text-sm text-muted">
        Missing something?{" "}
        <a href={`${site.repo}#custom-cleaning-targets`} className="text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
          Add your own targets
        </a>{" "}
        in a small text file. They go through the same safety guard.
      </p>
    </section>
  );
}

import { DebloatPanel, DiskPanel, DuplicatesPanel, RepairPanel, StartupPanel, UninstallPanel } from "@/components/home/panels";
import { Art } from "@/components/art";
import type { art } from "@/lib/data";
import { delay } from "@/lib/style";

type ArtName = keyof typeof art;

/** A wallpaper with a piece of the app floating on it. */
function Scenery({ art, children, className = "" }: { art: ArtName; children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative isolate grid place-items-center overflow-hidden rounded-[16px] p-5 sm:p-8 ${className}`}>
      <Art
        name={art}
        sizes="(min-width: 1024px) 640px, 100vw"
        className="absolute inset-0 -z-10 size-full scale-[1.02] object-cover transition-transform duration-[1800ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.09]"
      />
      <div className="flex w-full justify-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5">{children}</div>
    </div>
  );
}

function FeatureCard({
  art,
  panel,
  lead,
  children,
  wait = 0,
}: {
  art: ArtName;
  panel: React.ReactNode;
  lead: string;
  children: React.ReactNode;
  wait?: number;
}) {
  return (
    <article data-reveal="fade" style={delay(wait)} className="group card flex flex-col p-2">
      <Scenery art={art} className="min-h-[340px] flex-1 sm:min-h-[380px]">
        {panel}
      </Scenery>
      <p className="px-4 pt-4 pb-3 text-[15px] leading-relaxed text-muted">
        <span className="font-medium text-text">{lead}</span> {children}
      </p>
    </article>
  );
}

function SectionHead({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-2xl">
      <h2 data-reveal className="text-headline font-semibold">
        {title}
      </h2>
      <p data-reveal style={delay(80)} className="mt-4 text-lede text-muted">
        {children}
      </p>
    </div>
  );
}

export function Essentials() {
  return (
    <section id="features" className="container-page mt-24 md:mt-32">
      <SectionHead title="Everything a clean PC needs.">
        Junk is only the start. Uninstall properly, take back startup and clear out what came preinstalled.
      </SectionHead>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <FeatureCard art="sky-1" panel={<UninstallPanel />} lead="Uninstall completely.">
          Runs the program’s own uninstaller, then finds what it left behind. Folders go to the Recycle Bin, registry keys are
          backed up first.
        </FeatureCard>
        <FeatureCard art="sky-2" panel={<StartupPanel />} lead="Faster sign-in." wait={80}>
          Turn off what starts with Windows. It works exactly like Task Manager, so every switch can be flipped back.
        </FeatureCard>

        <article data-reveal="fade" className="group card grid items-center gap-2 p-2 md:col-span-2 lg:grid-cols-[1fr_1.3fr]">
          <div className="p-6 md:p-10">
            <h3 className="text-2xl font-semibold tracking-tight md:text-[28px]">Preinstalled bloat, gone.</h3>
            <p className="mt-3 max-w-md leading-relaxed text-muted">
              Candy Crush, Clipchamp, Bing News and the rest, removed for you and for every new account. Core parts of Windows
              are locked, so nothing important goes by mistake.
            </p>
            <p className="mt-6 text-sm text-faint">Anything removed can be reinstalled from the Microsoft Store.</p>
          </div>
          <Scenery art="sky-3" className="min-h-[400px]">
            <DebloatPanel />
          </Scenery>
        </article>
      </div>
    </section>
  );
}

export function Tools() {
  return (
    <section className="container-page mt-32 md:mt-44">
      <SectionHead title="The tools around the clean.">
        For the things cleaning can’t fix: broken leftovers, a full drive and files you have twice.
      </SectionHead>

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FeatureCard art="sky-4" panel={<RepairPanel />} lead="Repair leftovers.">
          Broken shortcuts and dead entries, fixed in one go. Every fix can be undone.
        </FeatureCard>
        <FeatureCard art="sky-5" panel={<DiskPanel />} lead="See where space went." wait={80}>
          Drill into any folder, then show it in Explorer or move it to the Recycle Bin.
        </FeatureCard>
        <FeatureCard art="sky-6" panel={<DuplicatesPanel />} lead="Duplicates, by content." wait={160}>
          Files are compared by what’s inside, never by name, and one copy is always kept.
        </FeatureCard>
      </div>
    </section>
  );
}

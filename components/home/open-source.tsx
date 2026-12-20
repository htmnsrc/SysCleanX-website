import type { CSSProperties } from "react";
import { ArrowUpRight, Bug, Download, Star } from "lucide-react";
import { Art } from "@/components/art";
import { DiscordMark, GitHubMark } from "@/components/icons";
import { PauseOffscreen } from "@/components/pause-offscreen";
import { Stars } from "@/components/stars";
import { contributors, repo } from "@/lib/data";
import { site } from "@/lib/site";
import { delay } from "@/lib/style";

const links = [
  { icon: GitHubMark, name: "GitHub", text: "Every line of the source", href: site.repo },
  { icon: DiscordMark, name: "Discord", text: "Talk with the community", href: site.discord },
  { icon: Download, name: "Releases", text: "Every version, with checksums", href: site.releases },
  { icon: Bug, name: "Issues", text: "Report a bug or ask for a feature", href: site.issues },
];

export function OpenSource() {
  return (
    <section className="cv-section relative isolate mt-32 overflow-hidden md:mt-44" style={{ "--cv-m": "830px", "--cv-d": "660px" } as CSSProperties}>
      <PauseOffscreen className="absolute inset-0 -z-10">
        <Art name="night" sizes="100vw" className="absolute inset-0 size-full object-cover motion-safe:animate-[drift_48s_ease-in-out_infinite]" />
      </PauseOffscreen>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-ground),rgb(10_11_14/0.15)_28%,rgb(10_11_14/0.25)_72%,var(--color-ground))]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(10_11_14/0.55),transparent_60%)]" />

      <div className="container-page grid items-center gap-14 py-36 md:py-48 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <h2 data-reveal className="text-headline font-semibold">
            Built in
            <br />
            the open.
          </h2>
          <p data-reveal style={delay(80)} className="mt-5 max-w-md text-lede text-white/80">
            SysCleanX is free and open source under the MIT license. Read the code, build it yourself, or come and say hello.
          </p>
          <div data-reveal style={delay(140)} className="mt-7 flex items-center gap-3">
            <span className="flex -space-x-2">
              {contributors.map((c) =>
                c.avatar ? (
                  <a key={c.login} href={c.url} title={c.login} className="transition-transform hover:z-10 hover:-translate-y-0.5">
                    <img src={c.avatar} alt={c.login} width={32} height={32} loading="lazy" decoding="async" className="size-8 rounded-full ring-2 ring-night" />
                  </a>
                ) : null,
              )}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-white/70">
              <Star className="size-3.5" />
              <Stars built={repo.stars} /> · {contributors.length} {contributors.length === 1 ? "contributor" : "contributors"} ·{" "}
              {repo.license ?? "MIT"}
            </span>
          </div>
        </div>

        <ul className="divide-y divide-white/12 border-y border-white/12">
          {links.map((l, i) => (
            <li key={l.name} data-reveal style={delay(120 + i * 80)}>
              <a href={l.href} className="group grid grid-cols-[auto_8rem_1fr_auto] items-center gap-4 py-5 transition-colors max-sm:grid-cols-[auto_1fr_auto]">
                <l.icon className="size-[18px] text-white/85" />
                <span className="font-medium">{l.name}</span>
                <span className="text-sm text-white/65 max-sm:hidden">{l.text}</span>
                <ArrowUpRight className="size-4 text-white/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

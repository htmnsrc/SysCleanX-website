import { ArrowUpRight, EyeOff, FileCode2, Gauge, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { DiscordMark, GitHubMark } from "@/components/icons";
import { contributors, installer, releases } from "@/lib/data";
import { formatBytes, formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { highlight } from "@/lib/notes";
import { site } from "@/lib/site";
import { delay } from "@/lib/style";

export const metadata = pageMeta({
  title: "About",
  description: "Who makes SysCleanX, what it stands for, and how it got here.",
  path: "/about",
});

const beliefs = [
  { icon: ShieldCheck, title: "Safety before space", text: "A cleaner that breaks Windows has failed, however much it freed. Every rule and hard-locked service starts from that." },
  { icon: EyeOff, title: "Your PC is yours", text: "Offline by default — no telemetry, no account and no background service; only checks GitHub when you ask." },
  { icon: FileCode2, title: "Nothing hidden", text: "The code, the cleaning list and the safety rules are all public and readable, under the MIT license." },
  { icon: Gauge, title: "Small and fast", text: `A lightweight native Rust app (${formatBytes(installer.size)} installer) that opens the moment you click it.` },
];

export default function AboutPage() {
  return (
    <div className="container-page mb-28 pt-[calc(var(--nav-height)+56px)] md:pt-[calc(var(--nav-height)+80px)]">
      <div className="max-w-3xl">
        <h1 data-reveal className="text-display font-semibold">
          About SysCleanX
        </h1>
        <p data-reveal style={delay(80)} className="mt-6 text-lede text-muted">
          A PC cleaner that cleans thoroughly and never breaks Windows. Built in the open, and free for everyone.
        </p>
      </div>

      <section className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">
          Who makes it
        </h2>
        <div data-reveal className="space-y-4 text-lede text-muted">
          <p>
            SysCleanX is made by {site.author} (<a href="https://github.com/htmnsrc" className="text-text underline decoration-white/30 underline-offset-[3px]">htmnsrc</a> on GitHub), with help from
            its contributors.
          </p>
          <p>
            It began as a small Python script. Version 2.0 is a complete rewrite in Rust: thorough enough to clean every browser
            profile and the leftovers of removed programs, and careful enough to be trusted with a whole PC.
          </p>
        </div>
      </section>

      <section className="mt-24">
        <h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">
          What it stands for
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {beliefs.map((b, i) => (
            <div key={b.title} data-reveal style={delay(i * 70)} className="card p-6">
              <b.icon className="size-5 text-white/85" />
              <h3 className="mt-5 font-semibold tracking-tight">{b.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">
          So far
        </h2>
        <ol className="relative space-y-8 border-l border-line pl-7">
          {releases.map((r, i) => (
            <li key={r.tag} data-reveal style={delay(i * 70)} className="relative">
              <span className="absolute top-1.5 -left-[33px] size-2.5 rounded-full bg-white ring-4 ring-ground" />
              <p className="text-sm text-faint">{formatDate(r.date)}</p>
              <Link href={`/changelog#v${r.version}`} prefetch={false} className="mt-1 block text-lg font-semibold tracking-tight hover:underline">
                SysCleanX {r.version}
              </Link>
              {highlight(r.notes) && <p className="mt-1 text-muted">{highlight(r.notes)}.</p>}
            </li>
          ))}
          <li data-reveal className="relative">
            <span className="absolute top-1.5 -left-[33px] size-2.5 rounded-full bg-white/40 ring-4 ring-ground" />
            <p className="text-sm text-faint">Before 2.0</p>
            <p className="mt-1 text-lg font-semibold tracking-tight">SysCleanX 1.x</p>
            <p className="mt-1 text-muted">The original Python version, still in the repository’s history.</p>
          </li>
        </ol>
      </section>

      <section className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">
          The people
        </h2>
        <div data-reveal>
          <ul className="flex flex-wrap gap-3">
            {contributors.map((c) => (
              <li key={c.login}>
                <a href={c.url} className="flex items-center gap-3 rounded-capsule border border-line bg-white/[0.03] py-1.5 pr-4 pl-1.5 transition-colors hover:border-line-strong">
                  {c.avatar ? (
                    <img src={c.avatar} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 rounded-full" />
                  ) : (
                    <span className="size-8 rounded-full bg-raised" />
                  )}
                  <span className="text-sm font-medium">{c.login}</span>
                  <span className="text-xs text-faint">{c.contributions} {c.contributions === 1 ? "commit" : "commits"}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-muted">
            Want to help? Read the code, fix a bug or suggest what SysCleanX should clean next.{" "}
            <a href={site.repo} className="text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white">
              Start on GitHub
            </a>
            .
          </p>
        </div>
      </section>

      <section className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <h2 data-reveal className="text-2xl font-semibold tracking-tight md:text-3xl">
          Follow along
        </h2>
        <ul data-reveal className="divide-y divide-line border-y border-line">
          {[
            { icon: GitHubMark, name: "GitHub", text: "The code, releases and issues", href: site.repo },
            { icon: DiscordMark, name: "Discord", text: "Talk with the community", href: site.discord },
            { icon: ArrowUpRight, name: "Changelog feed", text: "Every release, in your RSS reader", href: "/changelog.xml" },
          ].map((l) => (
            <li key={l.name}>
              <a href={l.href} className="group flex items-center gap-4 py-4">
                <l.icon className="size-[18px] text-white/85" />
                <span className="font-medium">{l.name}</span>
                <span className="text-sm text-muted max-sm:hidden">{l.text}</span>
                <ArrowUpRight className="ml-auto size-4 text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-text" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

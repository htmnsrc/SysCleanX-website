import type { CSSProperties } from "react";
import { ArrowRight, Check, Download, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { DownloadStatus } from "@/components/download-status";
import { Art } from "@/components/art";
import { installer, latest, portable, type Asset } from "@/lib/data";
import { formatBytes, formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";
import { delay } from "@/lib/style";

export const metadata: Metadata = pageMeta({
  title: "Download",
  description: `Download SysCleanX ${latest.version} for Windows 10 and 11: the installer or the portable app, with SHA-256 checksums.`,
  path: "/download",
});

const files: { asset: Asset; title: string; badge?: string; button: string; points: string[] }[] = [
  {
    asset: installer,
    title: "Installer",
    badge: "Recommended",
    button: "Download installer",
    points: [
      "Installs to Program Files with a Start menu shortcut",
      "Shows up in Settings → Apps, with an uninstaller",
      "Updates an older version in place and keeps your settings",
    ],
  },
  {
    asset: portable,
    title: "Portable",
    button: "Download portable",
    points: ["A single file, nothing to install", "Run it from anywhere, even a USB stick", "Settings are kept in your user profile"],
  },
];

const steps = [
  {
    icon: ShieldAlert,
    title: "“Windows protected your PC”",
    text: "SysCleanX isn’t code-signed, so SmartScreen warns about new downloads. Click More info, then Run anyway. Or right-click the file, open Properties and tick Unblock.",
  },
  {
    icon: ShieldCheck,
    title: "Allow administrator access",
    text: "SysCleanX cleans system locations, so Windows asks for permission each time it starts.",
  },
  {
    icon: Sparkles,
    title: "It scans right away",
    text: "Nothing is deleted until you press Clean now and confirm, and Expert items are never selected for you.",
  },
];

function Command({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-row border border-line bg-ink/70 py-1.5 pr-1.5 pl-4">
      <code className="min-w-0 flex-1 overflow-x-auto py-1.5 font-mono text-[13px] whitespace-nowrap text-muted">{text}</code>
      <CopyButton text={text} label="Copy command" />
    </div>
  );
}

export default function DownloadPage() {
  return (
    <>
      <div className="relative isolate">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[clamp(720px,95svh,900px)] overflow-hidden">
          <Art name="hero" priority sizes="100vw" className="absolute inset-0 size-full object-cover object-[50%_58%]" />
          <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(180deg,transparent,var(--color-ground))]" />
        </div>

        <section className="container-page pt-[calc(var(--nav-height)+64px)] text-white md:pt-[calc(var(--nav-height)+96px)]">
          <h1 data-reveal className="text-display font-semibold [text-shadow:0_2px_40px_rgb(0_35_90/0.3)]">
            Download SysCleanX
          </h1>
          <p data-reveal style={delay(80)} className="mt-5 text-lede text-white/90 [text-shadow:0_1px_20px_rgb(0_35_90/0.35)]">
            Version {latest.version}, released {formatDate(latest.date)}. For 64-bit Windows 10 and 11.{" "}
            <Link href="/changelog" prefetch={false} className="whitespace-nowrap underline decoration-white/40 underline-offset-[3px] hover:decoration-white">
              What’s new
            </Link>
          </p>

          <DownloadStatus installer={installer} portable={portable} />

          <div id="files" className="mt-12 grid scroll-mt-24 gap-4 md:mt-16 md:grid-cols-2">
            {files.map((f, i) => (
              <div key={f.title} data-reveal style={delay(120 + i * 90)} className="glass flex flex-col rounded-card p-7 md:p-9">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-semibold tracking-tight">{f.title}</h2>
                  {f.badge && <span className="rounded-capsule bg-white/15 px-2.5 py-0.5 text-xs font-medium">{f.badge}</span>}
                </div>
                <p className="mt-1 font-mono text-sm text-white/60">
                  {f.asset.name} · {formatBytes(f.asset.size)}
                </p>
                <ul className="mt-6 space-y-2.5 text-white/85">
                  {f.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5">
                      <Check className="mt-1 size-4 shrink-0 text-white/70" />
                      {p}
                    </li>
                  ))}
                </ul>
                <a href={f.asset.url} className={`btn mt-8 ${i === 0 ? "btn-primary" : "btn-glass"}`}>
                  <Download className="size-4" />
                  {f.button}
                </a>
                {f.asset.sha256 && (
                  <div className="mt-5">
                    <p className="text-xs text-white/55">SHA-256</p>
                    <div className="mt-1 flex items-center gap-1">
                      <code className="min-w-0 flex-1 font-mono text-xs break-all text-white/70">{f.asset.sha256}</code>
                      <CopyButton text={f.asset.sha256} label="Copy checksum" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="cv-section container-page mt-24" style={{ "--cv-m": "580px", "--cv-d": "300px" } as CSSProperties}>
        <h2 data-reveal className="text-2xl font-semibold tracking-tight">
          Before you run it
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} data-reveal style={delay(i * 80)} className="card p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-7 place-items-center rounded-full bg-white/8 font-mono text-xs text-muted">{i + 1}</span>
                <s.icon className="size-5 text-white/80" />
              </div>
              <h3 className="mt-4 font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cv-section container-page mt-20 grid gap-4 lg:grid-cols-2" style={{ "--cv-m": "420px", "--cv-d": "240px" } as CSSProperties}>
        <div data-reveal className="card min-w-0 p-7 md:p-8">
          <h2 className="text-xl font-semibold tracking-tight">Check your download</h2>
          <p className="mt-2 text-sm text-muted">Run this in Command Prompt where the file is. The result should match the SHA-256 above.</p>
          <div className="mt-5">
            <Command text={`certutil -hashfile ${installer.name} SHA256`} />
          </div>
        </div>
        <div data-reveal style={delay(80)} className="card min-w-0 p-7 md:p-8">
          <h2 className="text-xl font-semibold tracking-tight">Silent install</h2>
          <p className="mt-2 text-sm text-muted">For scripted setups: install, and uninstall, without any windows.</p>
          <div className="mt-5 space-y-2">
            <Command text={`${installer.name} /S`} />
            <Command text={`"C:\\Program Files\\SysCleanX\\Uninstall.exe" /S`} />
          </div>
        </div>
      </section>

      <section className="cv-section container-page mt-20 mb-28" style={{ "--cv-m": "360px", "--cv-d": "220px" } as CSSProperties}>
        <div data-reveal className="grid gap-8 border-t border-line pt-10 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Requirements</h2>
            <ul className="mt-4 space-y-2 text-muted">
              <li>64-bit Windows 10 or Windows 11</li>
              <li>Administrator rights</li>
              <li>A graphics driver with OpenGL 2.0 or newer (any normal PC)</li>
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">More</h2>
            <ul className="mt-4 space-y-2">
              {[
                { href: site.releases, label: "All releases on GitHub" },
                { href: "/changelog", label: "Changelog" },
                { href: `${site.repo}#building-from-source`, label: "Build it from source" },
              ].map((l) => (
                <li key={l.label}>
                  <Link href={l.href} prefetch={false} className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-text">
                    {l.label} <ArrowRight className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

import { Bug, LifeBuoy, MessagesSquare, ShieldAlert, ShieldQuestion, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";
import { delay } from "@/lib/style";

export const metadata = pageMeta({
  title: "Support",
  description: "Get help with SysCleanX: undoing a clean, SmartScreen warnings, bugs, security and uninstalling.",
  path: "/support",
});

const a = "text-text underline decoration-white/30 underline-offset-[3px] hover:decoration-white";

const topics = [
  {
    icon: Undo2,
    title: "Something changed after cleaning",
    body: (
      <>
        Caches and temp files are rebuilt by the apps that use them. Anything you removed yourself (leftovers, duplicates, large
        files, broken shortcuts) is in the Recycle Bin. Every registry change has a backup in{" "}
        <code>%APPDATA%\SysCleanX\backups</code>: double-click a .reg file to put it back. If you made a restore point, System
        Restore can roll back system changes too.
      </>
    ),
  },
  {
    icon: ShieldQuestion,
    title: "SmartScreen or antivirus warnings",
    body: (
      <>
        SysCleanX isn’t code-signed, so SmartScreen warns about new downloads. Choose More info, then Run anyway, or right-click
        the file, open Properties and tick Unblock. You can compare your download with the SHA-256 checksum on the{" "}
        <Link href="/download" className={a}>
          download page
        </Link>
        .
      </>
    ),
  },
  {
    icon: Bug,
    title: "Bugs and feature requests",
    body: (
      <>
        Open an issue on{" "}
        <a href={site.issues} className={a}>
          GitHub
        </a>
        . Say which version of Windows and SysCleanX you use (Settings shows it), what you did and what happened. The log of
        each clean in <code>%APPDATA%\SysCleanX\logs</code> helps a lot.
      </>
    ),
  },
  {
    icon: ShieldAlert,
    title: "Security",
    body: (
      <>
        Found a way SysCleanX could delete something it shouldn’t, or another security problem? Please don’t post it publicly.
        Use Report a vulnerability in the repository’s Security tab on GitHub, or ask on Discord for a private way to reach the
        maintainer.
      </>
    ),
  },
  {
    icon: Trash2,
    title: "Uninstalling SysCleanX",
    body: (
      <>
        Use Settings, Apps, SysCleanX, Uninstall. The uninstaller asks whether to keep your settings, logs and backups. For the
        portable app, delete the program and the <code>%APPDATA%\SysCleanX</code> folder.
      </>
    ),
  },
  {
    icon: MessagesSquare,
    title: "Community",
    body: (
      <>
        Questions, ideas and help from other people who use SysCleanX are on{" "}
        <a href={site.discord} className={a}>
          Discord
        </a>
        .
      </>
    ),
  },
];

export default function SupportPage() {
  return (
    <div className="container-page mb-28 pt-[calc(var(--nav-height)+56px)] md:pt-[calc(var(--nav-height)+80px)]">
      <div className="max-w-3xl">
        <h1 data-reveal className="text-display font-semibold">
          Support
        </h1>
        <p data-reveal style={delay(80)} className="mt-6 text-lede text-muted">
          Most answers are in the{" "}
          <Link href="/docs" className={a}>
            documentation
          </Link>{" "}
          and the{" "}
          <Link href="/docs/faq" className={a}>
            FAQ
          </Link>
          . For everything else, here is where to go.
        </p>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {topics.map((t, i) => (
          <section key={t.title} data-reveal="fade" style={delay((i % 2) * 80)} className="card p-7">
            <t.icon className="size-5 text-white/85" />
            <h2 className="mt-5 text-lg font-semibold tracking-tight">{t.title}</h2>
            <p className="prose-site mt-2 text-[15px]">{t.body}</p>
          </section>
        ))}
      </div>

      <p data-reveal className="mt-10 flex items-center gap-2 text-sm text-muted">
        <LifeBuoy className="size-4" />
        Still stuck? Ask on{" "}
        <a href={site.discord} className={a}>
          Discord
        </a>{" "}
        or{" "}
        <a href={site.issues} className={a}>
          open an issue
        </a>
        .
      </p>
    </div>
  );
}

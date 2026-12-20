import type { CSSProperties } from "react";
import { FolderCheck, Link2Off, ScrollText, ShieldCheck, Undo2 } from "lucide-react";
import { Wheel } from "@/components/home/wheel";
import { delay } from "@/lib/style";

const rules = [
  { icon: ShieldCheck, title: "Hard-coded guards & service locks", text: "System and personal folders can’t be deleted, and 38 boot, Defender, and Windows Update services are locked even in Expert mode." },
  { icon: Link2Off, title: "Links are never followed", text: "A link inside a temp folder can’t lead anywhere else." },
  { icon: FolderCheck, title: "Folders & OneDrive files are kept", text: "Cache folders are emptied, never removed, and OneDrive uninstall never touches your synced files." },
  { icon: Undo2, title: "Undo is built in", text: "Restore points, Recycle Bin, registry exports, and mandatory pre-apply snapshots for services and tweaks." },
  { icon: ScrollText, title: "Everything is logged & previewable", text: "Every deleted file is logged, and debloat tweaks let you preview every exact command before running." },
];

// Locations the guard (guard.rs) never lets anything be deleted from, and why.
const PROTECTED = [
  { name: "Windows", detail: "The system itself. Only Windows' own temp, log and update caches are ever emptied." },
  { name: "System32", detail: "Windows' core programs and drivers. Never touched, whatever a cleaning list says." },
  { name: "Program Files", detail: "Where installed programs live. Uninstalling is the safe way to remove them." },
  { name: "Documents", detail: "Your own files. Off-limits to every cleaning target, built-in or your own." },
  { name: "Desktop", detail: "Your own files. Off-limits to every cleaning target, built-in or your own." },
  { name: "Pictures", detail: "Your photos stay yours. Duplicates you choose go to the Recycle Bin." },
  { name: "WinSxS", detail: "Windows' component store. It is only ever cleaned through DISM, Microsoft's own tool." },
  { name: "Downloads", detail: "Your downloads are never treated as junk, however old they are." },
  { name: "OneDrive", detail: "Your synced files. Never touched, so nothing disappears from your other devices." },
  { name: "Fonts", detail: "Windows' fonts. Removing one can break how apps draw their text." },
  { name: "Music", detail: "Your own files. Off-limits to every cleaning target, built-in or your own." },
  { name: "Videos", detail: "Your own files. Off-limits to every cleaning target, built-in or your own." },
];

export function Safety() {
  return (
    <section id="safety" className="cv-section container-page mt-32 md:mt-44" style={{ "--cv-m": "1360px", "--cv-d": "750px" } as CSSProperties}>
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 data-reveal className="text-headline font-semibold">
            Built to never
            <br />
            break Windows.
          </h2>
          <p data-reveal style={delay(80)} className="mt-5 max-w-md text-lede text-muted">
            Cleaning tools can do real damage. SysCleanX is built so that even a mistake in its own cleaning list can’t harm
            your system.
          </p>
          <ul className="mt-10 max-w-md divide-y divide-line border-y border-line">
            {rules.map((r, i) => (
              <li key={r.title} data-reveal style={delay(140 + i * 70)} className="flex gap-4 py-4">
                <r.icon className="mt-0.5 size-[18px] shrink-0 text-white/75" />
                <div>
                  <div className="text-[15px] font-medium">{r.title}</div>
                  <div className="mt-0.5 text-sm text-muted">{r.text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal style={delay(120)}>
          <Wheel items={PROTECTED} />
          <p className="mx-auto mt-3 max-w-sm text-center text-xs text-faint">
            Off-limits, always: hard-coded, so no setting and no custom target can reach them.
          </p>
        </div>
      </div>
    </section>
  );
}

import type { CSSProperties } from "react";
import { Plus } from "lucide-react";
import { delay } from "@/lib/style";

export const QUESTIONS = [
  {
    q: "Is SysCleanX safe?",
    a: "Yes. It only cleans locations known to be safe, keeps recent files, never follows links and has a hard-coded list of folders it can never touch, like Windows itself, Program Files and your documents. Everything it deletes is logged, and files you remove yourself go to the Recycle Bin.",
  },
  {
    q: "Is it really free?",
    a: "Yes. SysCleanX is free and open source under the MIT license. There are no ads, no upgrades to buy and no account to create.",
  },
  {
    q: "Why does it ask for administrator rights?",
    a: "Windows’ own temp folder, update caches, logs and startup entries for all users can only be changed by an administrator, so SysCleanX always starts as administrator and Windows asks for permission first.",
  },
  {
    q: "Windows says “Windows protected your PC”. Is it a virus?",
    a: "No. SysCleanX isn’t code-signed, so Microsoft SmartScreen warns about it until enough people have downloaded it. Click More info, then Run anyway. You can compare your download with the SHA-256 checksum on the download page, or build it yourself from the source code.",
  },
  {
    q: "Does it clean the registry?",
    a: "No, on purpose. Registry “cleaning” frees nothing and is a classic way to break Windows. SysCleanX only removes registry entries that point to programs that are gone, and backs each one up to a .reg file first.",
  },
  {
    q: "Can I undo a clean or tweak?",
    a: "Caches and temp files are rebuilt by the apps that use them. Uninstall leftovers, duplicates, large files and broken shortcuts go to the Recycle Bin, registry changes are backed up, startup switches can be flipped back, Windows settings tweaks have one-click Revert, and service changes save a full pre-apply snapshot for one-click Rollback.",
  },
  {
    q: "Does SysCleanX collect any data?",
    a: "No. There is no telemetry, no analytics and no background service, and SysCleanX is offline by default. It only contacts GitHub Releases if you click Check for updates in Settings (or opt into checking on startup).",
  },
  {
    q: "Which versions of Windows are supported?",
    a: "64-bit Windows 10 and Windows 11.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="cv-section container-page mt-32 md:mt-44" style={{ "--cv-m": "680px", "--cv-d": "520px" } as CSSProperties}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h2 data-reveal className="text-headline font-semibold">
            Questions,
            <br />
            answered.
          </h2>
        </div>
        <div data-reveal style={delay(100)} className="divide-y divide-line border-y border-line">
          {QUESTIONS.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center gap-4 py-5 text-left font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="ml-auto size-5 shrink-0 text-faint transition-transform duration-300 group-open:rotate-45 group-open:text-text" />
              </summary>
              <p className="-mt-1 pr-10 pb-6 leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

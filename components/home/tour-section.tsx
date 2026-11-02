import { Ban, FilePlus2, FileText, RotateCcw, SunMoon, Trash2, Usb, Zap } from "lucide-react";
import { Tour } from "@/components/home/tour";
import { screenshots } from "@/lib/data";
import { delay } from "@/lib/style";

const extras = [
  { icon: RotateCcw, lead: "Restore points.", text: "Made before cleaning, with Skip and Cancel." },
  { icon: Trash2, lead: "Recycle Bin.", text: "Anything you remove yourself can come back." },
  { icon: FileText, lead: "Logs.", text: "Every clean is written down, file by file." },
  { icon: Ban, lead: "Exclusions.", text: "Folders you never want cleaned, kept out." },
  { icon: FilePlus2, lead: "Custom targets.", text: "Teach it to clean more in a small text file." },
  { icon: SunMoon, lead: "Dark or light.", text: "With five accent colours to choose from." },
  { icon: Zap, lead: "Instant start.", text: "Native code, nothing to load first." },
  { icon: Usb, lead: "Portable too.", text: "One file that runs from anywhere." },
];

export function TourSection() {
  return (
    <section className="container-page mt-32 md:mt-44">
      <div className="max-w-3xl">
        <h2 data-reveal className="text-headline font-semibold">
          One small app. <span className="text-quiet">Every page of it.</span>
        </h2>
        <p data-reveal style={delay(80)} className="mt-4 text-lede text-muted">
          Exactly as it looks on your PC, from cleaning to settings.
        </p>
      </div>

      <div data-reveal style={delay(120)} className="mt-12">
        <Tour sizes={screenshots} />
      </div>

      <ul className="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {extras.map((e, i) => (
          <li key={e.lead} data-reveal style={delay((i % 4) * 60)}>
            <e.icon className="size-5 text-white/80" />
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              <span className="font-medium text-text">{e.lead}</span> {e.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

import type { CSSProperties } from "react";
import { Gauge } from "lucide-react";
import { CountUp } from "@/components/count-up";
import { RustMark, WindowsMark } from "@/components/icons";
import { catalog, installer } from "@/lib/data";
import { delay } from "@/lib/style";

const parts = [
  { icon: RustMark, title: "Rust", text: "A native core, fast and memory safe." },
  { icon: WindowsMark, title: "Windows APIs", text: "It talks to Windows directly. Nothing extra to install." },
  { icon: Gauge, title: "GPU-drawn", text: "An interface that stays smooth on any PC, at any scale." },
];

export function Native() {
  const installerMb = Math.round((installer.size / 1024 ** 2) * 10) / 10;
  const stats = [
    { value: <CountUp value={installerMb} decimals={1} suffix=" MB" />, label: "installer size" },
    { value: "Instant", label: "to start" },
    { value: "0", label: "background services" },
    { value: <CountUp value={catalog.count} />, label: "cleaning targets" },
  ];

  return (
    <section className="cv-section container-page mt-32 md:mt-44" style={{ "--cv-m": "1010px", "--cv-d": "475px" } as CSSProperties}>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-20">
        <h2 data-reveal className="text-headline font-semibold">
          Native,
          <br />
          and tiny.
        </h2>
        <p data-reveal style={delay(80)} className="text-lede text-muted">
          SysCleanX is written in Rust and talks to Windows directly. No .NET, no Electron and no background service: one small
          program that opens the moment you click it.
        </p>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {parts.map((p, i) => (
          <div key={p.title} data-reveal style={delay(i * 70)} className="card p-6">
            <p.icon className="size-6 text-white/85" />
            <h3 className="mt-6 font-medium">{p.title}</h3>
            <p className="mt-1 text-sm text-muted">{p.text}</p>
          </div>
        ))}
      </div>

      <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} data-reveal style={delay(i * 70)} className="flex flex-col-reverse border-t border-line-strong pt-5">
            <dt className="mt-1 text-sm text-muted">{s.label}</dt>
            <dd className="text-[clamp(2rem,1.4rem+1.6vw,2.75rem)] leading-none font-semibold tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

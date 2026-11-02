import { CircleHelp, Download, FilePlus2, FolderOpen, Hammer, ListChecks, Package, Rocket, Settings, ShieldCheck, Sparkles, Wrench } from "lucide-react";

const ICONS = {
  "getting-started": Download,
  clean: Sparkles,
  apps: Package,
  startup: Rocket,
  tools: Wrench,
  settings: Settings,
  safety: ShieldCheck,
  "your-data": FolderOpen,
  "custom-targets": FilePlus2,
  faq: CircleHelp,
  building: Hammer,
  "what-it-cleans": ListChecks,
} as const;

export function TopicIcon({ slug, className = "" }: { slug: string; className?: string }) {
  const Icon = ICONS[slug as keyof typeof ICONS] ?? Sparkles;
  return <Icon className={className} />;
}

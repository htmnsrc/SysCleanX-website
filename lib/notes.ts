/** The "What's new" section of a release's notes (all of them when there is none). */
export function whatsNew(notes: string): string {
  const lines = notes.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((l) => /^##\s+what['’]s new/i.test(l));
  if (start < 0) return notes.trim();
  const end = lines.findIndex((l, i) => i > start && /^##\s/.test(l));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .join("\n")
    .trim();
}

/** The release's headline: the bold start of its first "What's new" bullet. */
export function highlight(notes: string): string | null {
  const m = whatsNew(notes).match(/^[-*]\s+\*\*(.+?)\*\*/m);
  return m ? m[1].replace(/`/g, "").replace(/[.:,]$/, "") : null;
}

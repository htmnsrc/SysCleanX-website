/** Renders the active non-Windows OS name before first paint via `html[data-nonwin]`. */
export function PlatformName() {
  return (
    <>
      <span className="plat-label" data-p="macos">a Mac</span>
      <span className="plat-label" data-p="android">Android</span>
      <span className="plat-label" data-p="ios">an iPhone or iPad</span>
      <span className="plat-label" data-p="linux">Linux</span>
      <span className="plat-label" data-p="chromeos">a Chromebook</span>
    </>
  );
}

/** A quiet line for visitors who are not on Windows; hidden before paint on Windows (0 CLS, 0 JS). */
export function PlatformHint({ className = "" }: { className?: string }) {
  return (
    <p className={`nonwin-only animate-[settle_0.5s_ease-out_backwards] text-sm ${className}`}>
      SysCleanX is for Windows 10 and 11. You’re on <PlatformName />, so download it on your Windows PC.
    </p>
  );
}

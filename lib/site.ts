const repo = "https://github.com/htmnsrc/SysCleanX";

export const site = {
  name: "SysCleanX",
  // Set NEXT_PUBLIC_SITE_URL when the site moves to its own domain.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://syscleanx.web.app").replace(/\/$/, ""),
  title: "SysCleanX: the fast, safe PC cleaner for Windows",
  description:
    "Free and open-source PC cleaner for Windows 10 and 11. Removes junk files, optimizes Windows services, uninstalls programs with leftovers, removes Store bloat and toggles 30 reversible Windows tweaks without breaking Windows.",
  author: "Hitman",
  repo,
  releases: `${repo}/releases`,
  issues: `${repo}/issues`,
  license: `${repo}/blob/main/LICENSE`,
  discord: "https://discord.gg/Ayn7uzBgbC",
  /**
   * The film: a recording of the real app, with sound, on YouTube (README: The film).
   * Paste the video's id, the part after "v=" in its address, and "See it in motion"
   * appears on the home page and "Watch the film" plays it. Until then the demo plays live.
   */
  film: { youtube: "ajz-O_CeBxU", title: "Introducing SysCleanX", length: "1:52" },
};

/** Whether there is a film to show. */
export const hasFilm = () => site.film.youtube !== "";

export const nav = [
  { href: "/#features", label: "Features" },
  { href: "/docs", label: "Docs" },
  { href: "/#cleans", label: "What it cleans" },
  { href: "/changelog", label: "Changelog" },
  { href: "/about", label: "About" },
];

<div align="center">

<img src="app/icon.png" width="96" alt="SysCleanX icon"/>

# SysCleanX website

**The home of SysCleanX on the web: [syscleanx.web.app](https://syscleanx.web.app)**

[![Live](https://img.shields.io/badge/live-syscleanx.web.app-0b63ce)](https://syscleanx.web.app)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8)
![Firebase Hosting](https://img.shields.io/badge/hosted%20on-Firebase-ffca28)

<img src="docs/screenshots/home.webp" width="860" alt="The opening of the SysCleanX website"/>

</div>

The website for [SysCleanX](https://github.com/htmnsrc/SysCleanX), the fast, safe PC cleaner for Windows.
It is a static [Next.js](https://nextjs.org) site, styled with Tailwind CSS and hosted on
[Firebase Hosting](https://firebase.google.com/docs/hosting). It has no server, no database, no cookies and
no trackers.

Everything it says about the app comes from the app's own repository through one command: the cleaning
list, versions, download links, checksums, screenshots, contributors and the documentation (which is the
app's README). So **the site never drifts from the app.**

## Contents

- [Highlights](#highlights)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Updating the site](#updating-the-site)
- [Deploying](#deploying)
- [How the site works](#how-the-site-works)
  - [The opening](#the-opening) · [The demo player](#the-demo-player) · [Design](#design) ·
    [Motion](#motion) · [Art and the link preview](#art-and-the-link-preview)
- [Adding the film](#adding-the-film)
- [Project structure](#project-structure)
- [FAQ](#faq)
- [Contributing](#contributing)

## Highlights

- **A scroll film as the opening**: as you scroll, the app's window rises into view and cleans a PC in four
  chapters. Each chapter plays at its own pace, so nobody misses part of it by scrolling fast or slowly, and
  a camera follows the clicks.
- **A live replica of the app**, not a video: the window and every feature card are drawn in HTML in the
  app's own colours. They stay sharp at any size, and their buttons and switches really work.
- **Docs built from the app's README**: an index and a page per topic, with an outline that follows your
  reading.
- **A download page that starts the right file** (`?start=installer` or `?start=portable`), with checksums
  and a note for visitors who aren't on Windows.
- **A changelog** with a link to every release and an RSS feed at `/changelog.xml`.
- **Art drawn from code**: every wallpaper and the link preview come from scripts, so there is nothing to
  license and everything can be redrawn.
- **Private and light**: no cookies, analytics or trackers, and downloads straight from GitHub Releases. The
  only other site it talks to is GitHub, for the live star count.
- **Smooth and accessible**: loops rest while off screen, reduced motion shows still pictures, and every
  control works with the keyboard.

## Screenshots

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/home.webp" alt="The opening"/><br/><b>The opening</b>: the promise over the sky, the app rising into view</td>
    <td width="50%" align="center"><img src="docs/screenshots/film.webp" alt="The scroll film, zoomed in on Clean now"/><br/><b>The scroll film</b>: each chapter plays as you reach it, the camera on the clicks</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/features.webp" alt="Feature cards"/><br/><b>Features</b>: pieces of the app on the sky, each playing a short story</td>
    <td align="center"><img src="docs/screenshots/tools.webp" alt="Tool cards"/><br/><b>Tools</b>: repair, disk usage and duplicates, all clickable</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/download.webp" alt="Download page"/><br/><b>Download</b>: installer or portable, with checksums</td>
    <td align="center"><img src="docs/screenshots/docs.webp" alt="Docs page"/><br/><b>Docs</b>: the app's README, a page per topic</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/changelog.webp" alt="Changelog"/><br/><b>Changelog</b>: every release, with an RSS feed</td>
    <td align="center"><img src="docs/screenshots/phone.webp" width="70%" alt="The site on a phone"/><br/><b>On a phone</b>: the same film, sized for the screen</td>
  </tr>
</table>

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or newer, and the [Firebase CLI](https://firebase.google.com/docs/cli)
for deploying (`npm install -g firebase-tools`, or `brew install firebase-cli`).

```sh
npm install
npm run dev        # http://localhost:3000, with live reload
```

| Command | What it does |
|---|---|
| `npm run dev` | Work on the site at http://localhost:3000 with live reload |
| `npm run sync` | Copy everything about the app into the site (see [Updating the site](#updating-the-site)) |
| `npm run build` | Build the static site into `out/` |
| `npm run preview` | Serve `out/` at http://localhost:4173, the way Firebase will |
| `npm run typecheck` | Check the TypeScript |
| `npm run deploy` | Build and publish to Firebase Hosting |
| `npm run share` | Redraw the link preview |
| `node scripts/art.mjs` | Redraw the wallpapers (add `--preview` for a contact sheet) |

## Updating the site

After every SysCleanX release:

```sh
npm run sync       # the new version, notes, download links, checksums, screenshots and link preview
npm run deploy
```

`npm run sync` reads the app from `../SysCleanX` (or the folder in `$SYSCLEANX_REPO`) and falls back to
GitHub when it isn't there. Release data always comes from the GitHub API; set `GITHUB_TOKEN` if you hit its
rate limit. Without a network connection it keeps the previous data, so the site still builds.

| Written to | What |
|---|---|
| `data/targets.json` | The cleaning list, from the app's `crates/core/src/targets.toml` |
| `data/releases.json` | Versions, release notes, download links and checksums |
| `data/repo.json` | Stars and license |
| `data/contributors.json` | Everyone who has contributed, with small avatars inlined |
| `data/readme.md` | The app's README, which the docs pages are built from |
| `data/screenshots.json`, `public/screenshots/` | The app's screenshots, as WebP |
| `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`, `public/icon-192.png` | The app's icon |
| `app/opengraph-image.jpg`, `app/twitter-image.jpg` | The link preview, redrawn from the new screenshots |

## Deploying

The site is live at **[syscleanx.web.app](https://syscleanx.web.app)**, from the Firebase project `syscleanx`
(linked in `.firebaserc`).

```sh
firebase login     # once on each computer
npm run deploy
```

- **Check a build on a temporary link first**: `npm run build && firebase hosting:channel:deploy preview`.
- **Your own domain**: add it in the Firebase console under *Hosting → Add custom domain* (Firebase sets
  up HTTPS). Then build with `NEXT_PUBLIC_SITE_URL=https://your-domain` so links, the sitemap and the link
  preview use it.
- **Caching** (`firebase.json`): pages are never cached, so a deploy shows at once. The art and screenshots
  are cached for a day, and Next.js's build files for good (their names change with every build).

## How the site works

### The opening

The opening (`components/home/scene.tsx`, timing in `components/home/film.ts`) is a film you scroll through,
in the manner of [zephium.app](https://zephium.app)'s. The promise sits over the sky, then the app's window
(a live replica of its Clean page, `components/app-window.tsx`) rises into the middle of the screen. The stage
stays pinned while the window cleans a PC in four chapters: scan, choose, clean and done.

- **Scrolling chooses the chapter; the chapter plays at its own pace** and rests on its last picture. Nothing
  crawls for someone scrolling slowly. A hard flick still shows every chapter on its way past: the story
  catches up, or goes back, at four times its speed.
- **A camera follows the clicks** like a screen recording: close up on the choice, then the list, then the
  result.
- **Under the window** sit a caption and the chapter steps; a step scrolls to its chapter.
- **At the end, night falls** on the sky, so the page carries on into the dark without a seam.

### The navigation

`components/site-nav.tsx`. At the top of a page the nav has no bar and lines up with the content. Once the
page scrolls, it gathers into a floating capsule of liquid glass (`.nav` in `app/globals.css`), in the spirit
of Apple's: nearly clear, so the page shows through, with light catching the rim on two opposite corners. In
Chromium browsers a thin band along the rim bends and magnifies what is behind it like the curved edge of
thick glass. That is an SVG displacement filter on the backdrop (`#liquid-glass`) whose map is drawn on a
canvas for the capsule's real size and rounded ends, and redrawn whenever its size changes; the middle is
left alone, so nothing smears. A light blur and tint keep the links readable over busy text, and the words
carry a soft shadow. Safari and Firefox can't run SVG filters on a backdrop and get frosted glass instead.
Inside the capsule there is the logo, the links, a plain GitHub link with the star count, and one white
Download button, concentric with the capsule's ends. On a phone, the menu unfolds inside the capsule.

### The demo player

`components/demo-player.tsx` is the other way to see the demo. "Watch it play" under the opening plays the
same story by itself over the page, with chapters, captions and a pause button. Once the site has a film (see
[Adding the film](#adding-the-film)), the button says "Watch the film" and plays that.

### Design

Three colour families, each with one job (tokens in `app/globals.css`):

| Family | Used for |
|---|---|
| **Graphite** | The page itself: dark surfaces, white type, white pill buttons, no accent colour. |
| **Sky** (`--color-sky-*`) | Every picture. It is one scene: large panes of frosted glass leaning into a near-black room, lit from behind by a desaturated steel blue that pales to platinum, with a few faint stars at night. The panes bend and blur the light behind them and their rims catch it. The feature cards are cut from one panorama of it, so they read as windows onto the same room. Nothing else on the page is blue. |
| **Product** (`--color-app-*`, the accent and safety colours) | Pictures of the app only, exactly as the app draws them: its dark surfaces and greys (from its `theme.rs`), its default violet accent and its safety levels. |

The pieces of the app on the sky (`components/home/panels.tsx` and the big window) are drawn the way the
app draws itself: solid, never frosted, with violet buttons and violet words for the quiet actions. The big
window wears Windows 11's dark title bar.

### Motion

Everything moves a little, and nothing needs JavaScript to be readable:

- Sections rise out of a soft blur as they come into view (`data-reveal`, `components/reveal-observer.tsx`).
- The title arrives word by word and the hero's light comes up once as the page opens. The sky is
  otherwise still (rescaling it while scrolling made the window flicker), and nothing follows the pointer.
- Each feature card plays a short story once it is well into view (`components/home/panels.tsx`, with
  helpers in `components/motion.ts`).
- The footer wordmark is lit where the pointer is.

With reduced motion set, every story shows its finished state. The opening still changes chapter as you
scroll, but each chapter is a still picture, with no camera.

Scrolling stays smooth because:

- The opening's loop runs only while something is moving; while a chapter rests, it costs nothing.
- Values are written only to the elements that read them.
- Loops that run all the time (the night sky's slow drift) stop while off screen
  (`[data-paused]`, `components/pause-offscreen.tsx`).
- One-shot entrances fill `backwards`, not `both`, so a finished animation lets go of its GPU layer.
- The page never adds a scroll-blocking `wheel` listener until someone has used the wheel.
- The nav's glass capsule fades rather than switching its blur on and off.
- The hero's sky is one still image that never moves while scrolling.
- Scrolling never makes the page lay itself out: the opening measures where it is once, and the reveals
  look for new elements at most four times a second.

### On phones

Phone fixes are kept to phone-sized screens and touch screens, so the desktop view stays exactly as it is:

- **The opening's stage is as tall as the screen can get** (`100lvh`), so the sky reaches the bottom when a
  phone's browser bars slide away. Everything in it is laid out in the screen's smallest height (`100svh`),
  so nothing ends up under the bars when they come back. On a desktop the two are the same.
- **A swipe over the wheel always scrolls the page.** It is most of a phone's screen tall, so on a touch
  screen it only turns when a name is tapped.
- **Form fields use 16px type below 640px**, or iPhones zoom the page in when one is tapped.
- **Hover styles apply only on devices that can hover** (`@media (hover: hover)`, as Tailwind's `hover:`
  already does), so a tapped button doesn't stay lit.
- **Small controls get a bigger, invisible hit area on touch screens** (`pointer-coarse:`), and the footer
  links are taller on phones.

### Art and the link preview

- **The sky is drawing code** in `scripts/sky.mjs`: the panes of glass, the light behind them, and the
  palette.
  It is seeded, so every run draws the same pictures.
- **`scripts/art.mjs` draws the wallpapers** with it, into `public/art/` as AVIF and WebP.
- **`scripts/share.mjs` draws the link preview**, the card that shows when the site is shared. It shows
  "Introducing SysCleanX" over the sky, with the app in its light and dark themes from the synced
  screenshots, in Geist.
  - It is a JPEG under 300 KB, because WhatsApp leaves out bigger preview images.
  - Its address carries a fingerprint of the card (`data/share.json`), so apps fetch a new card when it
    changes.

If you change the palette, change it in `scripts/sky.mjs` and in the `--color-sky-*` tokens together, then
run `node scripts/art.mjs` and `npm run share`.

## Adding the film

"See it in motion" stays hidden until there is a real recording of the app, with sound, on YouTube. It plays
from YouTube's privacy-enhanced mode, and nothing is loaded from YouTube until someone presses play. The
privacy page says so once there is a film.

1. **Record** on a Windows PC with Snipping Tool (Win + Shift + R; turn on system audio for the app's own
   sounds) or OBS Studio for 1440p at 60 fps. Use the app's dark theme, a clean desktop and Do not disturb.
   Record each step: the scan, choosing a preset, Clean now, the result, then Apps, Startup and Tools.
2. **Edit and add sound** in Clipchamp (it comes with Windows 11 and has a stock music and sound-effect
   library), DaVinci Resolve or CapCut:
   - Cut it to about a minute.
   - Zoom in where you click.
   - Lay a calm music track under it at a low volume (about a quarter), plus soft click sounds if you like.
   - Use only music you may use: YouTube's Audio Library (check each track's licence) or Pixabay Music.
     YouTube flags copyrighted songs.
3. **Export** an MP4 (H.264, 1080p or 1440p).
4. **Upload** it to YouTube, as Public or Unlisted (both can be embedded). Keep *Allow embedding* on, under
   *Show more* in the video's details.
5. **Paste** the video's id (the part after `v=` in its address) into `film.youtube` in `lib/site.ts`, put
   its length in `film.length` (like `1:05`), then build and deploy.

Why YouTube and not a video file on the site: Firebase's free plan serves 360 MB a day, and a minute of
1080p video is 30 to 60 MB, so a dozen plays would use it up. YouTube streams it for free, at each viewer's
quality.

## Project structure

```
SysCleanX-website/
├── app/                       pages and site-wide files
│   ├── page.tsx               the home page
│   ├── download/              the download page (starts the file from ?start=)
│   ├── docs/                  the docs index and a page per topic
│   ├── changelog/             every release; changelog.xml/ is the RSS feed
│   ├── about/ support/ privacy/ terms/
│   ├── layout.tsx             the nav, footer and site-wide metadata
│   ├── globals.css            colour tokens, type, buttons and motion
│   ├── sitemap.ts robots.ts manifest.ts not-found.tsx
│   └── opengraph-image.jpg    the link preview (drawn by scripts/share.mjs)
├── components/
│   ├── app-window.tsx         the live replica of the app's Clean page, with its camera
│   ├── demo-player.tsx        the demo player and the film
│   ├── download-menu.tsx      the split Download button
│   ├── site-nav.tsx           the navigation and the phone menu
│   ├── motion.ts              helpers for stories that play once in view
│   ├── docs/                  the docs sidebar and outline
│   └── home/                  the home page's sections
│       ├── scene.tsx          the opening's scroll film (timing in film.ts)
│       ├── panels.tsx         the pieces of the app on the feature cards
│       ├── sky.tsx            the opening's floating sky
│       └── …                  features, safety, tour, what it cleans, FAQ and more
├── lib/                       site settings (site.ts), data, page metadata and the docs builder
├── data/                      synced from the app: don't edit by hand
├── public/
│   ├── art/                   the wallpapers, drawn by scripts/art.mjs
│   └── screenshots/           the app's screenshots, synced
├── scripts/
│   ├── sync.mjs               copies everything about the app into the site
│   ├── sky.mjs                the sky as drawing code, shared by the two below
│   ├── art.mjs                draws the wallpapers
│   ├── share.mjs              draws the link preview
│   └── serve.mjs              the local preview server
├── docs/screenshots/          the screenshots in this README
├── firebase.json              hosting: clean URLs, caching and security headers
└── .firebaserc                the Firebase project (syscleanx)
```

## FAQ

**Discord or WhatsApp still shows an old preview of the link.**
They save the preview of each exact link for a while (often about a day, sometimes longer), and WhatsApp
builds it on the sender's phone. Share `https://syscleanx.web.app/?v=2`, or any new `?v=`, to get the new one
at once. The plain link catches up when their copy expires.

**Where do I change the words on the site?**
Site-wide settings (name, links, Discord, the film) are in `lib/site.ts`. Each page's words are in its file
under `app/` and `components/home/`. Anything about the app itself (the cleaning list, versions,
screenshots, the docs) comes from the app's repository: change it there, then run `npm run sync`.

**Why aren't downloads served from Firebase?**
They come straight from GitHub Releases. That keeps the site within Firebase's free plan, and the files and
checksums are exactly the ones the release published.

**Does the site track visitors?**
No. It has no cookies, analytics or trackers. It talks to two other sites: GitHub, which the browser asks
for the star count (once per visit), and YouTube for the film, once there is one, only when
someone presses play. Like any host, Firebase Hosting sees visitors' IP addresses to deliver the pages.

**Is the star count live?**
Yes. The page is built with the count from the last `npm run sync`, then the browser asks GitHub for the
current one (`components/stars.tsx`). If GitHub can't be reached, the built-in number stays.

**Does it work without JavaScript?**
Every page reads correctly without it. The animations, the scroll film and the demo player need it.

## Contributing

Ideas and fixes are welcome. Before deploying, run `npm run typecheck` and `npm run build`, then look over
the result with `npm run preview`. Keep the site's three colour families apart, and draw the app the way it
draws itself.

Join the community on [Discord](https://discord.gg/Ayn7uzBgbC).

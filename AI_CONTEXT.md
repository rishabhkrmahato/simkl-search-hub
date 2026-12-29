# AI_CONTEXT — `simkl-search-hub`

Live URL: `https://rishabhkrmahato.github.io/simkl-search-hub/`

## File Map

- `index.html` — Lean HTML shell linking `./css/styles.css?v=19` and `<script type="module" src="./js/app.js?v=19">` (plus `referrer=no-referrer` and maskable `apple-touch-icon`). Preserves `#quick-section`, `#all-section`, `#soundtrack-box` (4 pills: YouTube Music, Spotify, TuneFind, Google OST) anchors for `manifest.json` shortcuts, borderless tonal `.logo.setup-trigger` (`+` pip) button, centered mobile footer, and mobile Back-to-Top.
- `css/styles.css` — Full Borderless Tonal Obsidian stylesheet (extracted verbatim from the monolithic shell, no build step), including `#st-spotify` / `#st-tunefind` pill tints and `.handoff-note`.
- `js/data.js` — Zero-DOM constants & presets module: storage keys (`RECENT_KEY`, `SETUP_KEY`, `INSTALLED_KEY`, `SKIP_COPY_KEY`), raw query helpers (`enc`, `plus`, `qs`), `categories`, `quickIds`, 27 `presets` (11 `titleOnly` + AniList native `year` param), and 37 `picks`.
- `js/bg.js` — `initBackground(canvas, containers)` driving `#bg-canvas` (32 rising soft cinema bokeh orbs / `20` active `< 600px`, `64×64` radial sprites, width-only resize rescaling, two off-center Reactive Ambilight washes, Dice pulse).
- `js/modals.js` — `initModals(...)` encapsulating `bindBackdropClose`, `closeDialog` (200ms exit + `pointerEvents = 'none'` + focus restore), `showClipboardDialog`, `showCopyHandoffSheet` (optional `yearSkipped` note & `popupBlocked` copy), Add-to-Simkl Setup Sheet (`closeSetupSheet` immediate `pointerEvents = 'none'`, focus restored after `inert` clears), and PWA Install Sheet (focus capture/restore, no `window.hubInstall` global).
- `js/app.js` — ES module entry (`?v=19` imports): `?title=`/`?year=` hydration, `activeYear` / `rawQuery`, auto-enable `+ Year` on year input, `openExternal()` helper, `inert` modal lock on `.wrap` & `#back-to-top`, recents, `launchPreset` (passes `(q, t, y)` + popup-blocker handoff fallback), 4 soundtrack launchers (`tunefind` strictly title-only), dynamic `#filter` placeholder, inline SVG glyphs (YouTube play, Copy & Open), grid/directory renders, Deck 3D tilt/glare, cursor spotlight, `.f-sign` toggle, keyboard shortcuts (`/` + `1`–`9` + `Esc`), Back-to-Top, and SW registration.
- `sw.js` — Service worker (`VERSION = 'v19'`, `CACHE_PREFIX = 'simkl-search-hub-'`). Network-first `navigate` (OK + non-redirected only, offline `./index.html` fallback), network-first same-origin `/css/` & `/js/` (cached by `origin + pathname`, offline `ignoreSearch: true`), SWR with `e.waitUntil(net)` for icons/manifest and Google Fonts; all fallbacks return `Response.error()` instead of `undefined`.
- `manifest.json` — PWA manifest (`id: "/simkl-search-hub/"`, `#000000` theme/background, `assets/icons/` `any` + `maskable` icon pairs, shortcuts, `related_applications`).
- `assets/icons/` — `icon.svg` (Borderless Tonal Obsidian vector favicon, `viewBox="0 0 512 512"`, squircle `rx="116"`), `icon-192.png` / `icon-512.png` (`any`, transparent corners), `icon-maskable-192.png` / `icon-maskable-512.png` (`maskable`, full-bleed opaque inside 60% safe zone).
- `.nojekyll`, `.gitignore`, `LICENSE`, `README.md` — GitHub Pages, MIT license & repo hygiene.

## Licensing & Headers

- **License:** MIT (`LICENSE` at root, `Copyright (c) 2026 Rishabh Kumar Mahato`). No vendored/font carve-outs.
- **Headers:** Every new first-party source file (`.js`, `.css`, `.html`) must carry the 7-bit ASCII 2-line `SPDX-License-Identifier: MIT` + `Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/simkl-search-hub` header (lines 2–3 after `<!doctype html>` for HTML).

## Hard Constraints

- **Shared origin isolation:** Hosted on `rishabhkrmahato.github.io` alongside other repos (`slate`). NEVER broaden `sw.js` cache deletion beyond `CACHE_PREFIX = 'simkl-search-hub-'`.
- **Manifest ID lock:** Keep `"id": "/simkl-search-hub/"` in `manifest.json` (never `"./"`).
- **SW cache busting:** Bump `VERSION` in `sw.js` whenever `index.html`, `manifest.json`, `css/`, `js/`, or `assets/icons/` changes.
- **No frameworks / no build step:** Native browser ES modules only (no `package.json`). Honor `prefers-reduced-motion: reduce`.
- **Raw query encoding:** Never double-decode `+` into spaces (`decoded()` is removed); use `enc()`, `plus()`, `qs()`, and `rawQuery(p)` so `+`, `:`, `&`, `*` titles encode safely.

## Architecture Notes

- **Dual-Device `820px` Layout:** Desktop (`≥ 820px`) uses a `1100px` `.wrap`, split `.hero` billboard, guarded cursor-reactive 3D tilt/glare `.deck` (`±3.5deg` via `rAF` flattened on `:focus-within` and `prefers-reduced-motion`), and horizontal `.quick-grid` cards with `.tile-meta` (`.keycap` `1`–`9` + `.tile-arrow`). Mobile (`< 820px`) keeps a 1-line `.hero-copy`, zero-scroll 3×3 thumb grid, centered `.site-footer`, and right-edge floating `#back-to-top` button.
- **Tucked Setup Trigger:** Top-left `.logo.setup-trigger` (`#open-setup`) with borderless tonal prism fill & `.logo-pip` (`+`) opens the 3-step Simkl Custom Search setup sheet and clears `.fresh` pulse on first click.
- **Borderless Tonal Obsidian & Bokeh Canvas:** `#bg-canvas` renders 32 rising soft cinema bokeh orbs (`20` active `< 600px`, two depth layers, `#7be3ff`/`#b7c3ff`/`#ffd36b`/`#e65370`, zero per-frame allocations) plus two off-center Reactive Ambilight glows (`idle 0.17/0.14`, `hover 0.22/0.17`) lerping from `#7c8eff`/`#e8be6a` toward hovered/focused `.tile` `--accent` and pulsing `#ffd36b` on Dice roll (paused on `document.hidden` and `prefers-reduced-motion: reduce`; static `body` radial fallback preserved). Uniform whole-tinted `.tile` cards (`11%` rest / `20%` hover), header/footer/CTA pills, and sheet internals use borderless tonal fills (`border: 1px solid transparent`) with soft inset top rims.
- **AMOLED Tokens:** `--bg: #000000`, `--surface: #0b0b10`, `--surface-2: #12121a`, `--line: #22222e`, `--line-hi: #363648`, `--text: #f5f5f7`, `--muted: #8b8b9e`, `--accent-ui: #b7c3ff`, `--pop: #ffd36b`, `--simkl: #e65370`.
- **Footer Toggle:** `.f-sign` (`@rishabhkrm™`) alternates between Google search (`?q=rishabhkrm&nfpr=1`) and `drrkm.pages.dev`.
- **`presets` Flags (27 destinations):**
  - `titleOnly: true` (11) — omits year for strict catalogs (`justwatch`, `netflix`, `primevideo`, `jiohotstar`, `streamwithvpn`, `plex`, `letterboxd`, `metacritic`, `boxoffice`, `mal`, `crunchyroll`).
  - `anilist` — uses native `?search=<title>&year=<year>` query param when year is active.
  - `mobileCopyOpen: '<url>'` — on `!IS_DESKTOP`, copies query & shows Copy & Open Handoff Sheet (or instant open when skipped, falling back to sheet if popup blocked) for `netflix`, `primevideo`, `jiohotstar`.
  - `copyOpen: '<url>'` — Copy & Open Handoff Sheet on all devices (`streamwithvpn`).
- **Storage Keys:** `simklHubRecentTitles` (max 4 `{ t, y }` saved on launch/copy), `simklHubSetupSeen`, `simklHubInstalled`, `simklHubSkipCopyNotice`.
- **Simkl Placeholders:** `%+TITLE+%` and `%YEAR%` in setup sheet; `?title=` activates `body.has-query`, hiding `.hero-copy` and collapsing `.hero` to a single `780px` column.

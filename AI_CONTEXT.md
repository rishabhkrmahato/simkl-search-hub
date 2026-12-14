# AI_CONTEXT — `simkl-search-hub`

Live URL: `https://rishabhkrmahato.github.io/simkl-search-hub/`

## File Map

- `index.html` — Single-file vanilla HTML/CSS/JS launchpad (consolidated `<style>` + single IIFE). Preserves `#quick-section`, `#all-section`, `#soundtrack-box` anchors for `manifest.json` shortcuts; includes tucked `.logo.setup-trigger` (`+` pip) setup button, centered mobile footer, and mobile Back-to-Top.
- `sw.js` — Service worker (`VERSION = 'v13'`, `CACHE_PREFIX = 'simkl-search-hub-'`). Network-first `navigate` (OK + non-redirected only, `e.waitUntil`), SWR with `e.waitUntil(net)` for Google Fonts and static assets including all 4 icons.
- `manifest.json` — PWA manifest (`id: "/simkl-search-hub/"`, `#000000` theme/background, `any` + `maskable` icon pairs, shortcuts, `related_applications`).
- `icon-192.png`, `icon-512.png` — Desktop `"any"` 3D rounded squircle PNGs with transparent corners and illuminated bevel rim.
- `icon-maskable-192.png`, `icon-maskable-512.png` — Android `"maskable"` full-bleed opaque PNGs with emblem inside the inner 60% safe zone.
- `.nojekyll`, `.gitignore`, `README.md` — GitHub Pages & repo hygiene.

## Hard Constraints

- **Shared origin isolation:** Hosted on `rishabhkrmahato.github.io` alongside other repos (`slate`). NEVER broaden `sw.js` cache deletion beyond `CACHE_PREFIX = 'simkl-search-hub-'`.
- **Manifest ID lock:** Keep `"id": "/simkl-search-hub/"` in `manifest.json` (never `"./"`).
- **SW cache busting:** Bump `VERSION` in `sw.js` whenever `index.html` or `manifest.json` changes.
- **No frameworks / no build step:** Pure vanilla HTML, CSS, and JS. Honor `prefers-reduced-motion: reduce`.
- **Raw query encoding:** Never double-decode `+` into spaces (`decoded()` is removed); use `enc()`, `plus()`, `qs()`, and `rawQuery(p)` so `+`, `:`, `&`, `*` titles encode safely.

## Architecture Notes

- **Dual-Device `820px` Layout:** Desktop (`≥ 820px`) uses a `1100px` `.wrap`, split `.hero` billboard, guarded cursor-reactive 3D tilt/glare `.deck` (`±3.5deg` via `rAF` on `(hover: hover) and (pointer: fine)` only, flattened on `:focus-within` and `prefers-reduced-motion`), and horizontal `.quick-grid` cards with `.tile-meta` (`.keycap` `1`–`9` + `.tile-arrow`). Mobile (`< 820px`) keeps a 1-line `.hero-copy`, zero-scroll 3×3 thumb grid, centered `.site-footer`, and right-edge floating `#back-to-top` button.
- **Tucked Setup Trigger:** Top-left `.logo.setup-trigger` (`#open-setup`) with gradient rim & `.logo-pip` (`+`) opens the 3-step Simkl Custom Search setup sheet and clears `.fresh` pulse on first click.
- **AMOLED Tokens:** `--bg: #000000`, `--surface: #0b0b10`, `--surface-2: #12121a`, `--line: #22222e`, `--line-hi: #363648`, `--text: #f5f5f7`, `--muted: #8b8b9e`, `--accent-ui: #b7c3ff`, `--pop: #ffd36b`, `--simkl: #e65370`.
- **Footer Toggle:** `.f-sign` (`@rishabhkrm™`) alternates between Google search (`?q=rishabhkrm&nfpr=1`) and `drrkm.pages.dev`.
- **`presets` Flags (27 destinations):**
  - `titleOnly: true` — omits year for catalog sites (`justwatch`, `netflix`, `primevideo`, `jiohotstar`, `streamwithvpn`, `plex`, `crunchyroll`).
  - `mobileCopyOpen: '<url>'` — on `!IS_DESKTOP`, copies query & opens fallback URL (`netflix`, `primevideo`, `jiohotstar`).
  - `copyOpen: '<url>'` — Copy & Open on all devices (`streamwithvpn`).
- **Storage Keys:** `simklHubRecentTitles` (max 4 `{ t, y }` saved on launch/copy), `simklHubSetupSeen`, `simklHubInstalled`.
- **Simkl Placeholders:** `%+TITLE+%` and `%YEAR%` in setup sheet; `?title=` activates `body.has-query`, hiding `.hero-copy` and collapsing `.hero` to a single `780px` column.

# AI_CONTEXT — `simkl-search-hub`

Live URL: `https://rishabhkrmahato.github.io/simkl-search-hub/`

## File Map

- `index.html` — Single-file vanilla HTML/CSS/JS launchpad (consolidated `<style>` + single IIFE). Preserves `#quick-section`, `#all-section`, `#soundtrack-box` anchors for `manifest.json` shortcuts.
- `sw.js` — Service worker (`VERSION = 'v11'`, `CACHE_PREFIX = 'simkl-search-hub-'`). Network-first `navigate` (OK + non-redirected only, `e.waitUntil`), SWR with `e.waitUntil(net)` for Google Fonts and static assets.
- `manifest.json` — PWA manifest (`id: "/simkl-search-hub/"`, `#000000` theme/background, `icon-192.png`, `icon-512.png`, shortcuts, `related_applications`).
- `icon-192.png`, `icon-512.png` — App icons (do not alter or delete).
- `.nojekyll`, `.gitignore`, `README.md` — GitHub Pages & repo hygiene.

## Hard Constraints

- **Shared origin isolation:** Hosted on `rishabhkrmahato.github.io` alongside other repos (`slate`). NEVER broaden `sw.js` cache deletion beyond `CACHE_PREFIX = 'simkl-search-hub-'`.
- **SW cache busting:** Bump `VERSION` in `sw.js` whenever `index.html` or `manifest.json` changes.
- **No frameworks / no build step:** Pure vanilla HTML, CSS, and JS. Honor `prefers-reduced-motion: reduce`.
- **Raw query encoding:** Never double-decode `+` into spaces (`decoded()` is removed); use `enc()`, `plus()`, `qs()`, and `rawQuery(p)` so `+`, `:`, `&`, `*` titles encode safely.

## Architecture Notes

- **AMOLED Tokens:** `--bg: #000000`, `--surface: #0b0b10`, `--surface-2: #12121a`, `--line: #22222e`, `--line-hi: #363648`, `--text: #f5f5f7`, `--muted: #8b8b9e`, `--accent-ui: #b7c3ff`, `--pop: #ffd36b`, `--simkl: #e65370`.
- **`presets` Flags (27 destinations):**
  - `titleOnly: true` — omits year for catalog sites (`justwatch`, `netflix`, `primevideo`, `jiohotstar`, `streamwithvpn`, `plex`, `crunchyroll`).
  - `mobileCopyOpen: '<url>'` — on `!IS_DESKTOP`, copies query & opens fallback URL (`netflix`, `primevideo`, `jiohotstar`).
  - `copyOpen: '<url>'` — Copy & Open on all devices (`streamwithvpn`).
- **Storage Keys:** `simklHubRecentTitles` (max 4 `{ t, y }` saved on launch/copy), `simklHubSetupSeen`, `simklHubInstalled`.
- **Simkl Placeholders:** `%+TITLE+%` and `%YEAR%` in setup sheet; `?title=` auto-hides `.tagline` via `body.has-query`.

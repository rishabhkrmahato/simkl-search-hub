<div align="center">

<img src="./assets/icons/icon-192.png" width="84" alt="Simkl Search Hub icon">

# Simkl Search Hub

**Every search, one launchpad — a Kinetic AMOLED PWA for films, series, anime, streaming, and soundtracks.**

[![Live App](https://img.shields.io/badge/Live_App-Launch_Hub-7be3ff?style=for-the-badge&labelColor=09090e)](https://rishabhkrmahato.github.io/simkl-search-hub/)
[![PWA](https://img.shields.io/badge/PWA-Installable-b7c3ff?style=for-the-badge&labelColor=09090e)](https://rishabhkrmahato.github.io/simkl-search-hub/)
[![AMOLED](https://img.shields.io/badge/AMOLED-Obsidian-e65370?style=for-the-badge&labelColor=09090e)](https://rishabhkrmahato.github.io/simkl-search-hub/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-Zero_Dependencies-ffd36b?style=for-the-badge&labelColor=09090e)](https://rishabhkrmahato.github.io/simkl-search-hub/)
[![License: MIT](https://img.shields.io/badge/License-MIT-6ee7b7?style=for-the-badge&labelColor=09090e)](./LICENSE)

</div>

---

## Why It Exists & Highlights

Instead of re-typing titles across streaming apps, rating sites, anime trackers, and soundtrack finders, **Simkl Search Hub** pairs directly with Simkl Custom Search and launches any destination in one tap.

- **Dual-Device Billboard Layout:** Borderless Tonal Obsidian UI layered over a rising cinema bokeh and Reactive Ambilight canvas (honoring `prefers-reduced-motion`). Features a spacious `1100px` split hero with a cursor-reactive 3D tilt/glare Search Deck and keycap-styled horizontal Pinned cards on desktop (`≥ 820px`), paired with a zero-scroll 3×3 thumb grid on mobile.
- **Mobile Copy & Open (`⧉`):** On mobile/touch devices, streaming apps without reliable search deep links (Netflix, Prime Video, JioHotstar) — plus Stream with VPN everywhere — copy your clean query to the clipboard and open a Copy & Open Handoff Sheet (with a **"Don't show this tip again"** opt-out) before launching the service for instant paste.
- **27 Curated Destinations + 4 Soundtrack Pickers:** Pinned 9-pick grid plus a filterable Explore directory across Streaming, Databases, Reviews, Anime, and Community & Tools, along with YouTube Music, Spotify, TuneFind (title-only), and Google OST soundtrack lookups. Strict catalogs auto-skip the year (`titleOnly`), while AniList uses its native `year` query filter.
- **100% Private Local Storage:** Zero analytics, zero tracking, and zero frameworks. Up to 4 recent titles stay strictly in your browser's `localStorage` and are saved only when you launch or copy.

---

## Add to Simkl in 3 Steps

1. Open the [live hub](https://rishabhkrmahato.github.io/simkl-search-hub/) and click the top-left Search Hub `+` icon in the header to copy your pre-configured Custom Search link: `https://rishabhkrmahato.github.io/simkl-search-hub/?title=%+TITLE+%&year=%YEAR%`
2. In Simkl **Settings → Custom Search**, add a link named **Search Hub**, paste the URL, and save.
3. On any Simkl movie, show, or anime page, open **Custom Search** (or **Search On** in the Simkl app) and choose **Search Hub** — title and year arrive pre-filled above the fold.

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `/` | Focus the title input |
| `1` – `9` | Launch the corresponding pinned destination |
| `Enter` | Dismiss the active title/year input |
| `Esc` | Blur the active input or close open modals |

---

## Project Structure & Customization

No build step or framework — pure native browser ES modules:

```text
├── index.html          # Shell linking styles, ES module entry & anchors
├── css/styles.css      # Borderless Tonal Obsidian stylesheet
├── js/
│   ├── data.js         # Destinations, pinned picks, categories & URLs
│   ├── bg.js           # Rising cinema bokeh & Reactive Ambilight canvas
│   ├── modals.js       # Setup, PWA install & Copy & Open handoff sheets
│   └── app.js          # Query hydration, rendering, shortcuts & SW boot
├── assets/icons/       # Vector favicon plus standard & maskable PNG icons
└── sw.js               # Offline-first service worker & cache
```

To fork or customize, edit `js/data.js` — destinations, pinned picks (`quickIds`), random picks, and regional URLs (such as JustWatch `/in/` and JioHotstar) all live there in one zero-DOM module. Bump `VERSION` in `sw.js` after editing cached files so installed PWAs pick up changes.

---

<div align="center">
  <sub>Built by <a href="https://drrkm.pages.dev">@rishabhkrm</a> · Pure HTML, CSS, JavaScript &amp; Service Worker offline shell · <a href="./LICENSE">MIT License</a></sub>
</div>

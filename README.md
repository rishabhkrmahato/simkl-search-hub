# Simkl Search Hub

A pitch-black (`#000000`) Kinetic AMOLED search launchpad PWA for films, series, anime, streaming services, reviews, and databases.

**Live URL:** https://rishabhkrmahato.github.io/simkl-search-hub/

## Add to Simkl (Custom Search)

1. Open **Add to Simkl** in the hub header and copy your hub URL (`?title=%+TITLE+%&year=%YEAR%`).
2. Go to Simkl **Settings → Custom Search**, add a link named **Search Hub**, paste the URL, and save.
3. On any Simkl movie, show, or anime page, open **Custom Search** (or **Search On** in the Simkl app) and pick **Search Hub**—title and year arrive pre-filled.

## Features

- **Focused Search Deck:** Title + Year inputs, `+ Year` toggle, `Copy`, direct `Simkl ↗` search, `Randomize`, `Clear`, and up to 4 recent-title chips (`localStorage`, saved only on launch/copy).
- **3×3 Pinned Grid + 27-Destination Directory:** Instant launch to JustWatch, Netflix, Prime Video, JioHotstar, IMDb, YouTube, Reddit, Google, Stream with VPN, Letterboxd, TMDb, Trakt, MAL, AniList, and more.
- **Mobile Copy & Open (`⧉`):** On mobile/touch devices, apps with unreliable deep-link search (Netflix, Prime Video, JioHotstar) and Stream with VPN across all devices copy the clean query to clipboard and open the service for instant paste.
- **Desktop Hotkeys:** Press `/` to focus the title input, `1`–`9` to launch pinned tiles, and `Escape` to blur inputs or close modals.
- **Soundtracks Strip:** One-tap soundtrack lookups on YouTube Music, Google OST, and Soundtrakd.
- **Zero-Dependency PWA:** Vanilla HTML/CSS/JS with no build step, safe-area support, `prefers-reduced-motion` compliance, and offline shell caching via `sw.js`.

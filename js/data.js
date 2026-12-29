// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/simkl-search-hub
export const RECENT_KEY = 'simklHubRecentTitles';
export const SETUP_KEY = 'simklHubSetupSeen';
export const INSTALLED_KEY = 'simklHubInstalled';
export const SKIP_COPY_KEY = 'simklHubSkipCopyNotice';

export const enc = s => encodeURIComponent(s);
export const plus = s => encodeURIComponent(s).replace(/%20/g, '+');
export const qs = obj => new URLSearchParams(obj).toString();

export const categories = ['All', 'Streaming', 'Databases', 'Reviews', 'Anime', 'Community & Tools'];
export const quickIds = ['justwatch', 'netflix', 'primevideo', 'jiohotstar', 'imdb', 'youtube', 'reddit', 'google', 'streamwithvpn'];

export const presets = [
  { id: 'justwatch', name: 'JustWatch', abbr: 'JW', cat: 'Streaming', accent: '#fbc034', titleOnly: true, url: q => 'https://www.justwatch.com/in/search?q=' + plus(q) },
  { id: 'netflix', name: 'Netflix', abbr: 'N', cat: 'Streaming', accent: '#e50914', titleOnly: true, mobileCopyOpen: 'https://www.netflix.com/', url: q => 'https://www.netflix.com/search?q=' + enc(q) },
  { id: 'primevideo', name: 'Prime Video', abbr: 'prime', cat: 'Streaming', accent: '#00a8e0', titleOnly: true, mobileCopyOpen: 'https://www.primevideo.com/', url: q => 'https://www.primevideo.com/search/ref=atv_nb_sug?phrase=' + plus(q) },
  { id: 'jiohotstar', name: 'JioHotstar', abbr: 'JH', cat: 'Streaming', accent: '#2878ff', titleOnly: true, mobileCopyOpen: 'https://www.hotstar.com/in/', url: q => 'https://www.hotstar.com/in/explore?search_query=' + enc(q) },
  { id: 'streamwithvpn', name: 'Stream VPN', fullName: 'Stream with VPN', abbr: 'VPN', cat: 'Streaming', accent: '#aab7d4', titleOnly: true, copyOpen: 'https://www.streamwithvpn.com/' },
  { id: 'plex', name: 'Plex', abbr: 'PLEX', cat: 'Streaming', accent: '#e5a00d', titleOnly: true, url: q => 'https://watch.plex.tv/search?query=' + enc(q) },
  { id: 'stremio', name: 'Stremio', abbr: 'STR', cat: 'Streaming', accent: '#9a69ff', url: q => 'https://www.google.com/search?' + qs({ q: 'Stremio ' + q }) },

  { id: 'imdb', name: 'IMDb', abbr: 'IMDb', cat: 'Databases', accent: '#f5c518', url: q => 'https://www.imdb.com/find/?q=' + plus(q) },
  { id: 'letterboxd', name: 'Letterboxd', abbr: 'LB', cat: 'Databases', accent: '#00e054', titleOnly: true, url: q => 'https://letterboxd.com/search/' + enc(q) + '/' },
  { id: 'tmdb', name: 'TMDb', abbr: 'TMDb', cat: 'Databases', accent: '#01b4e4', url: q => 'https://www.themoviedb.org/search?query=' + plus(q) },
  { id: 'trakt', name: 'Trakt', abbr: 'TRK', cat: 'Databases', accent: '#ed1c24', url: q => 'https://trakt.tv/search?query=' + plus(q) },
  { id: 'tvdb', name: 'TVDB', abbr: 'TVDB', cat: 'Databases', accent: '#63c77a', url: q => 'https://thetvdb.com/search?query=' + plus(q) },
  { id: 'wikipedia', name: 'Wikipedia', abbr: 'W', cat: 'Databases', accent: '#d8dce6', url: q => 'https://en.wikipedia.org/w/index.php?search=' + plus(q) },

  { id: 'rotten-tomatoes', name: 'Rotten Tomatoes', abbr: 'RT', cat: 'Reviews', accent: '#fa320a', url: q => 'https://www.rottentomatoes.com/search?search=' + plus(q) },
  { id: 'metacritic', name: 'Metacritic', abbr: 'MC', cat: 'Reviews', accent: '#6cc644', titleOnly: true, url: q => 'https://www.metacritic.com/search/' + enc(q) + '/' },
  { id: 'boxoffice', name: 'Box Office Mojo', abbr: 'BOM', cat: 'Reviews', accent: '#4db6ac', titleOnly: true, url: q => 'https://www.boxofficemojo.com/search/?q=' + plus(q) },
  { id: 'commonsense', name: 'Common Sense', fullName: 'Common Sense Media', abbr: 'CS', cat: 'Reviews', accent: '#ffad43', url: q => 'https://www.google.com/search?' + qs({ q: 'site:commonsensemedia.org ' + q }) },

  { id: 'mal', name: 'MyAnimeList', abbr: 'MAL', cat: 'Anime', accent: '#4778c7', titleOnly: true, url: q => 'https://myanimelist.net/search/all?q=' + plus(q) },
  { id: 'anilist', name: 'AniList', abbr: 'AL', cat: 'Anime', accent: '#02a9ff', url: (q, t, y) => 'https://anilist.co/search/anime?' + qs(y ? { search: t, year: y } : { search: t }) },
  { id: 'crunchyroll', name: 'Crunchyroll', abbr: 'CR', cat: 'Anime', accent: '#f47521', titleOnly: true, url: q => 'https://www.crunchyroll.com/search?q=' + plus(q) },
  { id: 'ann', name: 'Anime News Net', fullName: 'Anime News Network', abbr: 'ANN', cat: 'Anime', accent: '#f28d35', url: q => 'https://www.animenewsnetwork.com/search?q=' + plus(q) },

  { id: 'google', name: 'Google', abbr: 'G', cat: 'Community & Tools', accent: '#4285f4', url: q => 'https://www.google.com/search?q=' + plus(q) },
  { id: 'youtube', name: 'YouTube', abbr: 'YT', cat: 'Community & Tools', accent: '#ff0033', url: q => 'https://www.youtube.com/results?search_query=' + plus(q) },
  { id: 'reddit', name: 'Reddit', abbr: 'r/', cat: 'Community & Tools', accent: '#ff4500', url: q => 'https://www.reddit.com/search/?q=' + plus(q) },
  { id: 'x', name: 'X', abbr: 'X', cat: 'Community & Tools', accent: '#e7ebf5', url: q => 'https://x.com/search?q=' + plus(q) },
  { id: 'opensubtitles', name: 'OpenSubtitles', abbr: 'SUB', cat: 'Community & Tools', accent: '#f1c34b', url: q => 'https://www.opensubtitles.com/en/en/search-all/q-' + plus(q) },
  { id: 'fandom', name: 'Fandom', abbr: 'FAN', cat: 'Community & Tools', accent: '#3da9fc', url: q => 'https://community.fandom.com/wiki/Special:Search?' + qs({ query: q, scope: 'cross-wiki' }) }
];

export const picks = [
  ['Interstellar', '2014'], ['Inception', '2010'], ['Parasite', '2019'],
  ['The Dark Knight', '2008'], ['Dune', '2021'], ['Oppenheimer', '2023'],
  ['Spider-Man: Across the Spider-Verse', '2023'], ['Your Name', '2016'], ['Spirited Away', '2001'],
  ['Everything Everywhere All at Once', '2022'], ['Mad Max: Fury Road', '2015'], ['The Grand Budapest Hotel', '2014'],
  ['Whiplash', '2014'], ['Get Out', '2017'], ['Knives Out', '2019'],
  ['Arrival', '2016'], ['La La Land', '2016'], ['Top Gun: Maverick', '2022'],
  ['The Matrix', '1999'], ['Breaking Bad', '2008'], ['Stranger Things', '2016'],
  ['Succession', '2018'], ['Dark', '2017'], ['Squid Game', '2021'],
  ['Severance', '2022'], ['Arcane', '2021'], ['Death Note', '2006'],
  ['Demon Slayer', '2019'], ['Panchayat', '2020'], ['Scam 1992', '2020'],
  ['Mirzapur', '2018'], ['3 Idiots', '2009'], ['Dangal', '2016'],
  ['RRR', '2022'], ['Drishyam', '2015'], ['Tumbbad', '2018'], ['Kohrra', '2023']
];

// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/simkl-search-hub
import {
  RECENT_KEY,
  SKIP_COPY_KEY,
  enc,
  plus,
  qs,
  categories,
  quickIds,
  presets,
  picks
} from './data.js?v=19';
import { initBackground } from './bg.js?v=19';
import { initModals } from './modals.js?v=19';

const $ = id => document.getElementById(id);
const titleEl = $('title');
const yearEl = $('year');
const deckEl = document.querySelector('.deck');
const wrapEl = document.querySelector('.wrap');
const backToTop = $('back-to-top');
const dialogRoot = $('dialog-root');
const setupRoot = $('setup-root');
const pwaBackdrop = $('pwa-backdrop');

const params = new URLSearchParams(location.search);
titleEl.value = params.get('title') || '';
yearEl.value = (params.get('year') || '').replace(/\D/g, '').slice(0, 4);

let searchMode = 'both';
let activeCategory = 'All';
let directoryOpen = false;
let toastTimer = 0;
let flashTimer = 0;
let lastPick = -1;
let spins = 0;

const activeYear = () => (searchMode === 'both' ? yearEl.value.trim() : '');

const rawQuery = p => {
  const t = titleEl.value.trim();
  if (!t) return '';
  const y = (p && p.titleOnly) ? '' : activeYear();
  return y ? `${t} ${y}` : t;
};

function detectDesktop() {
  try {
    const n = navigator, ua = n.userAgent || '';
    if (n.userAgentData && n.userAgentData.mobile === true) return false;
    if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|BlackBerry|Opera Mini/i.test(ua)) return false;
    if (/Macintosh/i.test(ua) && (n.maxTouchPoints || 0) > 1) return false;
    return matchMedia('(pointer: fine)').matches && matchMedia('(hover: hover)').matches;
  } catch (e) { return false; }
}
let IS_DESKTOP = detectDesktop();

function openExternal(url) {
  const win = window.open(url, '_blank');
  if (win) { try { win.opener = null; } catch (e) {} return true; }
  location.assign(url);
  return false;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function makeSvgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function syncModalLock() {
  const open = dialogRoot.childElementCount > 0 || setupRoot.childElementCount > 0 || pwaBackdrop.classList.contains('open');
  document.documentElement.classList.toggle('modal-open', open);
  if (wrapEl) wrapEl.inert = open;
  if (backToTop) backToTop.inert = open;
}

function readRecent() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter(item => item && typeof item.t === 'string' && item.t.trim()) : [];
  } catch (e) {
    return [];
  }
}

function saveRecent() {
  const t = titleEl.value.trim();
  if (!t) return;
  const y = yearEl.value.trim();
  try {
    const list = readRecent().filter(item => !(item.t.toLowerCase() === t.toLowerCase() && (item.y || '') === y));
    list.unshift({ t, y });
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 4)));
    renderRecentTitles();
  } catch (e) {}
}

function renderRecentTitles() {
  const row = $('recent-titles');
  const hasTitle = !!titleEl.value.trim();
  const list = hasTitle ? [] : readRecent();
  row.classList.toggle('hidden', list.length === 0);
  if (!list.length) {
    row.replaceChildren();
    return;
  }
  const nodes = list.map(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'recent-chip';
    btn.textContent = item.t;
    if (item.y) {
      const ySpan = document.createElement('span');
      ySpan.textContent = item.y;
      btn.append(' ', ySpan);
    }
    btn.addEventListener('click', () => {
      titleEl.value = item.t;
      yearEl.value = item.y || '';
      syncQueryUI();
    });
    return btn;
  });
  const clr = document.createElement('button');
  clr.type = 'button';
  clr.className = 'recent-clear';
  clr.setAttribute('aria-label', 'Clear recent titles');
  clr.title = 'Clear recent titles';
  clr.textContent = '×';
  clr.addEventListener('click', () => {
    try { localStorage.removeItem(RECENT_KEY); } catch (e) {}
    renderRecentTitles();
  });
  row.replaceChildren(...nodes, clr);
}

function syncQueryUI() {
  document.body.classList.toggle('has-query', !!titleEl.value.trim());
  deckEl.classList.toggle('year-off', searchMode === 'title');
  $('toggle-year').setAttribute('aria-pressed', String(searchMode === 'both'));
  renderRecentTitles();
}

function stripUrlParams() {
  try {
    if (location.search) history.replaceState(null, '', location.pathname + location.hash);
  } catch (e) {}
}

function validQuery() {
  if (!titleEl.value.trim()) {
    toast('Add a title first.');
    titleEl.focus();
    return false;
  }
  return true;
}

async function copyText(text) {
  if (!text) return false;
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  throw new Error('Clipboard API unavailable');
}

const { pulseAmbilight } = initBackground($('bg-canvas'), [$('quick'), $('all')]);
const {
  closeDialog,
  showClipboardDialog,
  showCopyHandoffSheet,
  closeSetupSheet,
  closePwaSheet
} = initModals({
  dialogRoot,
  setupRoot,
  pwaBackdrop,
  openSetupBtn: $('open-setup'),
  installCtaBtn: $('install-cta'),
  toast,
  copyText,
  saveRecent,
  syncModalLock,
  openExternal
});

function isCopyOpen(p) {
  return !!(p.copyOpen || (!IS_DESKTOP && p.mobileCopyOpen));
}

async function launchPreset(p) {
  if (!validQuery()) return;
  const t = titleEl.value.trim();
  const y = p.titleOnly ? '' : activeYear();
  const q = rawQuery(p);
  const yearSkipped = !!(p.titleOnly && activeYear());
  const label = p.fullName || p.name;
  const copyUrl = p.copyOpen || (!IS_DESKTOP && p.mobileCopyOpen);
  if (copyUrl) {
    try {
      await copyText(q);
      saveRecent();
      const skip = (() => { try { return localStorage.getItem(SKIP_COPY_KEY) === '1'; } catch (e) { return false; } })();
      if (skip) {
        const win = window.open(copyUrl, '_blank');
        if (win) {
          try { win.opener = null; } catch (e) {}
          toast('Copied "' + q + '"' + (yearSkipped ? ' (year skipped)' : '') + ' — paste in ' + label);
        } else if (!IS_DESKTOP) {
          location.assign(copyUrl);
        } else {
          showCopyHandoffSheet(p, q, copyUrl, yearSkipped, true);
        }
      } else {
        showCopyHandoffSheet(p, q, copyUrl, yearSkipped);
      }
    } catch (e) {
      showClipboardDialog(
        q,
        'Copy the query below, then open ' + label + ' and paste it into search.',
        'Open ' + label,
        copyUrl
      );
    }
    return;
  }
  saveRecent();
  openExternal(p.url(q, t, y));
}

function makeTile(p, index) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tile';
  b.dataset.id = p.id;
  b.style.setProperty('--accent', p.accent || '#b7c3ff');
  const isPinned = typeof index === 'number';
  if (isPinned) b.style.setProperty('--i', String(index));
  const label = p.fullName || p.name;
  const copyMode = isCopyOpen(p);
  if (copyMode) b.dataset.copy = '1';
  b.setAttribute('aria-label', copyMode ? label + ' (copy query and open)' : 'Search ' + label);

  const ico = document.createElement('span');
  ico.className = 'tile-icon';
  ico.setAttribute('aria-hidden', 'true');
  if (p.id === 'youtube') {
    const svg = makeSvgEl('svg', { width: '14', height: '14', viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' });
    svg.append(makeSvgEl('path', { d: 'M8 5.5v13l11-6.5z' }));
    ico.append(svg);
  } else {
    ico.textContent = p.abbr;
  }

  const name = document.createElement('span');
  name.className = 'tile-name';
  name.textContent = p.name;

  const meta = document.createElement('span');
  meta.className = 'tile-meta';
  meta.setAttribute('aria-hidden', 'true');
  if (isPinned) {
    const key = document.createElement('span');
    key.className = 'keycap';
    key.textContent = String(index + 1);
    meta.append(key);
  }
  const arrow = document.createElement('span');
  arrow.className = 'tile-arrow';
  if (copyMode) {
    const svg = makeSvgEl('svg', {
      width: '13',
      height: '13',
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true'
    });
    svg.append(
      makeSvgEl('rect', { x: '5.5', y: '5.5', width: '8', height: '8', rx: '1.5' }),
      makeSvgEl('path', { d: 'M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2' })
    );
    arrow.append(svg);
  } else {
    arrow.textContent = '↗';
  }
  meta.append(arrow);

  b.append(ico, name, meta);
  b.addEventListener('click', () => launchPreset(p));
  return b;
}

function renderQuick() {
  $('quick').replaceChildren(...quickIds.map(id => presets.find(p => p.id === id)).filter(Boolean).map((p, i) => makeTile(p, i)));
}

function setDirectoryOpen(open) {
  directoryOpen = !!open;
  $('directory-results').classList.toggle('hidden', !directoryOpen);
  $('toggle-directory').setAttribute('aria-expanded', String(directoryOpen));
  $('toggle-directory').textContent = directoryOpen ? 'Hide directory ↑' : 'Browse directory ↓';
}

function renderCategories() {
  const root = $('chips');
  root.replaceChildren();
  categories.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = c;
    b.setAttribute('aria-pressed', String(c === activeCategory));
    b.addEventListener('click', () => {
      activeCategory = c;
      setDirectoryOpen(true);
      renderCategories();
      renderAll();
    });
    root.append(b);
  });
}

function renderAll() {
  const f = $('filter').value.trim().toLowerCase();
  const arr = presets.filter(p => {
    if (activeCategory !== 'All' && p.cat !== activeCategory) return false;
    if (!f) return true;
    return [p.name, p.fullName || '', p.abbr, p.cat, p.id].join(' ').toLowerCase().includes(f);
  });
  $('all').replaceChildren(...arr.map(p => makeTile(p)));
  $('no-results').classList.toggle('hidden', arr.length > 0);
  $('all-count').textContent = arr.length + (arr.length === 1 ? ' destination' : ' destinations');
  if (f) setDirectoryOpen(true);
}

// Search Deck listeners
titleEl.addEventListener('input', syncQueryUI);
yearEl.addEventListener('input', () => {
  const start = yearEl.selectionStart;
  const cleaned = yearEl.value.replace(/\D/g, '').slice(0, 4);
  if (yearEl.value !== cleaned) {
    yearEl.value = cleaned;
    try {
      yearEl.setSelectionRange(Math.min(start, cleaned.length), Math.min(start, cleaned.length));
    } catch (e) {}
  }
  if (searchMode === 'title' && yearEl.value.trim()) searchMode = 'both';
  syncQueryUI();
});
[titleEl, yearEl].forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
    }
  });
});

$('toggle-year').addEventListener('click', () => {
  searchMode = searchMode === 'both' ? 'title' : 'both';
  syncQueryUI();
  toast(searchMode === 'both' ? 'Year on (auto-skipped on strict catalogs)' : 'Title only for all sites');
});

$('copy-query').addEventListener('click', async () => {
  if (!validQuery()) return;
  const text = rawQuery();
  try {
    await copyText(text);
    saveRecent();
    toast('Copied "' + text + '"');
  } catch (e) {
    showClipboardDialog(text, 'Copy the query below. Clipboard access was blocked or unavailable.');
  }
});

$('simkl-search').addEventListener('click', () => {
  if (!validQuery()) return;
  const q = rawQuery();
  saveRecent();
  openExternal('https://simkl.com/search/?type=all&q=' + enc(q));
});

$('randomize').addEventListener('click', () => {
  let i;
  do { i = Math.floor(Math.random() * picks.length); } while (i === lastPick);
  lastPick = i;
  titleEl.value = picks[i][0];
  yearEl.value = picks[i][1];
  stripUrlParams();
  syncQueryUI();
  spins += 360;
  $('randomize').querySelector('svg').style.transform = 'rotate(' + spins + 'deg)';
  deckEl.classList.remove('flash');
  void deckEl.offsetWidth;
  deckEl.classList.add('flash');
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => deckEl.classList.remove('flash'), 420);
  pulseAmbilight('#ffd36b');
  toast(picks[i][0] + ' (' + picks[i][1] + ')');
});

$('clear').addEventListener('click', () => {
  titleEl.value = '';
  yearEl.value = '';
  stripUrlParams();
  syncQueryUI();
  titleEl.focus();
});

// Soundtracks
function launchSoundtrack(target) {
  if (!validQuery()) return;
  const t = titleEl.value.trim();
  const q = rawQuery();
  let dest;
  if (target === 'ytm') dest = 'https://music.youtube.com/search?q=' + enc(q + ' soundtrack');
  else if (target === 'spotify') dest = 'https://open.spotify.com/search/' + enc(q + ' soundtrack');
  else if (target === 'tunefind') dest = 'https://www.tunefind.com/search?query=' + plus(t);
  else dest = 'https://www.google.com/search?' + qs({ q: q + ' soundtrack' });
  saveRecent();
  openExternal(dest);
}
$('st-ytm')?.addEventListener('click', () => launchSoundtrack('ytm'));
$('st-spotify')?.addEventListener('click', () => launchSoundtrack('spotify'));
$('st-tunefind')?.addEventListener('click', () => launchSoundtrack('tunefind'));
$('st-google')?.addEventListener('click', () => launchSoundtrack('google'));

// Explore Directory
$('filter').addEventListener('input', () => {
  if ($('filter').value.trim()) setDirectoryOpen(true);
  renderAll();
});
$('toggle-directory').addEventListener('click', () => setDirectoryOpen(!directoryOpen));

// Guarded 3D tilt + glare on Search Deck (desktop hover + mobile touch)
if (deckEl) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches) {
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;
    let lastType = 'mouse';

    function resetTilt() {
      cancelAnimationFrame(rafId);
      rafId = 0;
      deckEl.classList.remove('tilting');
      deckEl.style.setProperty('--rx', '0');
      deckEl.style.setProperty('--ry', '0');
      deckEl.style.setProperty('--s', '1');
    }

    function applyTilt() {
      rafId = 0;
      if (reduced.matches || deckEl.matches(':focus-within')) {
        resetTilt();
        return;
      }
      const r = deckEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const maxTilt = lastType === 'touch' ? 2.6 : 3.5;
      const px = Math.max(0, Math.min(1, (lastX - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (lastY - r.top) / r.height));
      const rx = Math.max(-maxTilt, Math.min(maxTilt, (0.5 - py) * 2 * maxTilt));
      const ry = Math.max(-maxTilt, Math.min(maxTilt, (px - 0.5) * 2 * maxTilt));
      deckEl.classList.add('tilting');
      deckEl.style.setProperty('--rx', rx.toFixed(2));
      deckEl.style.setProperty('--ry', ry.toFixed(2));
      deckEl.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      deckEl.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    }

    function onPointer(e) {
      if (reduced.matches || deckEl.matches(':focus-within')) {
        if (deckEl.classList.contains('tilting')) resetTilt();
        return;
      }
      if (e.type === 'pointerdown' && e.pointerType === 'touch') {
        deckEl.style.setProperty('--s', '.992');
      }
      lastType = e.pointerType || 'mouse';
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(applyTilt);
    }

    deckEl.addEventListener('pointerdown', onPointer, { passive: true });
    deckEl.addEventListener('pointermove', onPointer, { passive: true });
    deckEl.addEventListener('pointerup', resetTilt);
    deckEl.addEventListener('pointerleave', resetTilt);
    deckEl.addEventListener('pointercancel', resetTilt);
    deckEl.addEventListener('focusin', resetTilt);
  }
}

// Desktop cursor spotlight on tiles
document.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  const tile = e.target.closest && e.target.closest('.tile');
  if (!tile) return;
  const r = tile.getBoundingClientRect();
  tile.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  tile.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });

// Alternating @rishabhkrm™ footer link
{
  const a = document.querySelector('.f-sign');
  if (a) {
    const dest = [
      ['https://www.google.com/search?q=rishabhkrm&nfpr=1', 'Google search'],
      ['https://drrkm.pages.dev', 'drrkm.pages.dev']
    ];
    let i = 0;
    const hint = () => { a.title = 'Opens: ' + dest[i][1] + ' (alternates on each click)'; };
    hint();
    a.addEventListener('click', e => {
      e.preventDefault();
      openExternal(dest[i][0]);
      i = 1 - i;
      hint();
    });
  }
}

// Global keyboard shortcuts & modal Escape handling
document.addEventListener('keydown', e => {
  if (dialogRoot.childElementCount > 0) {
    if (e.key === 'Escape') { e.preventDefault(); closeDialog(); }
    return;
  }
  if (setupRoot.childElementCount > 0) {
    if (e.key === 'Escape') { e.preventDefault(); closeSetupSheet(); }
    return;
  }
  if (pwaBackdrop.classList.contains('open')) {
    if (e.key === 'Escape') { e.preventDefault(); closePwaSheet(); }
    return;
  }

  const active = document.activeElement;
  const inInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
  if (inInput) {
    if (e.key === 'Escape') active.blur();
    return;
  }

  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    titleEl.focus();
    return;
  }

  if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key)) {
    const id = quickIds[Number(e.key) - 1];
    const p = presets.find(item => item.id === id);
    if (p) {
      e.preventDefault();
      launchPreset(p);
    }
  }
});

function refreshGate() {
  const d = detectDesktop();
  if (d !== IS_DESKTOP) {
    IS_DESKTOP = d;
    renderQuick();
    renderAll();
  }
}
['(pointer: fine)', '(hover: hover)'].forEach(q => {
  const m = matchMedia(q);
  if (m.addEventListener) m.addEventListener('change', refreshGate);
  else if (m.addListener) m.addListener(refreshGate);
});

// Mobile Back-to-Top button
if (backToTop) {
  const syncTopBtn = () => {
    const show = window.scrollY > 300;
    backToTop.classList.toggle('show', show);
    backToTop.setAttribute('aria-hidden', show ? 'false' : 'true');
    backToTop.setAttribute('tabindex', show ? '0' : '-1');
  };
  syncTopBtn();
  window.addEventListener('scroll', syncTopBtn, { passive: true });
  backToTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  });
}

// Service Worker registration
if ('serviceWorker' in navigator) {
  const registerSW = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (document.readyState === 'complete') registerSW();
  else window.addEventListener('load', registerSW, { once: true });
}

syncQueryUI();
$('filter').placeholder = 'Filter ' + presets.length + ' destinations…';
renderQuick();
renderCategories();
renderAll();
setDirectoryOpen(false);

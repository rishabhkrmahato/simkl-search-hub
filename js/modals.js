// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/simkl-search-hub
import { SETUP_KEY, INSTALLED_KEY, SKIP_COPY_KEY } from './data.js?v=19';

export function initModals({
  dialogRoot,
  setupRoot,
  pwaBackdrop,
  openSetupBtn,
  installCtaBtn,
  toast,
  copyText,
  saveRecent,
  syncModalLock,
  openExternal
}) {
  let dialogCloseTimer = 0;
  let lastDialogTrigger = null;

  function bindBackdropClose(el, onClose) {
    let downOnBackdrop = false;
    el.addEventListener('pointerdown', e => {
      downOnBackdrop = e.target === el;
    });
    el.addEventListener('click', e => {
      const shouldClose = e.target === el && downOnBackdrop;
      downOnBackdrop = false;
      if (shouldClose) onClose();
    });
  }

  function restoreDialogFocus() {
    const target = lastDialogTrigger;
    lastDialogTrigger = null;
    if (target && target.isConnected && typeof target.focus === 'function') {
      try { target.focus(); } catch (e) {}
    }
  }

  function closeDialog() {
    clearTimeout(dialogCloseTimer);
    const back = dialogRoot.firstElementChild;
    if (back && back.classList.contains('sheet-backdrop')) {
      back.style.pointerEvents = 'none';
      back.classList.remove('open');
      dialogCloseTimer = setTimeout(() => {
        dialogRoot.replaceChildren();
        syncModalLock();
        restoreDialogFocus();
      }, 200);
      return;
    }
    dialogRoot.replaceChildren();
    syncModalLock();
    restoreDialogFocus();
  }

  function showClipboardDialog(text, description, openLabel, openUrl) {
    clearTimeout(dialogCloseTimer);
    if (!dialogRoot.contains(document.activeElement)) lastDialogTrigger = document.activeElement;
    dialogRoot.replaceChildren();
    const back = document.createElement('div');
    back.className = 'dialog-backdrop';
    const box = document.createElement('div');
    box.className = 'dialog';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    const h = document.createElement('h3');
    h.textContent = 'Copy your search';
    const p = document.createElement('p');
    p.textContent = description;
    const area = document.createElement('textarea');
    area.className = 'manual-copy';
    area.value = text;
    area.readOnly = true;
    const actions = document.createElement('div');
    actions.className = 'dialog-actions';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn subtle';
    close.textContent = 'Close';
    close.onclick = closeDialog;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn primary';
    retry.textContent = 'Try copy again';
    retry.onclick = async () => {
      try {
        await copyText(text);
        closeDialog();
        toast('Copied "' + text + '"');
      } catch (e) {
        area.focus();
        area.select();
        try { area.setSelectionRange(0, area.value.length); } catch (e) {}
        toast('Copy failed — text selected for manual copy.');
      }
    };
    actions.append(close, retry);
    if (openLabel && openUrl) {
      retry.className = 'btn';
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'btn primary';
      openBtn.textContent = openLabel;
      openBtn.onclick = () => {
        openExternal(openUrl);
        saveRecent();
        closeDialog();
      };
      actions.prepend(openBtn);
    }
    box.append(h, p, area, actions);
    back.append(box);
    bindBackdropClose(back, closeDialog);
    dialogRoot.append(back);
    syncModalLock();
    area.focus();
    area.select();
    try { area.setSelectionRange(0, area.value.length); } catch (e) {}
  }

  function showCopyHandoffSheet(preset, query, openUrl, yearSkipped = false, popupBlocked = false) {
    clearTimeout(dialogCloseTimer);
    if (!dialogRoot.contains(document.activeElement)) lastDialogTrigger = document.activeElement;
    const label = preset.fullName || preset.name;
    dialogRoot.replaceChildren();
    const back = document.createElement('div');
    back.className = 'sheet-backdrop';
    const sheet = document.createElement('div');
    sheet.className = 'sheet handoff-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'handoff-title');

    const grab = document.createElement('div');
    grab.className = 'sheet-grab';
    grab.setAttribute('aria-hidden', 'true');

    const status = document.createElement('span');
    status.className = 'handoff-status';
    status.textContent = '✓ Copied to clipboard';

    const heading = document.createElement('h3');
    heading.className = 'handoff-title';
    heading.id = 'handoff-title';
    heading.textContent = 'Paste in ' + label;

    const qPill = document.createElement('div');
    qPill.className = 'handoff-query';
    qPill.textContent = query;

    const yearNote = yearSkipped ? document.createElement('p') : null;
    if (yearNote) {
      yearNote.className = 'handoff-note';
      yearNote.textContent = 'Year skipped so ' + label + ' matches cleanly.';
    }

    const body = document.createElement('p');
    body.className = 'handoff-copy';
    body.textContent = popupBlocked
      ? 'Your browser blocked auto-open after copying. Tap below to open ' + label + ' and paste your title.'
      : preset.copyOpen
        ? label + " doesn't support direct search links. Your title is copied — open the site, tap Search, and paste it there."
        : label + " doesn't allow direct search links from outside. Your title is copied — open the app, tap Search, and paste it there.";

    const skipLabel = document.createElement('label');
    skipLabel.className = 'handoff-skip';
    const skipCheck = document.createElement('input');
    skipCheck.type = 'checkbox';
    if (popupBlocked) skipCheck.checked = true;
    const skipText = document.createElement('span');
    skipText.textContent = "Don't show this tip again";
    skipLabel.append(skipCheck, skipText);

    const actions = document.createElement('div');
    actions.className = 'handoff-actions';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn subtle';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', closeDialog);

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn primary';
    openBtn.textContent = 'Open ' + label + ' ↗';
    openBtn.addEventListener('click', () => {
      try {
        if (skipCheck.checked) localStorage.setItem(SKIP_COPY_KEY, '1');
        else if (popupBlocked) localStorage.removeItem(SKIP_COPY_KEY);
      } catch (e) {}
      openExternal(openUrl);
      closeDialog();
    });

    actions.append(cancelBtn, openBtn);
    sheet.append(grab, status, heading, qPill, ...(yearNote ? [yearNote] : []), body, skipLabel, actions);
    back.append(sheet);
    bindBackdropClose(back, closeDialog);
    dialogRoot.append(back);
    syncModalLock();
    requestAnimationFrame(() => {
      back.classList.add('open');
      openBtn.focus();
    });
  }

  // PWA Install Sheet (wired internally — no window global)
  let canInstall = () => false;
  let openPwaSheet = () => {};
  let closePwaSheet = () => {};

  if (pwaBackdrop && installCtaBtn) {
    const isStandalone = ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay'].some(m => matchMedia('(display-mode: ' + m + ')').matches) ||
      window.navigator.standalone === true ||
      (document.referrer || '').startsWith('android-app://');

    const installBtn = pwaBackdrop.querySelector('#pwa-install-btn');
    const dismissBtn = pwaBackdrop.querySelector('#pwa-dismiss-btn');
    const manual = pwaBackdrop.querySelector('#pwa-hint');
    const doneBtn = pwaBackdrop.querySelector('#pwa-installed-btn');

    const getFlag = () => { try { return localStorage.getItem(INSTALLED_KEY) === '1'; } catch (e) { return false; } };
    const setFlag = v => { try { v ? localStorage.setItem(INSTALLED_KEY, '1') : localStorage.removeItem(INSTALLED_KEY); } catch (e) {} };

    let deferredPrompt = null;
    let lastPwaTrigger = null;
    let installed = isStandalone || getFlag();
    if (isStandalone) setFlag(true);

    canInstall = () => !!deferredPrompt && !installed;

    function paint() {
      installCtaBtn.classList.toggle('show', canInstall());
    }

    function manualText() {
      const ua = navigator.userAgent || '';
      if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
        return 'On iPhone or iPad (Safari): tap Share, then “Add to Home Screen”.';
      }
      if (/Android|Mobile/i.test(ua) || matchMedia('(pointer: coarse)').matches) {
        return 'Tap your browser menu (⋮), then choose “Install app” or “Add to Home screen”.';
      }
      return 'Look for the install icon in the address bar, or open the browser menu and choose “Install Search Hub”.';
    }

    openPwaSheet = function () {
      if (!pwaBackdrop.contains(document.activeElement)) lastPwaTrigger = document.activeElement;
      const can = !!deferredPrompt;
      installBtn.classList.toggle('hidden', !can);
      manual.classList.toggle('hidden', can);
      doneBtn.classList.toggle('hidden', can);
      manual.textContent = manualText();
      pwaBackdrop.classList.add('open');
      syncModalLock();
      (can ? installBtn : dismissBtn)?.focus();
    };

    closePwaSheet = function () {
      pwaBackdrop.classList.remove('open');
      syncModalLock();
      const target = lastPwaTrigger;
      lastPwaTrigger = null;
      if (target && target.isConnected && typeof target.focus === 'function') {
        try { target.focus(); } catch (e) {}
      }
    };

    function markInstalled() {
      installed = true;
      setFlag(true);
      closePwaSheet();
      paint();
    }

    paint();

    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredPrompt = e;
      if (installed && !isStandalone) {
        installed = false;
        setFlag(false);
      }
      paint();
      if (pwaBackdrop.classList.contains('open')) openPwaSheet();
    });

    window.addEventListener('appinstalled', markInstalled);

    if (!installed && navigator.getInstalledRelatedApps) {
      navigator.getInstalledRelatedApps()
        .then(a => {
          if (a && a.length && !deferredPrompt) {
            installed = true;
            setFlag(true);
            paint();
          }
        })
        .catch(() => {});
    }

    installCtaBtn.addEventListener('click', openPwaSheet);
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') markInstalled();
      else { paint(); openPwaSheet(); }
    });
    dismissBtn.addEventListener('click', closePwaSheet);
    doneBtn.addEventListener('click', markInstalled);
    bindBackdropClose(pwaBackdrop, closePwaSheet);
  }

  // Add to Simkl Setup Sheet
  let closeSetupSheet = () => {};
  let setupCloseTimer = 0;

  if (openSetupBtn) {
    const PH_TITLE = '%+TITLE+%';
    const PH_YEAR = '%YEAR%';
    const hubBase = () => (location.origin && location.origin !== 'null' ? location.origin + location.pathname : location.href.split(/[?#]/)[0]).replace(/index\.html$/, '');
    const local = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) || location.protocol === 'file:';
    const link = () => hubBase() + '?title=' + PH_TITLE + '&year=' + PH_YEAR;
    try { if (localStorage.getItem(SETUP_KEY)) openSetupBtn.classList.remove('fresh'); } catch (e) {}

    const TPL = `<div class="sheet-backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="setup-title"><div class="sheet-grab" aria-hidden="true"></div>
      <div class="sheet-head"><div><h3 id="setup-title">Add Search Hub to Simkl</h3><p>Three quick steps, then every title on Simkl is one tap from your hub.</p></div><button class="sheet-x" type="button" aria-label="Close">✕</button></div>
      <ol class="steps">
        <li><span class="n">1</span><div><strong>Copy your hub link</strong><div class="urlbox"><code id="setup-url"></code><button class="btn" id="setup-copy" type="button">Copy</button></div><p>Simkl swaps <b>${PH_TITLE}</b> and <b>${PH_YEAR}</b> for the title you’re viewing, so both arrive pre-filled.</p><p class="warn hidden" id="setup-warn">You’re on a local copy. Simkl needs your published address, so open the live site and use this button there.</p></div></li>
        <li><span class="n">2</span><div><strong>Paste it into Simkl</strong><p>Open Custom Search, add a new link, name it <b>Search Hub</b>, paste the link and save.</p><a class="btn primary" href="https://simkl.com/settings/custom-search/" target="_blank" rel="noopener noreferrer">Open Simkl settings ↗</a></div></li>
        <li><span class="n">3</span><div><strong>Use it from any title</strong><p>On a movie, show or anime page, look for <b>Custom Search</b> under Watch Now (tap More if hidden) and pick Search Hub. In the Simkl app it’s under Search On.</p><a class="btn" id="setup-test" target="_blank" rel="noopener noreferrer">Try a test link ↗</a></div></li>
      </ol>
      <div class="sheet-tip hidden" id="setup-install"><span>Install the app too, so the hub is one tap away.</span><button class="btn" id="setup-install-btn" type="button">Install</button></div>
    </div></div>`;

    closeSetupSheet = function () {
      clearTimeout(setupCloseTimer);
      const b = setupRoot.firstElementChild;
      if (b) {
        b.style.pointerEvents = 'none';
        b.classList.remove('open');
      }
      setupCloseTimer = setTimeout(() => {
        setupRoot.replaceChildren();
        syncModalLock();
        openSetupBtn.focus();
      }, 220);
    };

    openSetupBtn.addEventListener('click', () => {
      clearTimeout(setupCloseTimer);
      try { localStorage.setItem(SETUP_KEY, '1'); } catch (e) {}
      openSetupBtn.classList.remove('fresh');
      setupRoot.innerHTML = TPL;
      const back = setupRoot.firstElementChild;
      const q = sel => setupRoot.querySelector(sel);
      q('#setup-url').textContent = link();
      q('#setup-test').href = hubBase() + '?title=Interstellar&year=2014';
      if (local) q('#setup-warn').classList.remove('hidden');
      if (canInstall()) q('#setup-install').classList.remove('hidden');
      bindBackdropClose(back, closeSetupSheet);
      back.addEventListener('click', async e => {
        const t = e.target;
        if (t.closest('.sheet-x')) { closeSetupSheet(); return; }
        if (t.closest('#setup-copy')) {
          const text = link();
          try {
            await copyText(text);
            toast('Link copied. Paste it into Simkl.');
          } catch (err) {
            showClipboardDialog(text, 'Copy the link below, then paste it into Simkl.');
          }
          return;
        }
        if (t.closest('#setup-install-btn')) {
          closeSetupSheet();
          setTimeout(() => openPwaSheet(), 240);
        }
      });
      syncModalLock();
      requestAnimationFrame(() => {
        back.classList.add('open');
        q('.sheet-x').focus();
      });
    });
  }

  return {
    closeDialog,
    showClipboardDialog,
    showCopyHandoffSheet,
    closeSetupSheet,
    closePwaSheet
  };
}

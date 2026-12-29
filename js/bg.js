// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/simkl-search-hub
export function initBackground(canvas, containers = []) {
  const noop = { pulseAmbilight: () => {} };
  if (!canvas || !canvas.getContext) return noop;
  const ctx = canvas.getContext('2d');
  if (!ctx) return noop;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const IDLE_A = [124, 142, 255]; // #7c8eff cinema indigo
  const IDLE_B = [232, 190, 106]; // #e8be6a warm gold
  const TINTS = [
    [123, 227, 255], // #7be3ff
    [183, 195, 255], // #b7c3ff
    [255, 211, 107], // #ffd36b
    [230, 83, 112]   // #e65370 (rare ~12%)
  ];

  // Pre-rendered 64x64 soft optical bokeh sprites (zero per-frame allocations)
  const bokehSprites = TINTS.map(([r, g, b]) => {
    const s = document.createElement('canvas');
    s.width = 64;
    s.height = 64;
    const sc = s.getContext('2d');
    const grad = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.85)');
    grad.addColorStop(0.38, 'rgba(' + r + ',' + g + ',' + b + ',0.34)');
    grad.addColorStop(0.72, 'rgba(' + r + ',' + g + ',' + b + ',0.08)');
    grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    sc.fillStyle = grad;
    sc.fillRect(0, 0, 64, 64);
    return s;
  });

  function parseHex(hex) {
    if (!hex) return null;
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ];
    }
    if (clean.length !== 6) return null;
    const n = parseInt(clean, 16);
    if (Number.isNaN(n)) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  let w = 0;
  let h = 0;
  let activeCount = 32;
  let rafId = 0;
  let lastTime = 0;

  // Pre-allocated pool of 32 soft bokeh orbs (20 active < 600px, 32 active >= 600px)
  // Two depth layers: ~40% large distant orbs, ~60% mid/near orbs
  const MAX_ORBS = 32;
  const orbs = new Array(MAX_ORBS);
  for (let i = 0; i < MAX_ORBS; i++) {
    const distant = (i % 5) < 2;
    const r = distant ? 7 + Math.random() * 8 : 2.8 + Math.random() * 3.4;
    const vy = distant ? -(0.15 + Math.random() * 0.19) : -(0.32 + Math.random() * 0.30);
    const baseAlpha = distant ? 0.10 + Math.random() * 0.12 : 0.24 + Math.random() * 0.20;
    const roll = Math.random();
    const tintIdx = roll < 0.30 ? 0 : (roll < 0.64 ? 1 : (roll < 0.88 ? 2 : 3));
    orbs[i] = {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vy,
      r,
      size: r * 2.8,
      tintIdx,
      baseAlpha,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0006 + Math.random() * 0.0012,
      swaySpeed: 0.00028 + Math.random() * 0.00042,
      swayAmp: distant ? 10 + Math.random() * 14 : 6 + Math.random() * 11
    };
  }

  // Current and target RGB for two soft off-center Ambilight washes
  let curAr = IDLE_A[0], curAg = IDLE_A[1], curAb = IDLE_A[2], curAa = 0.17;
  let curBr = IDLE_B[0], curBg = IDLE_B[1], curBb = IDLE_B[2], curBa = 0.14;
  let tgtAr = IDLE_A[0], tgtAg = IDLE_A[1], tgtAb = IDLE_A[2], tgtAa = 0.17;
  let tgtBr = IDLE_B[0], tgtBg = IDLE_B[1], tgtBb = IDLE_B[2], tgtBa = 0.14;
  let pulse = 0;
  let pulseR = 255, pulseG = 211, pulseB = 107;

  function setIdle() {
    tgtAr = IDLE_A[0]; tgtAg = IDLE_A[1]; tgtAb = IDLE_A[2]; tgtAa = 0.17;
    tgtBr = IDLE_B[0]; tgtBg = IDLE_B[1]; tgtBb = IDLE_B[2]; tgtBa = 0.14;
  }

  function setAccent(hex) {
    const rgb = parseHex(hex);
    if (!rgb) { setIdle(); return; }
    tgtAr = rgb[0]; tgtAg = rgb[1]; tgtAb = rgb[2]; tgtAa = 0.22;
    tgtBr = rgb[0]; tgtBg = rgb[1]; tgtBb = rgb[2]; tgtBa = 0.17;
  }

  function pulseAmbilight(hex) {
    const rgb = parseHex(hex) || [255, 211, 107];
    pulseR = rgb[0]; pulseG = rgb[1]; pulseB = rgb[2];
    pulse = 1;
  }

  function resize() {
    const prevW = w;
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    activeCount = w < 600 ? 20 : 32;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (prevW && w !== prevW) {
      const sx = w / prevW;
      for (let i = 0; i < MAX_ORBS; i++) {
        orbs[i].x = Math.max(0, Math.min(w, orbs[i].x * sx));
      }
    }
  }

  function drawGlow(cx, cy, radius, r, g, b, alpha) {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + alpha.toFixed(4) + ')');
    grad.addColorStop(0.5, 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',' + (alpha * 0.34).toFixed(4) + ')');
    grad.addColorStop(1, 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ',0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function frame(now) {
    rafId = 0;
    if (reduced.matches || document.hidden) return;
    const dt = lastTime ? Math.min(3, (now - lastTime) / 16.667) : 1;
    lastTime = now;
    const k = 1 - Math.pow(1 - 0.045, dt);

    curAr += (tgtAr - curAr) * k;
    curAg += (tgtAg - curAg) * k;
    curAb += (tgtAb - curAb) * k;
    curAa += (tgtAa - curAa) * k;
    curBr += (tgtBr - curBr) * k;
    curBg += (tgtBg - curBg) * k;
    curBb += (tgtBb - curBb) * k;
    curBa += (tgtBa - curBa) * k;

    let ar = curAr, ag = curAg, ab = curAb, aa = curAa;
    let br = curBr, bg = curBg, bb = curBb, ba = curBa;
    if (pulse > 0.005) {
      const pMix = pulse * 0.65;
      ar += (pulseR - ar) * pMix; ag += (pulseG - ag) * pMix; ab += (pulseB - ab) * pMix;
      br += (pulseR - br) * pMix; bg += (pulseG - bg) * pMix; bb += (pulseB - bb) * pMix;
      aa += pulse * 0.12;
      ba += pulse * 0.09;
      pulse *= Math.pow(0.94, dt);
    } else {
      pulse = 0;
    }

    ctx.clearRect(0, 0, w, h);

    // Two soft off-center glows kept fading cleanly to #000000 at outer edges
    const radA = Math.min(Math.max(w * 0.46, 260), 620);
    const radB = Math.min(Math.max(w * 0.40, 220), 520);
    drawGlow(w * 0.28, Math.min(h * 0.24, 280), radA, ar, ag, ab, aa);
    drawGlow(w * 0.72, Math.min(h * 0.36, 380), radB, br, bg, bb, ba);

    // Soft cinema bokeh orbs drawn exclusively via pre-rendered sprites
    for (let i = 0; i < activeCount; i++) {
      const o = orbs[i];
      o.y += o.vy * dt;
      if (o.y < -o.size) {
        o.y = h + o.size;
        o.x = Math.random() * w;
      }
      const drawX = o.x + Math.sin(now * o.swaySpeed + o.phase) * o.swayAmp;
      const twinkle = 0.5 + 0.5 * Math.sin(now * o.speed + o.phase);
      ctx.globalAlpha = Math.min(1, o.baseAlpha * (0.55 + 0.45 * twinkle));
      ctx.drawImage(bokehSprites[o.tintIdx], drawX - o.size * 0.5, o.y - o.size * 0.5, o.size, o.size);
    }
    ctx.globalAlpha = 1;

    rafId = requestAnimationFrame(frame);
  }

  function syncLoop() {
    if (reduced.matches || document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      lastTime = 0;
      if (reduced.matches) ctx.clearRect(0, 0, w, h);
      return;
    }
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  function bindAmb(container) {
    if (!container) return;
    container.addEventListener('pointerover', e => {
      if (e.pointerType === 'touch') return;
      const tile = e.target.closest && e.target.closest('.tile');
      if (tile) setAccent(tile.style.getPropertyValue('--accent'));
    });
    container.addEventListener('pointerout', e => {
      if (e.pointerType === 'touch') return;
      const from = e.target.closest && e.target.closest('.tile');
      if (!from) return;
      const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.tile');
      if (to && container.contains(to)) return;
      setIdle();
    });
    container.addEventListener('focusin', e => {
      const tile = e.target.closest && e.target.closest('.tile');
      if (tile) setAccent(tile.style.getPropertyValue('--accent'));
    });
    container.addEventListener('focusout', e => {
      const from = e.target.closest && e.target.closest('.tile');
      if (!from) return;
      const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.tile');
      if (to && container.contains(to)) return;
      setIdle();
    });
  }

  resize();
  containers.forEach(bindAmb);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', syncLoop);
  window.addEventListener('pageshow', syncLoop);
  if (reduced.addEventListener) reduced.addEventListener('change', syncLoop);
  else if (reduced.addListener) reduced.addListener(syncLoop);
  syncLoop();

  return { pulseAmbilight };
}

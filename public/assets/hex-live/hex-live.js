// #HEX live block, round 3 (Opus 5.5, 2026-12-13): the colour wheel of the system Colors panel alone, at its natural size,
// his word 2026-12-13 09:50 («просто кружочек… в натуральную величину», no crosshair, no panel, no line under it).
// #HEX's one function (~/.local/share/hex/main.swift): Apple's own colour sampler (NSColorSampler, drawn by the system process
// ColorSampler); a click copies the colour at the loupe's centre as #RRGGBB (sRGB, 8 bits, upper case); Esc closes the loupe
// and copies nothing. The click is the button's release: a press only holds the loupe (measured in a macOS 27.2 test machine).
// The wheel: AppKit's own image, NSColorPickerWheelView's _wheelImage (an NSCustomImageRep of 412 x 412 pt, drawn at 2x into
// 824 x 824 device px, untagged = device values, brightness 1), read out of the view off screen on macOS 27.2.1
// (~/.local/share/side-1213/hex3/tools/wheeldump.swift); its 530 740 opaque pixels equal round 2's screen capture of the real
// panel within 1 level, its antialiased rim (3 988 px) composited over the panel's grey equals the screen within 2. The
// wheel is drawn in device values, so on his P3 screen its numbers are Display P3: the canvases are display-p3 and the copy
// converts to sRGB as #HEX does (main.swift:52-56). The page is black (#000), so what the visitor sees, and the loupe
// reads, is the wheel over black. One scale k (column / 412, ≤ 1): 1 on a desktop, the whole wheel fitted to a phone's column.
// The pointer: over the wheel the loupe shows at once (no keys: his word 2026-12-13 09:15, «наведя мышку, сразу появляется»);
// a press holds it, the release copies, the loupe hides (measured) and comes back after a pause. Past the wheel's edge is
// the page: the loupe hides there, as the sampler does not exist outside the block. A finger is the pointer while it touches.
(() => {
  'use strict';
  const D = 2;   // device px per pt on his Mac
  // Apple's loupe, measured in a macOS 27.2 test machine at 2x (~/HHM/agents/skills/live-blocks/reference.md, «NSColorSampler's
  // loupe»; tools in ~/.local/share/live-blocks/hex/vm-2026-12-13/tools). Lengths in device px of his Mac (2 per pt).
  const LOUPE = {
    half: 76,          // pt: the loupe's window is 151 x 151 pt around the disc's centre (canvas 152 pt)
    R: 120.71,         // the disc (the sampled colour) to here
    wOut: 93.94,       // the contrast circle from wIn to wOut
    wIn: 87.89,        // the magnified pixels are clipped to here
    cell: 21,          // one screen device pixel = 21 px, the centre one at (-0.5, +0.5) px from the disc's centre
    line: 2, lineA: 0.6,   // grid: 2 px lines straddling each cell edge, the contrast colour at 0.6 (crossings 0.84: two layers)
    sq: { x0: -14, y0: -13, w: 27, r: 7.25, hx0: -8, hy0: -7, hw: 15, hr: 1.25 },   // the centre cell's frame and its hole
    shadow: { R: 122, sigma: 8.5, a: 0.627 },          // a black disc blurred by a Gaussian, no offset (fit rms 0.002)
    // the contrast colour (circle, frame, grid): grey 146 over a light centre pixel, else white. Light = luminance of the
    // linearised sRGB with the display's D50 weights > 0.5222 (848 colours: 0 errors; Rec. 709 weights make 2)
    lum: [0.2225, 0.7169, 0.0606], lumCut: 0.5222, light: 146, dark: 255,
    // show: the first frame ~1 frame after the press at scale 0.982, opacity 0.986, both to 1 over 70 ms (13 runs)
    show: { s0: 0.982, a0: 0.986, ms: 70 },
    // hide (Esc down; the mouse's UP, a down only holds): opacity by this table (ms from the event, 10 click + 1 Esc runs),
    // a Gaussian blur growing 0.127 px per ms, scale to 0.98; gone at 159 ms (median, 151-169)
    hide: { t: [0, 5, 15, 31, 47, 63, 86, 101, 116, 132, 147, 159], a: [1, 1, 0.80, 0.533, 0.327, 0.193, 0.109, 0.061, 0.033, 0.018, 0.011, 0],
      blurPerMs: 0.127, s1: 0.98 },
  };
  // After a pick (or Esc) the loupe stays away GAP ms from the event, then comes back under the pointer if a mouse is still
  // over the wheel. Not a measured number: on a Mac this pause is the time a person takes to call the sampler again. 1 s, so
  // the hide (159 ms) is seen whole and the arrow shows for a moment, the sign that the pick happened (macOS gives no other);
  // he kept it on 2026-12-13.
  const GAP = 1000;
  const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
  const hex2 = (v) => v.toString(16).toUpperCase().padStart(2, '0');

  // o: { host, N (the wheel's side, pt), src (its image, device px, alpha), ready() }
  function create(o) {
    const N = o.N, R = N / 2;
    const scene = el('div', 'hx-scene', o.host), stage = el('div', 'hx-stage', scene);
    stage.style.width = stage.style.height = N + 'px';
    const base = el('canvas', 'hx-base', stage); base.width = base.height = N * D;
    base.style.width = base.style.height = N + 'px';
    // the pointer's region: the disc itself (clip-path shapes hit testing too), a transparent layer over the canvas, so the
    // corners of the square are the page (a finger there scrolls) and the wheel's own pixels are never clipped
    const scr = el('div', 'hx-screen', stage); scr.style.width = scr.style.height = N + 'px';
    const bctx = base.getContext('2d', { willReadFrequently: true, colorSpace: 'display-p3' });
    const P3 = !!(bctx.getContextAttributes && bctx.getContextAttributes().colorSpace === 'display-p3');
    const lc = el('canvas', 'hx-loupe', document.body); lc.setAttribute('aria-hidden', 'true');
    const lctx = lc.getContext('2d', P3 ? { colorSpace: 'display-p3' } : undefined);

    const st = { open: false, picks: 0, cancels: 0, copied: [], k: 1, x: 0, y: 0, px: 0, py: 0, hex: null, ready: false };
    let data = null;   // the wheel over the black page at device px (what the visitor sees), read by the loupe
    const compose = (img) => {
      bctx.clearRect(0, 0, base.width, base.height); bctx.drawImage(img, 0, 0);
      data = (P3 ? bctx.getImageData(0, 0, base.width, base.height, { colorSpace: 'display-p3' }) : bctx.getImageData(0, 0, base.width, base.height)).data;
      for (let i = 0; i < data.length; i += 4) { const a = data[i + 3]; if (a !== 255) { for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] * a / 255); data[i + 3] = 255; } }
    };
    const pix = (x, y) => {
      if (!data || x < 0 || y < 0 || x >= base.width || y >= base.height) return [0, 0, 0];   // beyond the square: the black page
      const i = (y * base.width + x) * 4; return [data[i], data[i + 1], data[i + 2]];
    };

    // the canvas on whole device pixels: one canvas pixel per device pixel where k = 1 (a fraction would resample it, and the
    // loupe would read pixels the visitor does not see)
    const fit = () => {
      const k = st.k = Math.min(1, (o.host.clientWidth || N) / N);
      scene.style.width = scene.style.height = N * k + 'px';
      stage.style.transform = '';
      const dpr = window.devicePixelRatio || 1, r = scene.getBoundingClientRect();
      const sx = (Math.round((r.left + scrollX) * dpr) - (r.left + scrollX) * dpr) / dpr, sy = (Math.round((r.top + scrollY) * dpr) - (r.top + scrollY) * dpr) / dpr;
      stage.style.transform = `translate(${sx}px, ${sy}px)` + (k < 1 ? ` scale(${k})` : '');
      if (st.open) draw();
    };
    fit(); addEventListener('resize', fit); addEventListener('load', fit);
    if (window.ResizeObserver) { let raf = 0; new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }).observe(o.host); }

    let cx = -1, cy = -1;   // last pointer in the viewport
    const toPt = (x, y) => { const r = scr.getBoundingClientRect(); return [(x - r.left) / st.k, (y - r.top) / st.k]; };
    // over the wheel = inside its disc (r = 206 pt, where AppKit's rim is half covered), as the hit shape is
    const inside = (x, y) => { const [u, v] = toPt(x, y); return (u - R) * (u - R) + (v - R) * (v - R) < R * R; };
    // Apple's snapping (measured, 64 sub-point positions): in the screen's bottom-left coordinates the pointer goes to the
    // nearest device-pixel corner (half up); the sampled pixel is the one above-right of that corner; the disc's centre is that
    // corner rounded to a whole point (half up). The square's bottom stands for the screen's.
    const setPt = (x, y) => {
      st.x = Math.max(0, Math.min(N - 1 / D, x)); st.y = Math.max(0, Math.min(N - 1 / D, y));
      const X2 = Math.floor(D * st.x + 0.5), Y2 = Math.floor(D * (N - st.y) + 0.5);
      st.px = Math.min(N * D - 1, X2); st.py = Math.max(0, Math.min(N * D - 1, N * D - 1 - Y2));
      st.dx = Math.floor(X2 / D + 0.5); st.dy = N - Math.floor(Y2 / D + 0.5);
    };

    let anim = { s: 1, a: 1, blur: 0 }, raf = 0;
    const place = () => {
      const k = st.k, h = LOUPE.half, r = scr.getBoundingClientRect();
      lc.style.transform = `translate(${r.left + (st.dx - h) * k}px, ${r.top + (st.dy - h) * k}px) scale(${k})` +
        (anim.s !== 1 ? ` translate(${h}px, ${h}px) scale(${anim.s}) translate(${-h}px, ${-h}px)` : '');
      lc.style.opacity = anim.a === 1 ? '' : String(anim.a);
      lc.style.filter = anim.blur ? `blur(${anim.blur / D}px)` : '';
    };
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const enc = (v) => v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    // a screen pixel as linear sRGB: P3 numbers through the standard P3 -> sRGB matrix (both D65), unclamped (extendedSRGB)
    const linS = (r, g, b) => { if (!P3) return [lin(r), lin(g), lin(b)]; const R1 = lin(r), G = lin(g), B = lin(b);
      return [1.2249401 * R1 - 0.2249404 * G, -0.0420569 * R1 + 1.0420571 * G, -0.0196376 * R1 - 0.0786361 * G + 1.0982735 * B]; };
    // #RRGGBB as #HEX writes it: sRGB, each channel clamped, rounded, upper case (main.swift:52-56)
    const toHex = (r, g, b) => '#' + linS(r, g, b).map((v) => hex2(Math.round(255 * enc(Math.min(1, Math.max(0, v)))))).join('');
    const col = (r, g, b) => P3 ? `color(display-p3 ${r / 255} ${g / 255} ${b / 255})` : `rgb(${r},${g},${b})`;
    function draw() {
      const L = LOUPE, k = st.k, dpr = window.devicePixelRatio || 1, u = k * dpr / D, h = L.half, C = h * D;
      const size = Math.ceil(2 * h * k * dpr);
      if (lc.width !== size) { lc.width = size; lc.height = size; }
      lc.style.width = lc.style.height = 2 * h + 'px';
      place();
      const c = lctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, size, size); c.setTransform(u, 0, 0, u, 0, 0);
      const [R0, G0, B0] = pix(st.px, st.py); st.hex = toHex(R0, G0, B0); st.raw = [R0, G0, B0];
      const ls = linS(R0, G0, B0).map((v) => Math.min(1, Math.max(0, v)));
      const Y = L.lum[0] * ls[0] + L.lum[1] * ls[1] + L.lum[2] * ls[2], q = Y > L.lumCut ? L.light : L.dark, con = `rgb(${q},${q},${q})`;
      // the shadow alone (its disc drawn off the canvas, the shadow brought back by the offset; canvas blur = 2 sigma)
      c.save(); c.shadowColor = `rgba(0,0,0,${L.shadow.a})`; c.shadowBlur = 2 * L.shadow.sigma * u; c.shadowOffsetX = 4 * C * u;
      c.fillStyle = '#000'; c.beginPath(); c.arc(C - 4 * C, C, L.shadow.R, 0, 2 * Math.PI); c.fill(); c.restore();
      // the disc in the sampled colour
      c.fillStyle = col(R0, G0, B0); c.beginPath(); c.arc(C, C, L.R, 0, 2 * Math.PI); c.fill();
      // the magnified device pixels: the centre one = the sampled pixel, centred at (-0.5, +0.5) px
      const ox = C - 0.5 - L.cell / 2, oy = C + 0.5 - L.cell / 2, n = Math.ceil(L.wIn / L.cell) + 1;
      c.save(); c.beginPath(); c.arc(C, C, L.wIn, 0, 2 * Math.PI); c.clip();
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const [R1, G1, B1] = pix(st.px + i, st.py + j); c.fillStyle = col(R1, G1, B1);
        c.fillRect(ox + i * L.cell, oy + j * L.cell, L.cell, L.cell);
      }
      // the grid: vertical lines in one layer, horizontal in another (where they cross the colour is laid twice, as measured)
      c.fillStyle = con; c.globalAlpha = L.lineA; const lw = L.line, span = (2 * n + 2) * L.cell;
      c.beginPath(); for (let i = -n; i <= n + 1; i++) c.rect(ox + i * L.cell - lw / 2, C - span / 2, lw, span); c.fill();
      c.beginPath(); for (let j = -n; j <= n + 1; j++) c.rect(C - span / 2, oy + j * L.cell - lw / 2, span, lw); c.fill();
      c.globalAlpha = 1; c.restore();
      // the contrast circle
      c.fillStyle = con; c.beginPath(); c.arc(C, C, L.wOut, 0, 2 * Math.PI); c.arc(C, C, L.wIn, 0, 2 * Math.PI, true); c.fill();
      // the centre cell's frame
      const Q = L.sq, rr = (x, y, w, r) => { if (c.roundRect) c.roundRect(x, y, w, w, r); else c.rect(x, y, w, w); };
      c.beginPath(); rr(C + Q.x0, C + Q.y0, Q.w, Q.r); rr(C + Q.hx0, C + Q.hy0, Q.hw, Q.hr); c.fill('evenodd');
    }
    const tab = (T, A, t) => { if (t <= T[0]) return A[0]; for (let i = 1; i < T.length; i++) if (t <= T[i]) return A[i - 1] + (A[i] - A[i - 1]) * (t - T[i - 1]) / (T[i] - T[i - 1]); return A[A.length - 1]; };
    let phase = null, t0 = 0;   // 'show' | 'hide' | null
    const now = () => performance.now();
    const tick = () => {
      raf = 0; const L = LOUPE, t = now() - t0;
      if (phase === 'show') {
        const f = Math.min(1, t / L.show.ms); anim = { s: L.show.s0 + (1 - L.show.s0) * f, a: L.show.a0 + (1 - L.show.a0) * f, blur: 0 };
        if (f >= 1) { phase = null; anim = { s: 1, a: 1, blur: 0 }; }
      } else if (phase === 'hide') {
        const H = L.hide, end = H.t[H.t.length - 1];
        if (t >= end) { phase = null; anim = { s: 1, a: 1, blur: 0 }; lc.classList.remove('on'); place(); return; }
        anim = { s: 1 + (H.s1 - 1) * t / end, a: tab(H.t, H.a, t), blur: H.blurPerMs * t };
      } else return;
      place(); raf = requestAnimationFrame(tick);
    };
    const run = (ph) => { phase = ph; t0 = now(); if (!raf) raf = requestAnimationFrame(tick); tick(); };
    st.anim = () => ({ phase, s: anim.s, a: anim.a, blur: anim.blur });

    const close = () => { st.open = false; run('hide'); scr.style.cursor = ''; };
    let gapT = 0, hoverIn = false, hold = null;   // the pause after a pick or Esc; whether a mouse is over the wheel; the held pointer
    function pause() {
      clearTimeout(gapT);
      gapT = setTimeout(() => { gapT = 0; if (hoverIn && !st.open && cx >= 0 && inside(cx, cy)) showAt(); }, GAP);
    }
    // the loupe appears in the frame the pointer is over the wheel (the sampler's show motion, 70 ms)
    function showAt() {
      if (st.open || gapT || !data) return;
      st.open = true;
      const [x, y] = toPt(cx, cy); setPt(x, y); run('show'); draw(); lc.classList.add('on'); scr.style.cursor = 'none';
    }
    const pick = () => {
      if (!st.open) return;
      const hx = st.hex; st.picks++; close(); pause();
      st.copied.push(hx);
      // the copy itself: the visitor's clipboard, as #HEX writes the pasteboard (clearContents, setString)
      const fallback = () => { const t = el('textarea', 'hx-clip', document.body); t.value = hx; t.select();
        try { document.execCommand('copy'); } catch (_) {} t.remove(); };
      try { const p = navigator.clipboard && navigator.clipboard.writeText(hx); if (p && p.catch) p.catch(fallback); else if (!p) fallback(); } catch (_) { fallback(); }
    };
    const cancel = () => { if (!st.open) return; st.cancels++; close(); pause(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.open) { e.preventDefault(); cancel(); } }, true);

    // Mouse: over the wheel the loupe shows; a press holds it and it follows a drag; the release over the wheel picks; past the
    // edge it hides as Esc does (no copy). Finger: no hover exists, so the finger is the pointer while it touches: down shows
    // the loupe under it, a drag moves it, lifting picks; a touch is never held back by the pause.
    const at = (e) => { cx = e.clientX; cy = e.clientY; };
    const follow = () => { const [x, y] = toPt(cx, cy); setPt(x, y); draw(); };
    scr.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; at(e); hoverIn = inside(cx, cy); if (hoverIn) showAt(); });
    scr.addEventListener('pointermove', (e) => {
      at(e); const inn = inside(cx, cy); if (e.pointerType === 'mouse') hoverIn = inn;
      if (!inn) { if (st.open) close(); return; }
      if (e.pointerType === 'mouse' && !st.open) showAt();
      if (st.open) follow();
    });
    scr.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && hold === null) { hoverIn = false; if (st.open) close(); } });
    scr.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (e.button !== 0 || hold !== null) return; at(e); hold = e.pointerId;
      try { scr.setPointerCapture(hold); } catch (_) {}
      if (e.pointerType !== 'mouse') { clearTimeout(gapT); gapT = 0; if (inside(cx, cy)) showAt(); } else hoverIn = inside(cx, cy);
      if (st.open) follow();
    });
    const upH = (e) => {
      if (e.pointerId !== hold) return; hold = null; at(e);
      const inn = inside(cx, cy);
      if (e.type === 'pointerup' && st.open && inn) { follow(); pick(); }
      else if (st.open && (e.pointerType !== 'mouse' || !inn)) close();
      if (e.pointerType !== 'mouse' || !inn) hoverIn = false;
    };
    scr.addEventListener('pointerup', upH); scr.addEventListener('pointercancel', upH);
    scr.addEventListener('contextmenu', (e) => e.preventDefault());
    scr.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    // the page scrolls under a resting mouse (the wheel is the page's): the loupe follows the wheel's pixels or hides past it
    addEventListener('scroll', () => {
      if (!st.open) return;
      if (!inside(cx, cy) && hold === null) { hoverIn = false; close(); return; }
      follow();
    }, { passive: true });

    const img = new Image(); img.decoding = 'sync';
    img.onload = () => { compose(img); st.ready = true; if (o.ready) o.ready(); };
    img.src = o.src;
    Object.assign(st, { toHex, pix, setPt, draw, pick, cancel, showAt, P3, lc, scr, base, gap: () => !!gapT });
    return st;
  }

  const go = () => {
    for (const host of document.querySelectorAll('[data-hex-live]')) (window.hexLive = window.hexLive || {}).w =
      create({ host, N: 412, src: '/assets/hex-live/a/wheel.png' });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

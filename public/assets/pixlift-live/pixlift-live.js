// Pixlift, live (round 2, Opus 5.5, 2026-12-02): Daguerre's Boulevard du Temple (1838) alone on the page's black,
// 1 CSS px = 1 pt = 2 of its own pixels, Apple's area crosshair (Pixlift's ⌥⌘7 runs `screencapture -i -s`: capture.swift)
// over it. Drag: the selection and its size; release: the exact pixels of the outline's box at 2x as a PNG named as
// Pixlift names it, onto the visitor's clipboard and saved as a file, as Pixlift does with both settings on. Esc or a
// capture ends the crosshair mode (the system arrow over the plate) and it comes back by itself S.away ms later. Narrower
// than the plate, the whole block is drawn smaller by one uniform scale (the Mac's screen seen smaller): points and
// captures stay the plate's own. Every number: pixlift-spec.js. What it does and why: NOTES.md.
//
// One frame for everything: the crosshair is drawn by the page (the hardware cursor is hidden over the plate), and the
// crosshair, the readout and the selection are all set in the same pointer handler, synchronously, so they move together
// (rec §4: on the Mac they never drift apart). No requestAnimationFrame, no transition anywhere.
(() => {
  'use strict';
  const S = window.PIXLIFT_SPEC;
  const BASE = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  const url = (n) => new URL(n, BASE).href;
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const pad = (n) => String(n).padStart(2, '0');
  const fileName = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}.png`;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // CRC-32 for the pHYs chunk (PNG spec 5.5)
  const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  // The browser's PNG with a pHYs chunk (S.dpi) after IHDR, so the file opens at its size in points, as Pixlift's does.
  async function withDpi(blob) {
    const src = new Uint8Array(await blob.arrayBuffer());
    let at = 8; let hasPhys = false;
    while (at < src.length) {
      const len = new DataView(src.buffer, at).getUint32(0); const type = String.fromCharCode(...src.subarray(at + 4, at + 8));
      if (type === 'pHYs') hasPhys = true;
      at += 12 + len; if (type === 'IHDR') break;
    }
    if (hasPhys) return blob;
    const ppm = Math.round(S.dpi / 0.0254);
    const chunk = new Uint8Array(21); const dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));
    return new Blob([src.subarray(0, at), chunk, src.subarray(at)], { type: 'image/png' });
  }

  // Apple's crosshair at k device px per pt (any DPR), from S.cross: per device px, the model at the px's centre (the
  // disc's table was measured per 2x px centre, so it already holds the 2x px's own antialiasing). RGBA, straight alpha.
  function crossPixels(k) {
    const C = S.cross, n = Math.round(C.size * k), out = new ImageData(n, n), d = out.data;
    const D = C.disc, mid = C.hot + 0.5;   // the middle of the centre square, pt from the image's corner
    const disc = (r) => {
      if (r <= D.r[0]) return [D.a[0], D.p[0]];
      for (let i = 1; i < D.r.length; i++) if (r <= D.r[i]) { const t = (r - D.r[i - 1]) / (D.r[i] - D.r[i - 1]); return [D.a[i - 1] + t * (D.a[i] - D.a[i - 1]), D.p[i - 1] + t * (D.p[i] - D.p[i - 1])]; }
      return [0, 0];
    };
    const inCross = (u, v, half, w) => (Math.abs(u) < w && Math.abs(v) < half) || (Math.abs(v) < w && Math.abs(u) < half);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / k - mid, v = (j + 0.5) / k - mid;
      let a, p;   // alpha and premultiplied grey (0-255)
      if (Math.abs(u) < C.centre.half && Math.abs(v) < C.centre.half) { a = C.centre.a; p = C.centre.grey * a; }
      else if (inCross(u, v, C.bar.half, C.bar.half_w)) { a = C.bar.a; p = C.bar.grey * a; }
      else {
        [a, p] = disc(Math.hypot(u, v));
        if (inCross(u, v, C.halo.half, C.halo.half_w)) { p = a > 0 ? C.haloOverDisc.p0 + C.haloOverDisc.k * p : C.halo.grey * C.halo.a; a = C.halo.a + a * (1 - C.halo.a); }
      }
      const o = (j * n + i) * 4, g = a > 0 ? Math.round(clamp(p / a, 0, 255)) : 0;
      d[o] = d[o + 1] = d[o + 2] = g; d[o + 3] = Math.round(a * 255);
    }
    return out;
  }

  // The canvas round the point that carries the crosshair and the readout, in pt: VIEW.ox, VIEW.oy from its corner to the
  // point's own pt square; wide and tall enough for the crosshair (25 pt) and a 4-digit readout in any quadrant with its
  // shadow (up to ~31 pt each side, ~21 pt above and below); whole pt so the crosshair lands on whole device px at 2x, 3x
  const VIEW = { w: 96, h: 56, ox: 36, oy: 28 };

  class Block {
    constructor(root) {
      this.root = root;
      this.drag = null; this.hoverAt = null; this.last = null; this.captures = 0; this.client = null;
      this.z = 1; this.k = 0; this.off = false; this.inside = false; this.backT = 0;
      const R = S.read, sel = S.sel;
      // the CSS reads these (pixlift-live.css)
      const st = root.style;
      st.setProperty('--pl-fill', `rgba(${sel.fill.join(',')})`);
      st.setProperty('--pl-line', `${sel.line}px`); st.setProperty('--pl-line-color', sel.lineColor);
      st.setProperty('--pl-view-w', `${VIEW.w}px`); st.setProperty('--pl-view-h', `${VIEW.h}px`);

      this.box = el('div', 'pl-box', root);
      const p = this.plate = el('div', 'pl-plate', this.box);
      p.setAttribute('role', 'img');
      p.setAttribute('aria-label', 'Daguerre, Boulevard du Temple, 1838. Drag across it to take a screenshot of the area.');
      const img = this.img = el('img', '', p);
      img.alt = ''; img.draggable = false; img.decoding = 'sync';
      img.width = S.plate.w / S.plate.scale; img.height = S.plate.h / S.plate.scale;
      img.src = url(S.plate.src);
      this.ready = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      this.sel = el('div', 'pl-sel', p); this.sel.hidden = true;
      // the crosshair and the readout: one canvas round the point, drawn in the pointer's handler (fillText is not
      // subject to a browser's minimum font size: his Safari's is 12 px)
      this.view = el('canvas', 'pl-view', p); this.view.hidden = true; this.view.setAttribute('aria-hidden', 'true');
      this.vg = this.view.getContext('2d');
      this.crossBmp = document.createElement('canvas');
      this.vs = null;   // what the canvas shows now: {cross, read, readAt, left, base} (pt), for the checks
      // string widths for the edge flip, off the DOM (no layout per move)
      this.meter = document.createElement('canvas').getContext('2d');
      this.meter.font = `${R.weight} ${R.size}px "Inter Pixlift"`;
      this.widths = new Map();
      this.fit();
      this.bind();
    }

    width(s) { let w = this.widths.get(s); if (w == null) { w = this.meter.measureText(s).width; this.widths.set(s, w); } return w; }

    // The crosshair at the device px it lands on: DPR x the block's scale per pt. Drawn again when either changes (page
    // zoom, another screen, another column width).
    drawCross() {
      const dpr = window.devicePixelRatio || 1, k = dpr * this.z, c = this.crossBmp, n = Math.round(S.cross.size * k);
      if (k === this.k) return;
      c.width = n; c.height = n;
      c.getContext('2d').putImageData(crossPixels(n / S.cross.size), 0, 0);
      this.view.width = Math.round(VIEW.w * k); this.view.height = Math.round(VIEW.h * k);
      this.k = k;
      if (this.vs && !this.view.hidden) this.paint(...this.vs.args);
      if (window.matchMedia && this.dpr !== dpr) {
        this.dpr = dpr;
        const mq = window.matchMedia(`(resolution: ${dpr}dppx)`);
        const again = () => { mq.removeEventListener('change', again); this.drawCross(); };
        mq.addEventListener('change', again);
      }
    }

    // The whole plate, 1 pt = 1 CSS px where the page is wide enough, centred; narrower, the whole block scaled down by
    // one factor to the column (the page's edge each side), so the plate, the crosshair, the readout and the selection
    // keep their proportions and the points stay the plate's. At 1 its corner sits on a whole CSS px so every source
    // pixel lands on its own device pixels at 2x and the crosshair's points are the page's px.
    fit() {
      const page = document.documentElement.clientWidth, P = S.plate;
      const w = P.w / P.scale, h = P.h / P.scale;
      const z = Math.min(1, Math.max(0, page - 2 * S.gutter) / w);
      this.w = w; this.h = h; this.z = z;
      this.box.style.height = h * z + 'px';
      Object.assign(this.plate.style, { width: w + 'px', height: h + 'px', left: '0px', top: '0px', transform: z === 1 ? '' : `scale(${z})` });
      const r = this.box.getBoundingClientRect();
      this.plate.style.left = (Math.round((page - w * z) / 2) - r.left) + 'px';
      this.plate.style.top = (Math.round(r.top) - r.top) + 'px';
      this.origin = null;
      this.drawCross();
    }

    // the plate's corner in client px, kept until a scroll or a resize moves it (no layout read per move)
    org() { if (!this.origin) { const r = this.plate.getBoundingClientRect(); this.origin = [r.left, r.top]; } return this.origin; }
    // the pointer's screen point on the plate: the floor of its pt (client px / the block's scale); null outside
    pt(cx, cy) {
      const [x0, y0] = this.org(), x = Math.floor((cx - x0) / this.z + 1e-3), y = Math.floor((cy - y0) / this.z + 1e-3);   // 1e-3: layout's float noise
      return x >= 0 && y >= 0 && x < this.w && y < this.h ? [x, y] : null;
    }
    // during a drag the point is kept on the plate (the plate is the screen; a Mac's cursor stops at its edge)
    ptClamped(cx, cy) {
      const [x0, y0] = this.org();
      return [clamp(Math.floor((cx - x0) / this.z + 1e-3), 0, this.w - 1), clamp(Math.floor((cy - y0) / this.z + 1e-3), 0, this.h - 1)];
    }

    bind() {
      const p = this.plate;
      const mouse = (e) => e.pointerType !== 'touch';
      p.addEventListener('contextmenu', (e) => e.preventDefault());
      const move = (e) => {
        this.client = [e.clientX, e.clientY, e.pointerType];
        if (!this.drag) this.inside = true;
        if (this.off) return;   // the mode is away: the system arrow, nothing reacts
        if (this.drag) { if (e.pointerId === this.drag.id) this.dragTo(e.clientX, e.clientY); }
        else if (mouse(e)) this.hover(e.clientX, e.clientY);
      };
      // Chromium hands moves over as they come (pointerrawupdate), the others once a frame (pointermove): either way the
      // three parts are set together from the latest point
      if ('onpointerrawupdate' in window) p.addEventListener('pointerrawupdate', move);
      p.addEventListener('pointermove', move);
      p.addEventListener('pointerenter', (e) => {
        this.client = [e.clientX, e.clientY, e.pointerType]; this.inside = true;
        if (!this.drag && !this.off && mouse(e)) this.hover(e.clientX, e.clientY);
      });
      p.addEventListener('pointerleave', (e) => { if (this.drag) return; this.inside = false; if (mouse(e)) this.unhover(); });
      p.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0 || this.drag || this.off) return;
        e.preventDefault();
        this.origin = null;
        const a = this.pt(e.clientX, e.clientY); if (!a) return;
        try { p.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
        this.drag = { id: e.pointerId, a, b: a, moved: false, touch: !mouse(e) };
        if (!this.drag.touch) document.documentElement.classList.add('pl-dragging');   // no arrow outside the plate mid-drag
        this.show(a);   // rec §3: at the press the readout still shows the point; the size comes with the first move
      });
      p.addEventListener('pointerup', (e) => {
        if (!this.drag || e.pointerId !== this.drag.id) return;
        this.dragTo(e.clientX, e.clientY);
        const d = this.drag; this.end();
        try { if (p.hasPointerCapture(d.id)) p.releasePointerCapture(d.id); } catch (_) { /* gone */ }
        this.inside = !!this.pt(e.clientX, e.clientY) && !d.touch;
        if (d.moved) { this.capture(...this.rect(d)); this.away(); }   // a capture ends the mode, as on a Mac (rec §5)
        else if (!d.touch) this.hover(e.clientX, e.clientY); else this.unhover();
      });
      p.addEventListener('pointercancel', (e) => { if (this.drag && e.pointerId === this.drag.id) this.cancel(); });
      p.addEventListener('lostpointercapture', (e) => { if (this.drag && e.pointerId === this.drag.id) this.cancel(); });
      // Esc ends the mode, mid-drag or not (nothing is taken); while it is away Esc does nothing
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || this.off) return;
        if (this.drag) { e.preventDefault(); this.cancel(); }
        this.away();
      }, true);
      const moved = () => { this.origin = null; if (this.client && !this.drag && !this.off && this.client[2] !== 'touch' && !this.view.hidden) this.hover(this.client[0], this.client[1]); };
      window.addEventListener('scroll', moved, { passive: true });
      window.addEventListener('resize', () => { if (this.drag) this.cancel(); this.fit(); this.unhover(); });
      // the page's own layout can still settle after this runs (WebKit once ran it before site.css applied): fit again then
      if (document.readyState !== 'complete') window.addEventListener('load', () => this.fit(), { once: true });
      if (window.ResizeObserver) new ResizeObserver(() => { if (!this.drag) this.fit(); }).observe(document.querySelector('main') || document.body);
    }

    // the outline's box in pt: inclusive (rec §3), anchor's and pointer's points both inside
    rect(d) { return [Math.min(d.a[0], d.b[0]), Math.min(d.a[1], d.b[1]), Math.abs(d.b[0] - d.a[0]) + 1, Math.abs(d.b[1] - d.a[1]) + 1]; }

    // The crosshair on the point (its centre square IS the point: rec §1) and the readout's two lines beside it, in the
    // quadrant away from the anchor (rec §2), into the one canvas at the point; the canvas moves by whole pt (transform),
    // its pixels are DPR x scale per pt. cross false: the readout alone (a finger).
    paint(x, y, cross, t1, t2, right, below) {
      const R = S.read, k = this.k, g = this.vg, c = this.view;
      const wd = Math.max(this.width(t1), this.width(t2)), cx = x + 0.5, cy = y + 0.5;   // the centre edge
      const penR = cx + R.penX, endL = cx + R.inkR + R.rsb * R.size;   // left side: the advance's end, so the ink ends at inkR
      if (right && penR + wd > this.w) right = false; else if (!right && endL - wd < 0) right = true;   // unmeasured: edges
      const asc = R.size, desc = R.size * 0.3;   // enough of a line's height to keep it on the plate
      if (below && cy + R.below[1] + desc > this.h) below = false; else if (!below && cy + R.above[0] - asc < 0) below = true;
      const [b1, b2] = below ? R.below : R.above;
      c.style.transform = `translate(${x - VIEW.ox}px,${y - VIEW.oy}px)`;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      if (cross) g.drawImage(this.crossBmp, Math.round((VIEW.ox - S.cross.hot) * k), Math.round((VIEW.oy - S.cross.hot) * k));
      // the text at its own 9.2 px in pt units, the canvas scaled to device px (so Inter's opsz is what 9.2 px gives)
      g.setTransform(k, 0, 0, k, 0, 0);
      g.font = `${R.weight} ${R.size}px "Inter Pixlift"`; g.textBaseline = 'alphabetic'; g.textAlign = right ? 'left' : 'right';
      const ax = (right ? penR : endL) - x + VIEW.ox, ay = VIEW.oy + 0.5;   // the pen (right) or the advance's end (left)
      g.fillStyle = `rgba(255,255,255,${R.shadow.a})`;   // the shadow: the same glyphs +1 pt right and down, under the text
      g.fillText(t1, ax + R.shadow.dx, ay + b1 + R.shadow.dy); g.fillText(t2, ax + R.shadow.dx, ay + b2 + R.shadow.dy);
      g.fillStyle = R.color; g.fillText(t1, ax, ay + b1); g.fillText(t2, ax, ay + b2);
      c.hidden = false;
      this.vs = { cross: cross ? [x - S.cross.hot, y - S.cross.hot] : null, read: [t1, t2], readAt: [right ? penR : endL, cy], left: !right, base: [b1, b2],
        args: [x, y, cross, t1, t2, right, below] };
    }
    clearView() { this.view.hidden = true; this.vs = null; }

    // before a press: the pointer's point, counted from the plate's corner (rec §2: from the screen's), right and below
    hover(cx, cy) {
      const q = this.pt(cx, cy);
      if (!q) { this.unhover(); return; }
      this.hoverAt = q;
      this.paint(q[0], q[1], true, String(q[0]), String(q[1]), true, true);
    }
    unhover() { this.hoverAt = null; this.clearView(); }

    // The mode ends (Esc, a capture): the drawn crosshair and the readout go in this handler, the system arrow shows over
    // the plate (.pl-away), presses do nothing; S.away ms later it is back by itself, the crosshair at the pointer in
    // that same handler when the pointer is over the plate.
    away() {
      this.off = true; this.unhover();
      this.plate.classList.add('pl-away');
      clearTimeout(this.backT);
      this.backT = setTimeout(() => this.back(), S.away);
    }
    back() {
      this.off = false; this.plate.classList.remove('pl-away');
      if (this.inside && this.client && this.client[2] !== 'touch') this.hover(this.client[0], this.client[1]);
    }

    dragTo(cx, cy) {
      const d = this.drag, b = this.ptClamped(cx, cy);
      d.b = b;
      if (!d.moved && (b[0] !== d.a[0] || b[1] !== d.a[1])) d.moved = true;   // a drag begins when the point changes
      this.show(b);
    }

    // the drag's state, all three parts at once
    show(b) {
      const d = this.drag;
      if (!d.moved) { this.sel.hidden = true; this.paint(b[0], b[1], !d.touch, String(b[0]), String(b[1]), true, true); return; }
      const [x, y, w, h] = this.rect(d), s = this.sel.style;
      s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; s.height = h + 'px';
      this.sel.hidden = false;
      this.paint(b[0], b[1], !d.touch, String(w), String(h), b[0] >= d.a[0], b[1] >= d.a[1]);
    }

    end() {
      this.drag = null; this.sel.hidden = true; this.clearView();
      document.documentElement.classList.remove('pl-dragging');
    }
    cancel() {
      const d = this.drag; if (!d) return;
      this.end();
      try { if (this.plate.hasPointerCapture(d.id)) this.plate.releasePointerCapture(d.id); } catch (_) { /* gone */ }
      if (!d.touch && this.client && !this.off) this.hover(this.client[0], this.client[1]); else this.unhover();
    }

    // The capture: the plate's own pixels under the outline's box, 2 per pt, no resampling. The clipboard write is made
    // here, inside the release (the browser's rule), with a promise for the PNG; the file is saved when the PNG is ready.
    capture(x, y, w, h) {
      const k = S.plate.scale, name = fileName(new Date());
      const sx = x * k, sy = y * k, sw = w * k, sh = h * k;
      this.last = { name, rect: [sx, sy, sw, sh], pt: [x, y, w, h] };
      const png = this.ready.then(() => new Promise((res, rej) => {
        const c = document.createElement('canvas'); c.width = sw; c.height = sh;
        const g = c.getContext('2d', { alpha: false });
        g.imageSmoothingEnabled = false;
        g.drawImage(this.img, sx, sy, sw, sh, 0, 0, sw, sh);
        c.toBlob((b) => (b ? res(b) : rej(new Error('no PNG'))), 'image/png');
      })).then(withDpi);
      const cb = navigator.clipboard;
      if (cb && cb.write && typeof ClipboardItem === 'function') {
        try { cb.write([new ClipboardItem({ 'image/png': png })]).catch(() => {}); } catch (_) { /* refused: the file still goes */ }
      }
      png.then((b) => {
        const a = document.createElement('a'); const href = URL.createObjectURL(b);
        a.href = href; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 60000);
        this.captures++;
      }).catch(() => {});
    }
  }

  const start = () => { window.pixliftLive = [...document.querySelectorAll('[data-pixlift-live]')].map((r) => new Block(r)); };
  if (document.fonts && document.fonts.load) document.fonts.load(`${S.read.weight} ${S.read.size}px "Inter Pixlift"`).then(start, start); else start();
})();

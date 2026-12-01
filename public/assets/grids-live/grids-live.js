// Grids, live: the Grids status item and its real menu; choosing a mode draws that grid exactly as the app does.
// The browser window is the screen ([data-grids-live]: his pick 2026-12-01 of two variants, «вся страница»): the item at
// its top right, the grid over all of it, fixed and click-through like the app's window. Opus 5.5, 2026-12-01.
//
// Two departures from macOS, his word 2026-12-01, so a visitor sees it: the item and its menu are drawn 2x as one picture
// (every proportion kept: SPEC is in the Mac's pt, the .gl-ui layer is scaled by SCALE); the grid and its badges stay
// 1 pt = 1 CSS px, as they are the screen's. And the item sits where the clock would be, at the right end of the bar.
//
// Every number lives in SPEC once, with its source:
//   rec  = his recording of the real Grids menu, 2026-12-01, 1x stretch (rec-2026-12-01/spec.md, frame pts in seconds)
//   ak   = AppKit on his Mac (variants/tools/*.swift): NSMenu.size, SF Symbol renders, NSColor.system* in Dark Aqua
//   src  = Grids' own source (~/.local/share/grids/main.swift): modes, guides, draw(), badge(), num()
//   rec3 = rec3/menus-spec.md (live-blocks reference.md §2.2), for what the Grids recording does not show
//
// Start state: the grid is off and no mode is checked. The real app has no such state at launch (launching = grid on
// with All); it is the state the app reaches after its checked mode is chosen again, the one state where nothing is
// drawn, and the page must not draw anything by itself. Mode is All (the app's start mode), unchecked.
(() => {
  'use strict';
  const SPEC = {
    menuTop: 34,            // rec: panel top 68 px / 2 (menu bar 33 + 1)
    pill: { w: 42, h: 24, top: 4.5 },  // rec: capsule x 2876..2960 px, y 9.5..56.5 px (idle_menu_open_no_hover_355.7)
    pillToMenu: -3,         // rec: panel left 2870 px = capsule left - 6 px
    glyph: { x: 12, y: 9.5 },          // rec: ink 2903..2932 x 2021..2044 px; ak: frame 18 x 14, ink at (1.5, 1)
    // The item where the clock is (his word): the clock text ends 24.5 pt from the screen's right edge (rec2
    // menubar-preview-front.png, «9:07:10 AM», ink to px 3406 of 3456); the Grids glyph's ink is put there, so the
    // capsule (13.5 pt round the 15 pt ink) ends 11 pt from the edge.
    rightGap: 11,
    // A menu that would cross the screen's edge is moved inside it, 5 pt from the edge (rec3 §5: «Clamped to the screen
    // (Apple menu at x 5)»).
    screenMargin: 5,
    menuW: { plain: 142, check: 156 },  // ak: NSMenu.size of these five rows (the full real menu gives 203/217 x 200 = rec)
    pad: { top: 5, bottom: 5 },         // rec: highlight of All y 78..125 px, Quit 410..457, panel 68..467
    row: 24, sep: 11, sepLine: 5,       // rec: row pitch 48 px, separators 22 px with the line 10 px into them
    hlInset: 5, hlRadius: 8,            // rec: highlight x 140..553 in a 130..563 panel; corner fit, hover crops
    textX: { plain: 16, check: 30 },    // rec: label ink x 2903 / 2931 px (16.5 / 30.5 pt with the A's bearing)
    checkFrame: { x: 12, y: 7 },        // ak: checkmark 13 pt bold small (13 x 11 frame) fits the crop best (18 px err)
    openDelay: 40,          // rec: capsule at 359.890, no menu at .915, whole menu at .940 (zoomed: 17..75 ms)
    // Choose (rec, "All" 359.240..359.548): the row goes off for ~62 ms, on again, the fade starts ~100 ms after release;
    // the capsule vanishes in one frame 42 ms into the fade (359.390, Quit 361.315); black 200 ms into the fade.
    blinkOff: 62, fadeAt: 100, fadeMs: 200, pillOffInFade: 42,
    // Panel opacity at 359.357 .373 .390 .415 .440 .465 .490 .507 .532 .548 (fade start 359.348) as progress 1 - opacity.
    fadeEase: 'linear(0, 0.05 4.5%, 0.1 12.5%, 0.25 21%, 0.45 33.5%, 0.64 46%, 0.76 58.5%, 0.82 71%, 0.87 79.5%, 0.9 92%, 1)',
    // Close without choosing: not in the Grids recording; rec3's measured menu close (reference.md §3.1).
    dismissMs: 150, dismissEase: 'linear(0, .11, .23, .41, .58, .72, .82, .89, .95, .99, 1)',
    typeSelectMs: 1000,     // unmeasured: macOS type-select buffer
  };
  const MODES = ['All', 'Halves & Quarters', 'Golden Ratio', 'Thirds', '8-pt Grid'];   // src: Mode.title, menu order
  // src: guides(); colours ak: NSColor.system* resolved in Dark Aqua (sRGB), badge text black when lum > 0.5.
  const RED = [255, 66, 69], ORANGE = [255, 146, 48], YELLOW = [255, 214, 0], GREEN = [48, 209, 88], BLUE = [0, 145, 255];
  const PHI = (Math.sqrt(5) - 1) / 2;
  const GUIDES = (m) => {
    const half = [[0.5, RED]], quarters = [[0.25, ORANGE], [0.75, ORANGE]];
    const golden = [[1 - PHI, YELLOW], [PHI, YELLOW]], thirds = [[1 / 3, GREEN], [2 / 3, GREEN]];
    return [half.concat(quarters, golden, thirds), half.concat(quarters), half.concat(golden), half.concat(thirds), half][m];
  };
  // ak: NSFont.monospacedDigitSystemFont(10, .semibold): digit advance 6.67886, '.' 3.40754, line height 13; the
  // text's baseline sits 10 pt under the point draw(at:) gets (measured on gridref.swift's render).
  const BADGE = { digit: 6.67886, dot: 3.40754, lineH: 13, baseline: 10, font: '600 10px "Inter Mac"' };
  const GLYPH = 'M3.3 1H14.675A1.8 1.8 0 0 1 16.475 2.8V11.2A1.8 1.8 0 0 1 14.675 13H3.3A1.8 1.8 0 0 1 1.5 11.2V2.8A1.8 1.8 0 0 1 3.3 1ZM3.425 2.075H6.15V4.675H2.525V2.975A.9 .9 0 0 1 3.425 2.075ZM7.175 2.075H10.825V4.675H7.175ZM11.85 2.075H14.575A.9 .9 0 0 1 15.475 2.975V4.675H11.85ZM2.525 5.7H6.15V8.3H2.525ZM7.175 5.7H10.825V8.3H7.175ZM11.85 5.7H15.475V8.3H11.85ZM2.525 9.35H6.15V11.95H3.425A.9 .9 0 0 1 2.525 11.05ZM7.175 9.35H10.825V11.95H7.175ZM11.85 9.35H15.475V11.05A.9 .9 0 0 1 14.575 11.95H11.85Z';
  const CHECK = 'M2.3 5.95L5.375 9.325L10.55 2.025';   // ak: "checkmark" 13 pt bold small, fitted at 40x (2.6 % px error)

  const SCALE = 2;   // his word 2026-12-01: item and menu 2x, as one
  const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && !touchOnly;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const svg = (cls, vb, d, attrs) => {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
    for (const k in attrs) p.setAttribute(k, attrs[k]);
    s.appendChild(p); return s;
  };

  class Block {
    constructor(root) {
      this.root = root;
      this.on = false; this.mode = 0;             // see the head: grid off, nothing checked
      this.state = 'closed';                      // closed | opening | open | closing
      this.hl = -1; this.press = null; this.typed = ''; this.typedAt = 0;
      const css = root.style;
      for (const [k, v] of Object.entries({ top: SPEC.menuTop, 'pill-w': SPEC.pill.w, 'pill-h': SPEC.pill.h, 'pill-top': SPEC.pill.top,
        'glyph-x': SPEC.glyph.x, 'glyph-y': SPEC.glyph.y, 'pad-t': SPEC.pad.top, 'pad-b': SPEC.pad.bottom, row: SPEC.row, sep: SPEC.sep,
        'sep-line': SPEC.sepLine, 'hl-inset': SPEC.hlInset, 'hl-r': SPEC.hlRadius, 'ck-x': SPEC.checkFrame.x, 'ck-y': SPEC.checkFrame.y }))
        css.setProperty('--gl-' + k, v + 'px');
      if (!onMac && !touchOnly) root.classList.add('gl-foreign');
      this.build();
      this.layout();
      new ResizeObserver(() => this.layout()).observe(this.screen);
      if (document.fonts) document.fonts.load(BADGE.font).then(() => this.draw(), () => {});
      this.bind();
    }

    build() {
      const s = this.screen = el('div', 'gl-screen', this.root);
      const ui = this.ui = el('div', 'gl-ui', s);   // item and menu, in the Mac's pt, scaled by SCALE
      const item = this.item = el('button', 'gl-item', ui);
      item.type = 'button'; item.setAttribute('aria-label', 'Grids'); item.setAttribute('aria-haspopup', 'menu'); item.setAttribute('aria-expanded', 'false');
      this.pill = el('span', 'gl-pill', item);
      item.appendChild(svg('gl-glyph', '0 0 18 14', GLYPH, { 'fill-rule': 'evenodd' }));
      const m = this.menu = el('div', 'gl-menu', ui);
      m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Grids'); m.tabIndex = -1; m.hidden = true;
      this.rows = MODES.map((t, i) => {
        const r = el('div', 'gl-row', m);
        r.id = 'gl-row-' + i; r.setAttribute('role', 'menuitemcheckbox'); r.setAttribute('aria-checked', 'false');
        r.dataset.i = i;
        r.appendChild(svg('gl-check', '0 0 13 11', CHECK, { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.825', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        el('span', 'gl-t', r).textContent = t;
        if (i === 0) el('div', 'gl-sep', m).setAttribute('role', 'separator');   // src: the separator after All
        return r;
      });
      this.canvas = el('canvas', 'gl-grid', s); this.canvas.setAttribute('aria-hidden', 'true');
      this.ctx = this.canvas.getContext('2d');
    }

    // The screen's size in pt (= CSS px). WebKit and Chromium paint boxes and the canvas on whole device pixels
    // themselves (measured: a translate to correct a fractional origin moved the rim off by half a device pixel).
    // The .gl-ui layer is the same screen in the scaled pt: UW = W / SCALE wide.
    layout() {
      const W = this.screen.clientWidth, H = this.screen.clientHeight;
      if (!W || !H) return;
      if (this.state !== 'closed') this.close(true);
      this.W = W; this.H = H; this.UW = W / SCALE;
      this.ui.style.width = this.UW + 'px'; this.ui.style.height = H / SCALE + 'px'; this.ui.style.transform = `scale(${SCALE})`;
      this.pillX = this.UW - SPEC.rightGap - SPEC.pill.w;
      this.item.style.left = this.pillX + 'px';
      this.place();
      this.draw();
    }
    // Under the item, left-aligned to it, and moved left to stay 5 pt inside the screen (its width depends on the check).
    place() {
      const w = this.checked() >= 0 ? SPEC.menuW.check : SPEC.menuW.plain;
      this.menu.style.width = w + 'px';
      this.menu.style.left = Math.max(SPEC.screenMargin, Math.min(this.pillX + SPEC.pillToMenu, this.UW - SPEC.screenMargin - w)) + 'px';
    }

    // src: GridView.draw(), in device pixels: a line is one device pixel at snap(W * f), its shade the next one.
    draw() {
      const s = devicePixelRatio || 1, W = this.W, H = this.H, c = this.canvas, g = this.ctx;
      if (!W) return;
      const bw = Math.ceil(W * s), bh = Math.ceil(H * s);
      if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; c.style.width = bw / s + 'px'; c.style.height = bh / s + 'px'; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bw, bh);
      this.root.classList.toggle('gl-on', this.on);
      if (!this.on) return;
      const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
      const fill = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * s, y * s, w * s, h * s); };
      const px = 1 / s, snap = (v) => Math.round(v * s) / s, shade = 'rgba(0,0,0,0.5)';
      const m = this.mode;
      if (m === 0 || m === 4) {
        for (let x = 8; x < Math.trunc(W); x += 8) fill(x, 0, px, H, rgba(BLUE, x % 32 === 0 ? 0.45 : 0.2));
        for (let y = 8; y < Math.trunc(H); y += 8) fill(0, y, W, px, rgba(BLUE, y % 32 === 0 ? 0.45 : 0.2));
      }
      for (const [f, col] of GUIDES(m)) {
        const x = snap(W * f), y = snap(H * f), c0 = rgba(col, 1);
        fill(x + px, 0, px, H, shade); fill(x, 0, px, H, c0);
        fill(0, y + px, W, px, shade); fill(0, y, W, px, c0);
        this.badge(num(x), col, x, H - 3, true, s);
        this.badge(num(y), col, W - 3, y, false, s);
      }
    }
    // src: badge(): a capsule in the line's colour, w = text + 8, h = text height + 2, text at (minX + 4, minY + 1).
    // Inter stands in for SF's monospaced digits: each character is centred in SF's advance for it.
    badge(t, col, ax, ay, vertical, s) {
      const g = this.ctx, adv = [...t].map((ch) => (ch === '.' ? BADGE.dot : BADGE.digit));
      const tw = adv.reduce((a, b) => a + b, 0), w = tw + 8, h = BADGE.lineH + 2;
      const x = vertical ? ax - w / 2 : ax - w, y = vertical ? ay - h : ay - h / 2;
      const lum = (0.2126 * col[0] + 0.7152 * col[1] + 0.0722 * col[2]) / 255;
      g.setTransform(s, 0, 0, s, 0, 0);
      g.fillStyle = `rgb(${col})`; g.beginPath(); roundRect(g, x, y, w, h, h / 2); g.fill();
      g.fillStyle = lum > 0.5 ? '#000' : '#fff'; g.font = BADGE.font; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
      let cx = x + 4;
      [...t].forEach((ch, i) => { g.fillText(ch, cx + adv[i] / 2, y + 1 + BADGE.baseline); cx += adv[i]; });
      g.setTransform(1, 0, 0, 1, 0, 0);
    }

    // ---- the menu ----
    checked() { return this.on ? this.mode : -1; }
    paintMenu() {
      const k = this.checked();
      this.menu.classList.toggle('gl-has-check', k >= 0);
      this.place();
      this.rows.forEach((r, i) => { r.classList.toggle('gl-checked', i === k); r.setAttribute('aria-checked', String(i === k)); });
    }
    setHl(i) {
      if (i === this.hl) return;
      if (this.hl >= 0) this.rows[this.hl].classList.remove('gl-hl');
      this.hl = i;
      if (i >= 0) { this.rows[i].classList.add('gl-hl'); this.menu.setAttribute('aria-activedescendant', this.rows[i].id); }
      else this.menu.removeAttribute('aria-activedescendant');
    }
    open(byKey) {
      if (this.state === 'closing') this.finishClose();
      this.paintMenu(); this.setHl(-1);
      this.state = 'open'; this.menu.hidden = false;
      this.root.classList.add('gl-open'); document.documentElement.classList.add('gl-modal');
      this.item.setAttribute('aria-expanded', 'true');
      // The capsule at once, the whole menu one step later, in one frame (rec: 25..58 ms after the capsule).
      const shown = this.menu.animate([{ visibility: 'hidden' }, { visibility: 'hidden' }], { duration: SPEC.openDelay });
      // A hidden element takes no focus, so the menu takes it when it shows.
      // Keys go to the menu: opened by key, or when the focus sits in the page's video player (a frame keeps its keys).
      const takeKeys = byKey || (document.activeElement && document.activeElement.tagName === 'IFRAME');
      if (byKey) this.setHl(0);
      if (takeKeys) shown.finished.then(() => { if (this.state === 'open') this.menu.focus({ preventScroll: true }); }, () => {});
    }
    // Close without a choice: the capsule off at once, the menu fades (rec3). instant = no animation (resize).
    close(instant) {
      if (this.state === 'closed' || this.state === 'closing') { if (instant && this.state === 'closing') this.finishClose(); return; }
      this.state = 'closing'; this.pending = null; this.press = null;
      this.root.classList.remove('gl-open'); this.item.setAttribute('aria-expanded', 'false');
      if (instant) return this.finishClose();
      this.anim = this.menu.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SPEC.dismissMs, easing: SPEC.dismissEase, fill: 'forwards' });
      this.anim.onfinish = () => this.finishClose();
    }
    // Choose: the row blinks off and on, then the menu fades; the capsule goes 42 ms into the fade; the app's pick()
    // runs when the menu is gone (rec: the grid changed after 359.548, the first frame without the menu).
    choose(i) {
      if (this.state !== 'open') return;
      this.state = 'closing'; this.press = null; this.setHl(i); this.pending = i;
      this.item.setAttribute('aria-expanded', 'false');
      const row = this.rows[i], total = SPEC.fadeAt + SPEC.fadeMs, off = SPEC.blinkOff / total;
      row.animate([
        { offset: 0, backgroundColor: 'transparent', color: 'var(--gl-text)' },
        { offset: off, backgroundColor: 'transparent', color: 'var(--gl-text)' },
        { offset: off, backgroundColor: 'var(--gl-accent)', color: '#fff' },
        { offset: 1, backgroundColor: 'var(--gl-accent)', color: '#fff' }], { duration: total, fill: 'forwards' });
      this.root.classList.remove('gl-open');   // the capsule's own state: off; held on by the animation below
      this.pill.animate([{ opacity: 1 }, { opacity: 1 }], { duration: SPEC.fadeAt + SPEC.pillOffInFade });
      this.anim = this.menu.animate([{ opacity: 1 }, { opacity: 0 }], { delay: SPEC.fadeAt, duration: SPEC.fadeMs, easing: SPEC.fadeEase, fill: 'forwards' });
      this.anim.onfinish = () => this.finishClose();
    }
    finishClose() {
      if (this.anim) { this.anim.onfinish = null; this.anim = null; }
      for (const a of this.menu.getAnimations({ subtree: true })) a.cancel();
      for (const a of this.pill.getAnimations()) a.cancel();
      const hadFocus = document.activeElement === this.menu;
      this.menu.hidden = true; this.setHl(-1); this.state = 'closed'; this.press = null;
      this.root.classList.remove('gl-open'); document.documentElement.classList.remove('gl-modal');
      if (hadFocus) this.item.focus({ preventScroll: true });
      const i = this.pending; this.pending = null;
      if (i != null) {   // src: pick()
        this.on = !(this.on && i === this.mode); this.mode = i;
        this.draw(); this.paintMenu();
      }
    }

    // ---- input ----
    rowAt(x, y) {
      const m = this.menu.getBoundingClientRect();
      if (this.menu.hidden || x < m.left || x >= m.right || y < m.top || y >= m.bottom) return { inMenu: false, i: -1 };
      for (const r of this.rows) {
        const b = r.getBoundingClientRect();
        if (y >= b.top && y < b.bottom && x >= m.left + SPEC.hlInset * SCALE && x < m.right - SPEC.hlInset * SCALE) return { inMenu: true, i: +r.dataset.i };
      }
      return { inMenu: true, i: -1 };   // padding or a separator: never highlighted
    }
    onItem(x, y) {
      const b = this.item.getBoundingClientRect();
      return x >= b.left && x < b.right && y >= b.top && y < b.bottom;
    }
    bind() {
      const it = this.item;
      it.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();   // no focus ring and no text selection from a press, as on a Mac
        if (this.state === 'open') { this.close(); this.swallow(); return; }   // a press on the item closes its menu
        this.open(false);
        this.press = { id: e.pointerId, type: e.pointerType, fromItem: true };
        try { it.setPointerCapture(e.pointerId); } catch (_) {}
      });
      it.addEventListener('keydown', (e) => {
        if (this.state === 'closed' && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          e.preventDefault(); this.open(true); if (e.key === 'ArrowUp') this.setHl(this.rows.length - 1);
        }
      });
      it.addEventListener('click', (e) => e.preventDefault());
      it.addEventListener('contextmenu', (e) => e.preventDefault());
      this.menu.addEventListener('contextmenu', (e) => e.preventDefault());
      this.menu.addEventListener('pointerdown', (e) => {
        if (this.state !== 'open') return;
        e.preventDefault();
        this.press = { id: e.pointerId, type: e.pointerType, fromItem: false };
        try { this.menu.setPointerCapture(e.pointerId); } catch (_) {}
        this.track(e.clientX, e.clientY);
      });
      const move = (e) => {
        if (this.state !== 'open') return;
        if (this.press && e.pointerId === this.press.id) { this.track(e.clientX, e.clientY); return; }
        if (e.pointerType === 'mouse' && !this.press) this.track(e.clientX, e.clientY);   // hover: mouse only
      };
      const up = (e) => {
        const p = this.press;
        if (!p || e.pointerId !== p.id || this.state !== 'open') return;
        this.press = null;
        const { inMenu, i } = this.rowAt(e.clientX, e.clientY);
        if (i >= 0) return this.choose(i);
        if (inMenu || this.onItem(e.clientX, e.clientY)) { if (p.type !== 'mouse') this.setHl(-1); return; }   // stays open
        this.close();   // dragged out and let go elsewhere
      };
      addEventListener('pointermove', move, true);
      addEventListener('pointerup', up, true);
      addEventListener('pointercancel', (e) => { if (this.press && e.pointerId === this.press.id) { this.press = null; this.setHl(-1); } }, true);
      // A press anywhere else closes the menu, and that press does nothing else (macOS menus are modal).
      addEventListener('pointerdown', (e) => {
        if (this.state !== 'open') return;
        if (this.item.contains(e.target) || this.menu.contains(e.target)) return;
        e.preventDefault(); e.stopPropagation(); this.close(); this.swallow();
      }, true);
      addEventListener('wheel', (e) => { if (this.state === 'open') e.preventDefault(); }, { passive: false, capture: true });
      addEventListener('touchmove', (e) => { if (this.state === 'open') e.preventDefault(); }, { passive: false, capture: true });
      addEventListener('keydown', (e) => this.key(e), true);
      addEventListener('blur', () => this.close());
    }
    // The click that follows a dismissing press is eaten, so a link under it is not followed.
    swallow() {
      const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
      addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', eat, true), 600);
    }
    track(x, y) { this.setHl(this.rowAt(x, y).i); }
    key(e) {
      if (this.state !== 'open') return;
      const n = this.rows.length, k = e.key;
      if (k === 'Escape' || k === 'Tab') { e.preventDefault(); e.stopPropagation(); this.close(); return; }
      if (k === 'ArrowDown') this.setHl(this.hl < 0 ? 0 : Math.min(n - 1, this.hl + 1));
      else if (k === 'ArrowUp') this.setHl(this.hl < 0 ? n - 1 : Math.max(0, this.hl - 1));
      else if (k === 'Home' || k === 'PageUp') this.setHl(0);
      else if (k === 'End' || k === 'PageDown') this.setHl(n - 1);
      else if (k === 'Enter' || k === ' ') { if (this.hl >= 0) this.choose(this.hl); else this.close(); }
      else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {   // type-select by the start of a title
        const now = performance.now();
        this.typed = (now - this.typedAt < SPEC.typeSelectMs ? this.typed : '') + k.toLowerCase(); this.typedAt = now;
        const i = MODES.findIndex((t) => t.toLowerCase().startsWith(this.typed));
        if (i >= 0) this.setHl(i);
      } else return;
      e.preventDefault(); e.stopPropagation();
    }
  }
  // src: num(): whole points without a fraction, otherwise one decimal.
  function num(v) { return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1); }
  function roundRect(g, x, y, w, h, r) {
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  // Test hook: the live instances, for the verification scripts.
  window.gridsLive = [...document.querySelectorAll('[data-grids-live]')].map((r) => new Block(r));
})();

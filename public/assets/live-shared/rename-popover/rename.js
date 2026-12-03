// RenamePopover: macOS 27 TextEdit's title rename popover, Name row only (his word 2026-12-03: no Tags, no Where), with the
// title's hover chevron. Every number is in SPEC with its source; spec.md beside this file has the tables, frames and tools.
// Sources: impl = AppKit itself in the clean macOS 27.2 test machine (the popover's own outline path, the DocumentPopoverViewService
// view tree, the Name-only layout AppKit computed when the Tags and Where rows were removed in the live service); rec = his
// recording review2.mp4 at 1x (41.5-45.5 s: two opens, one Esc close, pooled per real frame); vm = pixels and in-process logs from
// the test machine; derived = computed from those, said how. Plain JS, no framework, no inline handlers, no eval, no requests.
// Opus 5.5, 2026-12-03.
(() => {
  'use strict';
  const SPEC = {
    // impl: _NSPopoverWindow for the Name-only content is 346 x 84 pt; the glass outline (SwiftUI shape of NSGlassView, y down,
    // arrow on top) is this path, body 13..333 x 13..71 (320 x 58), continuous corners r 20, arrow tip at x 173, y ~1.8.
    win: { w: 346, h: 84, tipX: 173, originY: 1 },   // originY: window-server anchorPoint (173, 149 of 150, y up) = 1 pt under the top
    path: 'M333,42C333,34.13 332.93,30.01 331.51,25.63C329.61,20.46 325.54,16.39 320.37,14.5C315.63,13 311.23,13 302.43,13L188.99,13' +
      'C186.89,13 184.88,12.15 183.42,10.65L176.9,3.99C174.8,1.84 171.34,1.8 169.18,3.91C169.15,3.93 169.12,3.96 169.1,3.99L162.58,10.65' +
      'C161.12,12.15 159.11,13 157.01,13L43.57,13C34.77,13 30.37,13 25.63,14.5C20.46,16.38 16.38,20.46 14.49,25.63C13.07,30.01 13,34.13 13,42' +
      'C13,49.87 13.07,53.99 14.49,58.37C16.39,63.54 20.46,67.61 25.63,69.5C30.37,71 34.77,71 43.57,71L302.43,71C311.23,71 315.63,71 320.37,69.5' +
      'C325.54,67.62 329.62,63.54 331.51,58.37C332.93,53.99 333,49.87 333,42Z',
    // impl: the popover window's top = the bottom of the positioning rect (NSThemeAutosaveButton, title bar y 8..24), so 24 pt
    // from the window's top; its arrow points at the chevron's centre (checked untitled, edited and saved). rec: body top at 37.0.
    top: 24,
    // impl (Name-only, AppKit's own layout): label frame 18..61.5 (right-aligned, ink ends 3.5 before the frame: rec), field
    // 67.5..300 x 18..42, text 6 pt in (field editor 4 + line padding 2), first baselines 35 (label and field). In window coords:
    label: { right: 13 + 61.5 - 2, base: 13 + 35 }, field: { x: 13 + 67.5, y: 13 + 18, w: 232.5, h: 24, padX: 4, padY: 4, lineH: 16 },
    font: 13, inputPx: 16,   // SF 13 Regular in both; the real <input> is laid out at 16 px (no zoom on iOS) and scaled by 13/16
    // rec (2 opens, identical per frame): scale about the arrow tip and opacity, from the first visible frame. Window-server
    // animation (impl: _orderFrontAnimationType 18), not Core Animation in the app. s at t 0 is the fitter's floor (0.2).
    open: [[0, .2, .065], [8, .25, .18], [17, .315, .28], [25, .385, .35], [33, .455, .41], [50, .58, .57], [67, .69, .68], [83, .78, .79],
      [100, .85, .84], [117, .905, .906], [133, .945, .942], [150, .975, .98], [167, .995, .986], [183, 1.005, 1], [200, 1.01, 1],
      [217, 1.015, 1], [250, 1.015, 1], [267, 1.01, 1], [300, 1.01, 1], [317, 1.005, 1], [350, 1.005, 1], [367, 1, 1]],
    // rec (Esc, 43.87 s): from the last full frame; window-server _orderOutAnimationType 19. Opacity in the first frames reads
    // low partly because the field loses its ring at once (the fitter compares with the ringed frame).
    close: [[0, 1, 1], [8, .995, .81], [17, .97, .785], [25, .93, .764], [33, .88, .714], [42, .825, .671], [50, .77, .617],
      [58, .705, .57], [75, .585, .467], [83, .53, .409], [108, .37, .277], [125, .285, .196], [142, .21, .125], [158, .2, .013], [175, .2, 0]],
    // vm: mouse up -> first visible frame 140-210 ms (6 runs) less ~35 ms of the machine's compositor lag (Esc -> first change
    // 36-73 ms): derived ~140. Enter -> the title changes 250 ms later (the document is saved), the close starts 283 ms after Enter.
    openDelay: 140, commitTitle: 250, commitClose: 283,
    // vm (in-process log and film): the chevron reacts ~270 ms after the pointer enters or leaves the title, then fades over
    // ~83 ms (screen samples, 17 ms apart; first in-process step to last ~115 ms). « — Edited» switches grey in one frame.
    hoverDelay: 270,
    chevIn: [83, [0, .53, .78, .91, .98, 1]], chevOut: [83, [1, .25, .12, .05, .016, 0]],
    // vm: chevron ink 8 x 4 pt at title-bar y 15..19, 4 pt after the title's ink (4.5 after « — Edited»).
    chev: { y: 15, w: 8, h: 4, gap: 4 },
  };
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const sv = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let uid = 0;
  // [t ms, scale, opacity] rows -> WAAPI keyframes, with a hidden lead-in of `delay` ms so the whole thing is one seekable animation.
  const frames = (rows, delay, hiddenBefore) => {
    const T = rows[rows.length - 1][0] + delay, out = [];
    const flat = reduced();
    if (delay > 0 && hiddenBefore) { out.push({ offset: 0, opacity: 0, transform: `scale(${flat ? 1 : rows[0][1]})` }); out.push({ offset: Math.max(0, (delay - 0.5) / T), opacity: 0, transform: `scale(${flat ? 1 : rows[0][1]})` }); }
    else if (delay > 0) out.push({ offset: 0, opacity: rows[0][2], transform: `scale(${flat ? 1 : rows[0][1]})` });
    for (const [t, s, a] of rows) out.push({ offset: (t + delay) / T, opacity: a, transform: `scale(${flat ? 1 : s})` });
    return [out, T];
  };
  const fade = ([ms, vals], from) => [vals.map((v, i) => ({ opacity: i === 0 ? from : v, offset: i / (vals.length - 1) })), ms];

  class Popover {
    // opts: windowEl (the document window, the coordinate space in pt), container (where the popover is drawn: an ancestor of
    // windowEl not clipped by it, in the same pt space; default windowEl.parentElement), titleEl (click target: the title),
    // hoverEl (default titleEl), titleBarEl (where the chevron goes; default windowEl), chevronX() -> the chevron's ink left x in
    // window pt (default: titleEl's right edge + SPEC.chev.gap), getName(), setName(name), onOpen(), onClose(reason:
    // 'commit'|'escape'|'outside'|'title'), k() -> the scene's scale (default 1), freshDim (show the dim chevron of a new window
    // until the pointer first leaves the title), touch (no hover; default from matchMedia).
    constructor(o) {
      this.o = Object.assign({ container: o.windowEl.parentElement, hoverEl: o.titleEl, titleBarEl: o.windowEl, k: () => 1,
        touch: matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches }, o);
      this.open = false; this.hot = false; this.anims = null; this.chevA = null; this.timer = 0; this.dim = !!o.freshDim;
      this.build(); this.bind(); this.place(); this.chevState(true);
    }
    build() {
      const id = 'rp' + (++uid);
      // the chevron: SF Symbols chevron.down drawn as a stroked V (vm ink: 8 x 4 pt, stroke ~1.6, round ends)
      const c = this.chev = sv('svg', { class: 'rp-chev', viewBox: '0 0 8 4', width: 8, height: 4, 'aria-hidden': 'true' }, this.o.titleBarEl);
      sv('polyline', { points: '1.1,1.1 4,3.45 6.9,1.1' }, c);
      const p = this.pop = el('div', 'rp-pop', this.o.container);
      p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Rename');
      // The popover's own box is never faded or scaled: an ancestor with opacity < 1 would cut the glass off from what is behind
      // it (reference.md §3.2, backdrop root). The three layers below are animated alike instead, each about the arrow tip.
      // under the glass: the shadow (outside the shape only) and the 0.5 pt dark outline
      const s = this.under = sv('svg', { class: 'rp-under', viewBox: `-30 -30 ${SPEC.win.w + 60} ${SPEC.win.h + 60}`, width: SPEC.win.w + 60, height: SPEC.win.h + 60, 'aria-hidden': 'true' }, p);
      const defs = sv('defs', {}, s);
      const m = sv('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: -30, y: -30, width: SPEC.win.w + 60, height: SPEC.win.h + 60 }, defs);
      sv('rect', { x: -30, y: -30, width: SPEC.win.w + 60, height: SPEC.win.h + 60, fill: '#fff' }, m); sv('path', { d: SPEC.path, fill: '#000' }, m);
      const f = sv('filter', { id: id + 'f', x: '-20%', y: '-50%', width: '140%', height: '200%' }, defs);
      sv('feGaussianBlur', { stdDeviation: 7 }, f);
      const sh = sv('g', { mask: `url(#${id}m)` }, s); sv('path', { d: SPEC.path, class: 'rp-shadow', filter: `url(#${id}f)`, transform: 'translate(0 2)' }, sh);
      sv('path', { d: SPEC.path, class: 'rp-outline' }, s);
      // the glass: a box clipped to the same path, its backdrop blurred
      const g = this.glass = el('div', 'rp-glass', p); g.style.clipPath = `path('${SPEC.path}')`; g.style.webkitClipPath = `path('${SPEC.path}')`;
      // over the glass: the inner rim (1 pt, bright along the top and the arrow, faint at the sides, bright again at the bottom)
      const ct = this.content = el('div', 'rp-content', p);
      const r = sv('svg', { class: 'rp-over', viewBox: `0 0 ${SPEC.win.w} ${SPEC.win.h}`, width: SPEC.win.w, height: SPEC.win.h, 'aria-hidden': 'true' }, ct);
      const rd = sv('defs', {}, r);
      const cp = sv('clipPath', { id: id + 'c' }, rd); sv('path', { d: SPEC.path }, cp);
      const lg = sv('linearGradient', { id: id + 'r', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: SPEC.win.h }, rd);
      for (const [y, a] of [[1.5, .36], [14.5, .33], [17, .08], [67, .08], [69.5, .29], [71, .3]]) sv('stop', { offset: y / SPEC.win.h, 'stop-color': '#fff', 'stop-opacity': a }, lg);
      const gl = sv('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: SPEC.win.h }, rd);
      for (const [y, a] of [[13, .085], [15.5, .03], [17.5, 0], [67, 0], [69, .03], [70.5, .09]]) sv('stop', { offset: y / SPEC.win.h, 'stop-color': '#fff', 'stop-opacity': a }, gl);
      const rg = sv('g', { 'clip-path': `url(#${id}c)` }, r);
      sv('rect', { x: 0, y: 0, width: SPEC.win.w, height: SPEC.win.h, fill: `url(#${id}g)` }, rg);
      sv('path', { d: SPEC.path, fill: 'none', stroke: `url(#${id}r)`, 'stroke-width': 2 }, rg);
      // the Name row
      const lb = this.label = el('span', 'rp-label', ct); lb.textContent = 'Name:';
      const F = SPEC.field, fl = this.field = el('div', 'rp-field', ct);
      Object.assign(fl.style, { left: F.x + 'px', top: F.y + 'px', width: F.w + 'px', height: F.h + 'px' });
      const sc = SPEC.font / SPEC.inputPx, inp = this.input = el('input', 'rp-input', fl);
      inp.type = 'text'; inp.spellcheck = false;
      for (const [k, v] of Object.entries({ autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', enterkeyhint: 'done', 'aria-label': 'Name' })) inp.setAttribute(k, v);
      Object.assign(inp.style, { left: F.padX + 'px', top: F.padY + 'px', width: (F.w - 2 * F.padX) / sc + 'px', height: F.lineH / sc + 'px',
        lineHeight: F.lineH / sc + 'px', fontSize: SPEC.inputPx + 'px', paddingLeft: 2 / sc + 'px', transform: `scale(${sc})` });
      // the label's line box: the same 16 pt line as the field's text, so both baselines sit at SPEC.label.base
      Object.assign(lb.style, { right: SPEC.win.w - SPEC.label.right + 'px', top: F.y + F.padY + 'px', height: F.lineH + 'px', lineHeight: F.lineH + 'px', fontSize: SPEC.font + 'px' });
      for (const [e, dx] of [[s, 30], [g, 0], [ct, 0]]) e.style.transformOrigin = `${SPEC.win.tipX + dx}px ${SPEC.win.originY + dx}px`;
      p.hidden = true;
    }
    play(rows, delay, hiddenBefore, done) {
      if (this.anims) this.anims.forEach((a) => a.cancel());
      const [k, T] = frames(rows, delay, hiddenBefore);
      this.anims = [this.under, this.glass, this.content].map((e) => e.animate(k, { duration: T, easing: 'linear', fill: done ? 'forwards' : 'both' }));
      if (done) this.anims[0].onfinish = done;
    }
    // Where AppKit puts it: the arrow tip on the chevron's centre, the window's top on the title bar's y 24.
    chevLeft() {
      if (this.o.chevronX) return this.o.chevronX();
      const k = this.o.k() || 1, t = this.o.titleEl.getBoundingClientRect(), w = this.o.windowEl.getBoundingClientRect();
      return (t.right - w.left) / k + SPEC.chev.gap;
    }
    place() {
      const x = this.chevLeft(), cx = x + SPEC.chev.w / 2, we = this.o.windowEl;
      Object.assign(this.chev.style, { left: x + 'px', top: SPEC.chev.y + 'px' });
      let ox = 0, oy = 0; for (let e = we; e && e !== this.o.container; e = e.offsetParent) { ox += e.offsetLeft; oy += e.offsetTop; }
      Object.assign(this.pop.style, { left: ox + cx - SPEC.win.tipX + 'px', top: oy + SPEC.top + 'px' });
    }
    bind() {
      const h = this.o.hoverEl;
      if (!this.o.touch) {
        h.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.hover(true); });
        h.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this.hover(false); });
      }
      this.o.titleEl.addEventListener('click', (e) => { if (this.swallow) { this.swallow = false; return; } if (!this.open) this.show(); });
      // A press anywhere but the popover closes it (semitransient, impl behavior 2); a press on the title closes it and is not
      // taken as a new open. The press itself goes on to whatever is under it.
      this.outside = (e) => { if (!this.open || this.pop.contains(e.target)) return; if (this.o.titleEl.contains(e.target)) this.swallow = true; this.hide(this.swallow ? 'title' : 'outside'); };
      this.input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.commit(); }
        else if (e.key === 'Escape') { e.preventDefault(); this.hide('escape'); }
      });
      this.pop.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    // ---- the chevron: after SPEC.hoverDelay, fade in or out; shown (bright) for as long as the popover is open ----
    hover(on) { this.inside = on; clearTimeout(this.timer); this.timer = setTimeout(() => this.setHot(on || this.open), SPEC.hoverDelay); }
    setHot(on) {
      if (!on && this.dim) this.dim = false;   // vm: a new window's dim chevron goes for good the first time the pointer leaves
      if (on === this.hot) return;
      this.hot = on; this.o.hoverEl.classList.toggle('rp-hot', on); this.chevState(false);
    }
    chevState(instant) {
      const c = this.chev, on = this.hot || this.dim;
      c.classList.toggle('rp-dim', !this.hot && this.dim);
      const from = this.chevA ? Number(getComputedStyle(c).opacity) : (on ? 0 : 1);
      if (this.chevA) this.chevA.cancel();
      if (instant) { c.style.opacity = on ? 1 : 0; this.chevA = null; return; }
      const [k, ms] = fade(on ? SPEC.chevIn : SPEC.chevOut, from);
      c.style.opacity = on ? 1 : 0;
      this.chevA = c.animate(k, { duration: ms, easing: 'linear' });
      this.chevA.onfinish = () => { this.chevA = null; };
    }
    // ---- open, commit, close ----
    show() {
      if (this.open) return;
      this.open = true; this.place();
      clearTimeout(this.timer); this.setHot(true);
      const name = this.o.getName ? this.o.getName() : '';
      this.input.value = name; this.pop.hidden = false; this.pop.classList.remove('rp-off');
      this.pop.style.pointerEvents = '';
      // TextEdit selects the whole name (impl: field editor selection {0, length}); focus inside the click for a phone's keyboard
      this.input.focus({ preventScroll: true }); this.input.setSelectionRange(0, name.length, 'forward');
      document.addEventListener('pointerdown', this.outside, true);
      this.play(SPEC.open, SPEC.openDelay, true, null);
      if (this.o.onOpen) this.o.onOpen();
    }
    commit() {
      if (!this.open || this.committing) return;
      const v = this.input.value;
      if (!v.trim()) return;   // unmeasured: what AppKit does with an empty name; the popover stays
      this.committing = true;
      setTimeout(() => { if (this.o.setName) this.o.setName(v); }, SPEC.commitTitle);
      this.hide('commit', SPEC.commitClose);
    }
    hide(reason, delay = 0) {
      if (!this.open) return;
      this.open = false; document.removeEventListener('pointerdown', this.outside, true);
      // the field ends editing at once: no ring, no selection, no caret (impl: Esc and a press outside abort the field editor)
      this.pop.classList.add('rp-off'); this.input.blur(); this.pop.style.pointerEvents = 'none';
      this.play(SPEC.close, delay, false, () => { this.pop.hidden = true; this.anims = null; this.committing = false; });
      clearTimeout(this.timer); this.timer = setTimeout(() => this.setHot(!!this.inside), SPEC.hoverDelay);
      if (this.o.onClose) this.o.onClose(reason);
    }
    // the integrator calls this after it moved the title (a new name, «— Edited» on or off, the block rescaled)
    update() { this.place(); }
    destroy() { document.removeEventListener('pointerdown', this.outside, true); this.pop.remove(); this.chev.remove(); }
  }
  window.RenamePopover = { attach: (o) => new Popover(o), SPEC };
})();

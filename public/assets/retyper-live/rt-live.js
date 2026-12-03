// Retyper, live: variant 1 (his pick, 2026-12-03). TextEdit's Untitled plain-text window alone, the Mac on ABC, «ghbdtn»
// just typed (the page's own sentence); Space makes it «привет», and the visitor types on with his own keyboard. Retyper's own
// detector and session (rt-core.js, ported from the app's source, the app's full word lists) retype a word typed in the wrong
// layout at its end, as the app does on his Mac. Opus 5.5, 2026-12-02; v2, v3 and the input menu removed 2026-12-03.
// Round of his review (2026-12-03, Opus 5.5): the text is a real editor now (TextEdit's own shortcuts, mouse selection, the
// phone's own editing), the window has stock TextEdit's size, the title sits where AppKit puts it beside one button, and the
// closed window comes back by itself with TextEdit's measured open motion.
// SPEC holds every number once with its source: rig = an AppKit window drawn by the window server in Dark (tools/rig.swift,
// rec-2026-12-03/tools/rig-doc.swift, rigt.swift), ak = AppKit Dark values; his = his Mac's defaults (TextEdit Menlo 21,
// layouts ABC, Russian, Ukrainian-PC); rec = his recording of the real TextEdit (2026-12-03); vm = stock TextEdit in a clean
// macOS 27.2 test machine (2026-12-03): all in ~/.local/share/live-blocks/retyper/rec-2026-12-03/spec.md.
(() => {
  'use strict';
  const SPEC = {
    win: { titleH: 32, radius: 15, light: { x: 9, y: 9, d: 14 } },   // rec «Window» (= rig but the corner: 15, not 16)
    // vm «Window size»: a new plain-text document of stock TextEdit (Settings: 96 characters x 30 lines, Menlo Regular 11)
    // opens 656 x 422 pt. His Mac's own (98 x 32 in Menlo 21) opens 1260 x 800: his settings, not the default.
    v1: { W: 656, H: 422 },
    // Stock TextEdit's plain-text font, Menlo Regular 11 (vm «Window size»; his word 2026-12-03: stock, not his Menlo 21).
    // ak (NSLayoutManager on Menlo-Regular 11, tools/m11.swift): line 13, baseline 10, advance 6.6226 (96 of them + 20 =
    // the 656 pt window). Drawn in DejaVu Sans Mono 2.37 (Menlo's open source, the same metrics: upm 2048, hhea 1901/-483,
    // advance 1233) at 11; CSS puts the baseline at 10.31 on a 13 line (half-leading 0.10 + ascent 10.21), ty -0.31 moves it
    // onto AppKit's 10. pad: the text container's inset each side (vm «Selection»: a selected line runs from 10 to W - 10).
    text: { size: 11, line: 13, ty: -0.31, pad: 10 },
    // rec «Title»: beside the three lights (drawn since his word of 2026-12-03, minimise and zoom disabled) «Untitled» ink
    // 85.0-135.0, the dash 140.5-151.5, «Edited» 159.0-195.5 (= AppKit's own window, rig-doc). Inter weights fitted to the ink
    // widths and masses.
    title: { x0: 84, y: 0, y2: 0.25, fs1: 13.5, w1: 700, ls: 0, w2: 435, dw: 800, dx: 140.5, dsx: 0.846, ex: 158, els: 0 },
    // shared/rename-popover/spec.md §5 (vm): a saved document's title is the plain-text document icon (ink 84.5-95.5 x 8-22;
    // NSWorkspace's 16 pt icon, a/doc-icon.png, its ink 2 pt in and 1 pt down) and the name, ink from 102.5 (17.5 right of
    // «Untitled»'s 85); the dash 5.5 and «Edited» 7.5 after the ink before them (rec «Title»: 135.0 | 140.5-151.5 | 159.0).
    // The title field (the rename popover's click target and the chevron's hover area): y 8-24 (AppKit's NSTextField frame).
    saved: { icon: 82.5, iconY: 7, shift: 17.5 }, hit: { y: 8, h: 16 },
    // rec «Caret blink»: after any key the caret stays solid 0.65 s, then a 1.000 s cycle: fade out 0.133 s (linear),
    // off 0.233 s, fade in 0.133 s, on 0.5 s (10 cycles: periods 0.981-1.019 s, holds 0.633-0.658 s).
    blink: { hold: 650, period: 1000, out: 133, off: 233, in: 133 },
    // The traffic lights: the shared module (~/.local/share/live-blocks/shared/traffic-lights: tl.js, tl.css, tl/; its spec
    // has every number). TextEdit has all three; minimise (the Dock) and zoom (full screen) are drawn disabled: pressable,
    // inert (his word 2026-12-03, lights-blue recording).
    // vm «Close and open motion» (TextEdit's own window, 5 closes and 5 new windows, per real frame, scale about the window's
    // centre from the traffic lights' spread, opacity from their colour mass): close grows and fades out in ≈ 67 ms; a new
    // window appears opaque at 0.982 and settles to 1 in ≈ 83 ms.
    close: [67, [[1, 1], [1.017, 0.61], [1.138, 0.18], [1.16, 0.1], [1.16, 0]]],
    open: [83, [[0.982, 1], [0.989, 1], [0.993, 1], [0.995, 1], [0.998, 1], [1, 1]]],
    back: 2000,   // departure (his word 2026-12-03, as Copia's panel): the closed window comes back by itself ≈ 2 s later
  };
  const base = new URL('.', document.currentScript.src).href;
  const R = window.RetyperCore;
  const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && !touchOnly;
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  let detP = null;   // one load for every block on the page
  const layouts = window.RT_LAYOUTS.map((d) => new R.Layout(d));
  const detector = new R.Detector(layouts, null);
  const ready = () => detP || (detP = R.load(base + 'a/').then((d) => { detector.models = d.models; return detector; }));
  // The field that takes the keys is set Q times larger and scaled back by 1/Q: a phone zooms into a field under 16 px.
  const Q = 2;
  const kf = ([ms, rows]) => [rows.map(([s, o], i) => ({ transform: `scale(${s})`, opacity: o, offset: i / (rows.length - 1) })), ms];
  // NSTextView's undo (vm «Undo»): one «Undo Typing» holds every typed character, Space, Return and Delete until the
  // selection is moved or another edit comes (⌥Delete, ⌘Delete, Cut, Paste: each its own). Undo puts the old text back and
  // selects what it restored (or puts the caret where the change was); Redo leaves the caret after what it put back.
  const diff = (a, b) => {
    let p = 0; const n = Math.min(a.length, b.length);
    while (p < n && a[p] === b[p]) p++;
    let s = 0; while (s < n - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
    return [p, a.length - s, b.length - s];   // a[p, ea) became b[p, eb)
  };

  class Block {
    constructor(root) {
      this.root = root;
      this.q = Promise.resolve();
      this.core = new R.Core(detector, 0);   // the Mac on ABC
      if (!onMac && !touchOnly) root.classList.add('rl-foreign');
      if (touchOnly) root.classList.add('rl-touch');
      this.build();
      this.fresh();
      this.fit();
      new ResizeObserver(() => this.fit()).observe(root);
      document.fonts.ready.then(() => { this.fit(); this.render(); }); addEventListener('load', () => this.fit());   // the page above may move
      this.bind();
      ready();
    }

    // A new document with the page's «ghbdtn» just typed in ABC: the state at load and when the window comes back.
    fresh() {
      this.text = ''; this.a = 0; this.f = 0; this.stack = []; this.idx = 0; this.typing = false; this.touched = false;
      if (this.saved || this.docName !== 'Untitled') { this.docName = 'Untitled'; this.saved = false; this.savedIdx = 0; this.layoutTitle(); }
      this.core.reset(); this.core.cur = 0;
      for (const c of 'ghbdtn') this.retype(this.core.letter(layouts[0].key(c)));
      this.render();
    }

    build() {
      const S = SPEC.v1;
      this.room = el('div', 'rl-room', this.root);
      const d = this.desk = el('div', 'rl-desk', this.room);
      this.W = S.W; this.H = S.H;
      for (const [k, v] of Object.entries({ fs: SPEC.text.size + 'px', lh: SPEC.text.line + 'px', ty: SPEC.text.ty + 'px', pad: SPEC.text.pad + 'px', tx0: SPEC.title.x0 + 'px',
        tfs1: SPEC.title.fs1 + 'px', dw: SPEC.title.dw, tw1: SPEC.title.w1, tw2: SPEC.title.w2, tls: SPEC.title.ls + 'px', tty: SPEC.title.y + 'px', tty2: SPEC.title.y2 + 'px', dx: SPEC.title.dx + 'px', dsx: SPEC.title.dsx,
        ex: SPEC.title.ex + 'px', els: SPEC.title.els + 'px', q: Q })) d.style.setProperty('--rl-' + k, v);
      d.style.width = this.W + 'px';
      const w = this.win = el('div', 'rl-win', d);
      Object.assign(w.style, { left: '0px', top: '0px', width: S.W + 'px', height: S.H + 'px' });
      const tb = el('div', 'rl-tb', w);
      this.lights = window.MacTrafficLights.create(tb, { close: () => this.close(), minimize: false, zoom: false, active: false });
      // TextEdit's title: «Untitled» for an unchanged new document, «Untitled — Edited» once it has changes (rec «Title»;
      // vm «Undo»: undone back to the empty document it is «Untitled» again).
      const ti = this.title = el('div', 'rl-title', tb);
      el('span', 'rl-name', ti).textContent = 'Untitled';
      el('span', 'rl-dash', ti).textContent = '—';
      el('span', 'rl-edited', ti).textContent = 'Edited';
      this.icon = el('span', 'rl-icon', ti);
      const pw = el('div', 'rl-title rl-probes', tb); pw.setAttribute('aria-hidden', 'true');
      this.probe = el('span', 'rl-name', pw); this.probe.textContent = 'Untitled';   // «Untitled»'s width: where the rest is measured from
      this.thit = el('div', 'rl-thit'); tb.insertBefore(this.thit, ti); this.thit.setAttribute('role', 'button'); this.thit.setAttribute('aria-label', 'Rename');
      this.docName = 'Untitled'; this.saved = false; this.savedIdx = 0;
      const doc = this.doc = el('div', 'rl-doc', w); doc.setAttribute('aria-hidden', 'true');
      this.selL = el('div', 'rl-sel', doc); this.selR = [el('i', '', this.selL), el('i', '', this.selL), el('i', '', this.selL)];
      this.tx = el('div', 'rl-tx', doc); this.caret = el('span', 'rl-caret', doc);
      // The field that takes the keys and the phone's own editing (selection handles, its Cut / Copy / Paste menu): the same
      // text in the same font and box as the drawn one, invisible; every change is made in the model and drawn above.
      const inp = this.inp = el('textarea', 'rl-input', w);
      for (const [k, val] of Object.entries({ autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Untitled', tabindex: '0' })) inp.setAttribute(k, val);
    }

    fit() {
      const col = this.root.clientWidth; if (!col) return;
      const k = this.k = Math.min(1, col / this.W);
      this.desk.style.height = this.H + 'px';
      this.room.style.height = this.H * k + 'px';
      // The window on whole points, as the window server places it (a fraction would smear every 1 pt line and the text's
      // pixel grid against the measured picture); the room's own fraction (the page's em margins) is taken out too.
      const r = this.room.getBoundingClientRect(), left = (col - this.W * k) / 2;
      const dx = Math.round(r.left + left) - r.left, dy = Math.round(r.top + scrollY) - (r.top + scrollY);
      // by layout (left/top), not a translate: a translated layer is resampled and every edge comes out half a pixel soft.
      this.desk.style.left = dx + 'px'; this.desk.style.top = dy + 'px';
      this.desk.style.transform = k < 1 ? `scale(${k})` : '';
      if (this.tx) this.render();
    }

    // ---- the document: text, selection (anchor a, focus f, UTF-16 offsets as the field has them), undo ----
    sel() { return [Math.min(this.a, this.f), Math.max(this.a, this.f)]; }
    edited() { return this.idx !== this.savedIdx; }   // NSDocument's change count: zero again at the state last saved
    // Every change of the text goes through here: kind 'typing' joins the open «Undo Typing», anything else is its own.
    change(t, a, f, kind) {
      if (t === this.text) { this.a = a; this.f = f; this.render(); return; }
      const now = { t, a, f };
      if (kind === 'typing' && this.typing && this.idx === this.stack.length && this.idx > 0) this.stack[this.idx - 1].after = now;
      else { this.stack.length = this.idx; this.stack.push({ before: { t: this.text, a: this.a, f: this.f }, after: now }); this.idx++; }
      this.typing = kind === 'typing';
      this.text = t; this.a = a; this.f = f;
      this.render(); this.blink();
    }
    replaceSel(ins, kind) { const [s, e] = this.sel(); this.change(this.text.slice(0, s) + ins + this.text.slice(e), s + ins.length, s + ins.length, kind); }
    // Retyper's edit at the caret (the app posts Deletes and characters: to TextEdit that is typing).
    retype(ed) {
      if (!ed) return;
      const [s, e] = this.sel();
      if (s !== e) { this.replaceSel(ed.ins, 'typing'); return; }
      let from = s;
      for (let i = 0; i < ed.del && from > 0; i++) from -= (from > 1 && /[\udc00-\udfff]/.test(this.text[from - 1]) && /[\ud800-\udbff]/.test(this.text[from - 2])) ? 2 : 1;
      this.change(this.text.slice(0, from) + ed.ins + this.text.slice(s), from + ed.ins.length, from + ed.ins.length, 'typing');
    }
    docUndo() {
      if (!this.idx) return;
      const g = this.stack[--this.idx], [p, , eb] = diff(g.after.t, g.before.t);
      this.typing = false;
      this.text = g.before.t; this.a = p; this.f = eb;   // restored text selected, or the caret where the change was
      this.render(); this.blink();
    }
    docRedo() {
      if (this.idx >= this.stack.length) return;
      const g = this.stack[this.idx++], [, , eb] = diff(g.before.t, g.after.t);
      this.typing = false;
      this.text = g.after.t; this.a = this.f = eb;
      this.render(); this.blink();
    }

    // ---- drawing ----
    // Where the caret stands before offset i: x in the window's pt, line number. A character's own box gives it; a line end
    // (a newline or the end) takes the right edge of the character before; after a newline, the next line's start.
    pos(i) {
      const t = this.text, n = this.tx.firstChild, P = SPEC.text.pad;
      if (!n || !t.length) return { x: P, line: 0 };
      const box = this.doc.getBoundingClientRect(), k = this.k || 1, top = this.doc.scrollTop, L = SPEC.text.line;
      const rect = (j) => { const r = document.createRange(); r.setStart(n, j); r.setEnd(n, j + 1); const rs = r.getClientRects(); return rs[0] || r.getBoundingClientRect(); };
      const lineOf = (r) => Math.floor((((r.top + r.bottom) / 2 - box.top) / k + top) / L);
      // x from the column, not the box: WebKit reports a character's box on whole CSS px (0.85 pt off at Menlo 11's 6.62 pt
      // advance), while it draws the glyphs on their fractional advances (= AppKit's). The box still gives the line, and the
      // x itself where a glyph is not DejaVu's (a fallback face, a wide character): there the column would be wrong.
      const ADV = SPEC.text.size * 1233 / 2048;
      const at = (j, right) => {
        const r = rect(j), ln = lineOf(r), bx = ((right ? r.right : r.left) - box.left) / k;
        let st = j; while (st > 0 && t[st - 1] !== '\n' && lineOf(rect(st - 1)) === ln) st--;
        let c = 0; for (let q = st; q < j + (right ? 1 : 0); q++) c = t[q] === '\t' ? (Math.floor(c / 8) + 1) * 8 : c + 1;
        const cx = P + c * ADV;
        return { x: Math.abs(cx - bx) < 1 ? cx : bx, line: ln };
      };
      if (i < t.length && t[i] !== '\n') return at(i, false);
      if (i === 0) return { x: P, line: 0 };
      if (t[i - 1] !== '\n') return at(i - 1, true);
      let j = i - 1, c = 0; while (j >= 0 && t[j] === '\n') { c++; j--; }
      return { x: P, line: (j < 0 ? -1 : at(j, false).line) + c };
    }
    render(again) {
      if (this.tx.textContent !== this.text) this.tx.textContent = this.text;
      if (this.title.classList.contains('rl-clean') === this.edited()) { this.title.classList.toggle('rl-clean', !this.edited()); this.layoutTitle(); }
      const [s, e] = this.sel(), L = SPEC.text.line, P = SPEC.text.pad, W = this.W;
      const p1 = this.pos(s), p2 = s === e ? p1 : this.pos(e);
      // The caret: 2 pt on the insertion point, the line's height; hidden while something is selected (NSTextView).
      this.caret.style.left = p1.x - 1 + 'px'; this.caret.style.top = p1.line * L + 'px';
      this.root.classList.toggle('rl-range', s !== e);
      // The selection as NSTextView draws it (vm «Selection»): line-high bands; a line the selection runs past fills to the
      // container's edge (W - 10), the lines between fill from 10 to W - 10.
      const band = (b, x1, x2, l1, l2) => { Object.assign(b.style, { left: x1 + 'px', width: Math.max(0, x2 - x1) + 'px', top: l1 * L + 'px', height: Math.max(0, l2 - l1) * L + 'px' }); };
      const [b1, b2, b3] = this.selR;
      if (s === e) { band(b1, 0, 0, 0, 0); band(b2, 0, 0, 0, 0); band(b3, 0, 0, 0, 0); }
      else if (p1.line === p2.line) { band(b1, p1.x, p2.x, p1.line, p1.line + 1); band(b2, 0, 0, 0, 0); band(b3, 0, 0, 0, 0); }
      else { band(b1, p1.x, W - P, p1.line, p1.line + 1); band(b2, P, W - P, p1.line + 1, p2.line); band(b3, P, p2.x, p2.line, p2.line + 1); }
      // Keep the focus end in view, as NSTextView scrolls to the selection.
      const pf = this.f === s ? p1 : p2, vh = this.doc.clientHeight; let st = this.doc.scrollTop;
      if (pf.line * L < st) st = pf.line * L; else if ((pf.line + 1) * L > st + vh) st = (pf.line + 1) * L - vh;
      if (vh && !again && st !== this.doc.scrollTop) { this.doc.scrollTop = st; return this.render(true); }   // a closed window has no view
      this.syncInput();
    }
    syncInput() {
      const inp = this.inp;
      if (this.composing) return;
      if (inp.value !== this.text) inp.value = this.text;
      const [s, e] = this.sel(), dir = this.f < this.a ? 'backward' : 'forward';
      if (inp.selectionStart !== s || inp.selectionEnd !== e || (s !== e && inp.selectionDirection !== dir)) {
        if (document.activeElement === inp) inp.setSelectionRange(s, e, dir); else { inp.selectionStart = s; inp.selectionEnd = e; }
      }
      if (inp.scrollTop !== this.doc.scrollTop * Q) inp.scrollTop = this.doc.scrollTop * Q;
    }
    // The caret's blink (SPEC.blink, measured): solid for `hold` after a key, then fading out and in every `period`. One WAAPI
    // animation, restarted by every key and every move of the caret, so it can be seeked frame by frame like the recording.
    blink() {
      if (this.blinkA) this.blinkA.cancel();
      if (!this.active) return;
      const B = SPEC.blink, P = B.period;
      this.blinkA = this.caret.animate([
        { opacity: 1, offset: 0 }, { opacity: 0, offset: B.out / P }, { opacity: 0, offset: (B.out + B.off) / P },
        { opacity: 1, offset: (B.out + B.off + B.in) / P }, { opacity: 1, offset: 1 }],
        { duration: P, delay: B.hold, iterations: Infinity, easing: 'linear' });
    }

    // ---- keys and the field ----
    // Keys are handled in order; a word end waits for the language models (the app's full lists: 6.9 MB raw, ≈ 1.5 MB as the Worker serves them compressed, loaded at the start).
    run(fn, needModels) {
      if (!needModels && !detector.models) { this.q = this.q.then(fn); return; }
      this.q = needModels ? this.q.then(ready).then(fn) : this.q.then(fn);
    }
    letter(k) { this.run(() => this.retype(this.core.letter(k))); }
    boundary(ch) { this.run(() => this.retype(this.core.boundary(ch)), true); }
    backspace() {
      this.run(() => {
        const [s, e] = this.sel();
        this.core.backspace();   // Retyper forgets the last key whatever the Delete removes
        if (s !== e) this.replaceSel('', 'typing'); else if (s > 0) this.retype({ del: 1, ins: '' });
      });
    }
    // ⌘Z: right after an automatic fix Retyper takes it and types the word back (and remembers it); otherwise it reaches
    // TextEdit, whose Undo takes back the last group. ⇧⌘Z: TextEdit's Redo.
    undo() { this.run(() => { const ed = this.core.undo(); if (ed) this.retype(ed); else { this.core.reset(); this.docUndo(); } }, true); }
    redo() { this.run(() => { this.core.reset(); this.docRedo(); }); }
    // A character from a phone's keyboard or an IME: the key that gives it in one of his layouts, as a keyboard sends it.
    char(c) {
      if (c === ' ') return this.boundary(' ');
      if (c === '\n') return this.boundary('\n');
      for (const L of layouts) { const k = L.key(c); if (k) return this.letter(k); }
      this.run(() => { this.core.reset(); this.replaceSel(c, 'typing'); });   // not a key of his layouts: typed as it is
    }
    // The field's selection moved by the browser's own editing (a click, a drag, arrows with ⌥ ⌘ ⇧, ⌘A, a phone's handles):
    // taken into the model; a move of the caret ends what Retyper remembers and closes the «Undo Typing».
    pull() {
      const inp = this.inp; if (this.composing || inp.value !== this.text) return;
      if (performance.now() < this.keepUntil) { this.syncInput(); return; }   // the press that brought the window forward
      const s = inp.selectionStart, e = inp.selectionEnd, back = inp.selectionDirection === 'backward';
      const [a, f] = back ? [e, s] : [s, e];
      if (a === this.a && f === this.f) { if (inp.scrollTop !== this.doc.scrollTop * Q) { this.doc.scrollTop = inp.scrollTop / Q; this.render(); } return; }
      this.a = a; this.f = f; this.typing = false; this.core.reset();
      this.render(); this.blink();
    }
    // A change the browser made itself (⌥Delete, ⌘Delete, fn-Delete, ⌃K, ⌃T, ⌃Y, a drop, a phone's replacement): taken as
    // the field has it, its own undo group (Delete forward joins the typing, as in NSTextView).
    settle(type) {
      const inp = this.inp, v = inp.value; if (v === this.text) return this.pull();
      const s = inp.selectionStart, e = inp.selectionEnd, back = inp.selectionDirection === 'backward';
      this.core.reset();
      this.change(v, back ? e : s, back ? s : e, /^delete(Content)(Forward|Backward)$/.test(type || '') ? 'typing' : 'other');
    }

    setActive(on) {
      if (on === this.active) return;
      this.active = on; this.root.classList.toggle('rl-active', on); this.lights.setActive(on);
      this.blink();
    }

    bind() {
      const inp = this.inp;
      this.keepUntil = 0;
      // A press in the window makes it the active one. Departure (accepted by him 2026-12-03): the press that first brings
      // the window forward keeps the caret where it is and the staged «ghbdtn» in Retyper's memory, so a visitor who clicks
      // before pressing Space still sees it fixed; every later press places the caret and selects as in TextEdit (the
      // field's own clicks, double and triple clicks, drags, ⇧-clicks) and ends what Retyper remembers, as a click does.
      this.win.addEventListener('pointerdown', (e) => {
        this.lastPointer = e.pointerType;
        if (this.lights.root.contains(e.target) && e.target.closest('.mtl-b')) return;   // the lights do not bring the window forward
        const first = !this.active;
        if (first) this.keepUntil = performance.now() + 700;
        this.setActive(true);
        if (!this.touched) this.touched = true;
        if (e.target !== inp || (first && e.pointerType === 'mouse')) { e.preventDefault(); inp.focus({ preventScroll: true }); this.syncInput(); }
        this.blink();
      });
      inp.addEventListener('mousedown', (e) => { if (performance.now() < this.keepUntil) e.preventDefault(); });
      // That press ends with its click (a finger's caret is placed then): from there on, the field's selection is the visitor's.
      inp.addEventListener('click', () => { if (this.keepUntil) { this.syncInput(); setTimeout(() => { this.keepUntil = 0; }, 50); } });
      inp.addEventListener('focus', () => { this.setActive(true); this.syncInput(); });
      // the rename popover's field takes the focus without making the window inactive (it is the window's own popover)
      inp.addEventListener('blur', (e) => { if (!(e.relatedTarget && this.desk.contains(e.relatedTarget))) this.setActive(false); });
      addEventListener('pointerdown', (e) => { if (!this.root.contains(e.target)) this.setActive(false); }, true);
      inp.addEventListener('keydown', (e) => { this.keepUntil = 0; this.keydown(e); });
      document.addEventListener('selectionchange', () => { if (document.activeElement === inp) this.run(() => this.pull()); });
      inp.addEventListener('select', () => this.run(() => this.pull()));
      inp.addEventListener('keyup', () => this.run(() => this.pull()));
      inp.addEventListener('pointerup', () => this.run(() => this.pull()));
      inp.addEventListener('scroll', () => { if (inp.scrollTop !== this.doc.scrollTop) this.run(() => this.pull()); });
      inp.addEventListener('beforeinput', (e) => {
        const t = e.inputType;
        if (t === 'historyUndo') { e.preventDefault(); this.undo(); return; }
        if (t === 'historyRedo') { e.preventDefault(); this.redo(); return; }
        if (e.isComposing || t === 'insertCompositionText') return;
        if (t === 'insertText') { e.preventDefault(); for (const c of e.data || '') this.char(c); return; }
        if (t === 'insertParagraph' || t === 'insertLineBreak') { e.preventDefault(); this.boundary('\n'); return; }
        if (t === 'deleteContentBackward') { e.preventDefault(); this.backspace(); return; }
        this.nativeType = t;   // the browser edits; `input` takes the result
      });
      inp.addEventListener('input', (e) => { if (e.isComposing || this.composing) return; const t = this.nativeType; this.nativeType = null; this.run(() => this.settle(t)); });
      // An IME or a phone's composing keyboard: the word it commits is typed key by key, so Retyper sees it.
      inp.addEventListener('compositionstart', () => { this.composing = true; });
      inp.addEventListener('compositionend', () => {
        this.composing = false;
        this.run(() => {
          const v = inp.value; if (v === this.text) return;
          const [p, ea, eb] = diff(this.text, v), ins = v.slice(p, eb);
          this.a = p; this.f = ea;
          if (ea > p) this.replaceSel('', 'typing'); else this.render();
          for (const c of ins) this.char(c);
        });
      });
      // The clipboard, through the browser's own copy / cut / paste events (⌘C ⌘X ⌘V, the phone's menu): the real one.
      inp.addEventListener('copy', (e) => { const [s, en] = this.sel(); if (s === en) return; e.preventDefault(); e.clipboardData.setData('text/plain', this.text.slice(s, en)); });
      inp.addEventListener('cut', (e) => {
        const [s, en] = this.sel(); if (s === en) return;
        e.preventDefault(); e.clipboardData.setData('text/plain', this.text.slice(s, en));
        this.run(() => { this.core.reset(); this.replaceSel('', 'other'); });
      });
      inp.addEventListener('paste', (e) => {
        e.preventDefault();
        const t = (e.clipboardData && e.clipboardData.getData('text/plain') || '').replace(/\r\n?/g, '\n');
        if (t) this.run(() => { this.core.reset(); this.replaceSel(t, 'other'); });
      });
      // A trackpad or wheel over a text longer than the window scrolls it, as NSTextView does; otherwise the page scrolls.
      this.win.addEventListener('wheel', (e) => {
        const d = this.doc; if (d.scrollHeight <= d.clientHeight) return;
        e.preventDefault(); d.scrollTop += e.deltaY; inp.scrollTop = d.scrollTop * Q;
      }, { passive: false });
      // The title opens TextEdit's rename popover, the Name row only (his word 2026-12-03; shared/rename-popover): Enter renames
      // (the document is saved: the icon, the name, no «— Edited»), Esc or a press outside cancels.
      this.rename = window.RenamePopover.attach({ windowEl: this.win, container: this.desk, titleEl: this.thit, hoverEl: this.thit,
        titleBarEl: this.win.querySelector('.rl-tb'), chevronX: () => this.chevX(), getName: () => this.docName, k: () => this.k || 1, freshDim: true,
        setName: (n) => { this.docName = n; this.saved = true; this.savedIdx = this.idx; this.typing = false; this.layoutTitle(); this.render(); },
        onOpen: () => { this.core.reset(); this.setActive(true); },
        onClose: (why) => { if (why === 'commit' || why === 'escape') { inp.focus({ preventScroll: true }); this.syncInput(); } } });
      this.layoutTitle();
      document.fonts.ready.then(() => this.layoutTitle());
      // TextEdit's context menu leads out of the block (Font, Spelling, Services…): none with a mouse. A finger's long press
      // keeps the phone's own selection and edit menu.
      this.root.addEventListener('contextmenu', (e) => { if (this.lastPointer !== 'touch') e.preventDefault(); });
    }

    // The title's pieces placed from the name's own width (SPEC.title, SPEC.saved), the click area over them, the chevron after.
    layoutTitle() {
      const ti = this.title; if (!ti) return;
      const [nm, da, ed] = ti.children, T = SPEC.title, k = this.k || 1;
      if (nm.textContent !== this.docName) nm.textContent = this.docName;
      ti.classList.toggle('rl-saved', this.saved);
      const x0 = T.x0 + (this.saved ? SPEC.saved.shift : 0);
      nm.style.left = x0 + 'px'; this.icon.style.left = SPEC.saved.icon + 'px'; this.icon.style.top = SPEC.saved.iconY + 'px';
      const w = nm.getBoundingClientRect().width / k, w0 = this.probe.getBoundingClientRect().width / k;
      const dx = x0 + w - w0 - T.x0;   // how far the name's end moved from where «Untitled» ends
      da.style.left = T.dx + dx + 'px'; ed.style.left = T.ex + dx + 'px';
      const clean = ti.classList.contains('rl-clean');
      const right = clean ? x0 + w : T.ex + dx + ed.getBoundingClientRect().width / k;
      this.chevAt = right + (clean ? 4 : 4.5);   // rename-popover spec §2: 4 pt after the title's ink, 4.5 after «Edited»
      Object.assign(this.thit.style, { left: (this.saved ? SPEC.saved.icon : x0) - 2 + 'px', width: this.chevAt + 8 + 2 - ((this.saved ? SPEC.saved.icon : x0) - 2) + 'px', top: SPEC.hit.y + 'px', height: SPEC.hit.h + 'px' });
      if (this.rename) this.rename.update();
    }
    chevX() { return this.chevAt || 0; }

    close() {
      if (this.closing) return;
      this.closing = true;
      this.core.reset();
      const [k, ms] = kf(SPEC.close);
      this.winA = this.win.animate(k, { duration: ms, easing: 'linear', fill: 'forwards' });
      this.winA.finished.then(() => {
        this.root.classList.add('rl-closed'); this.inp.blur(); this.setActive(false); this.lights.reset(); this.winA.cancel();
        this.backT = setTimeout(() => this.reopen(), SPEC.back);
      }, () => {});
    }
    reopen() {
      this.run(() => {
        this.root.classList.remove('rl-closed'); this.closing = false;
        this.fresh();
        const [k, ms] = kf(SPEC.open);
        this.winA = this.win.animate(k, { duration: ms, easing: 'linear' });
      });
    }

    keydown(e) {
      if (e.isComposing || e.keyCode === 229) return;   // a phone keyboard or an IME: beforeinput / input
      if (/^(Meta|Control|Alt|Shift|CapsLock|Fn|OS)/.test(e.key)) return;   // a modifier alone changes nothing (flagsChanged)
      const cmd = onMac ? e.metaKey : (e.ctrlKey || e.metaKey);
      if (cmd && e.code === 'KeyZ' && !e.altKey) { e.preventDefault(); if (e.shiftKey) this.redo(); else this.undo(); return; }   // ⌘Z, ⇧⌘Z
      if (!onMac && e.ctrlKey && e.code === 'KeyY') { e.preventDefault(); this.redo(); return; }
      // Every other shortcut with ⌘ or ⌃ is the browser's own editing of the field (⌘A, ⌘C ⌘X ⌘V through the clipboard
      // events, ⌘← ⌘→ ⌘↑ ⌘↓, ⌘Delete, ⌃A ⌃E ⌃K ⌃T ⌃Y ⌃H ⌃D…: on a Mac these follow the system's key bindings); the
      // browser's own shortcuts pass. Retyper forgets the typing at any of them.
      if (e.metaKey || e.ctrlKey) { this.core.reset(); return; }
      const [s, en] = this.sel();
      if (e.altKey && R.CODE[e.code] != null) { e.preventDefault(); this.core.reset(); return; }   // ⌥ + a letter: types nothing (departure)
      if (e.altKey) { this.core.reset(); return; }   // ⌥← ⌥→ ⌥↑ ⌥↓, ⌥Delete: the field's own
      if (e.code === 'Space') { e.preventDefault(); if (s !== en) this.core.reset(); this.boundary(' '); return; }
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.key === 'Enter') { e.preventDefault(); if (s !== en) this.core.reset(); this.boundary('\n'); return; }
      if (e.code === 'Tab') { if (e.shiftKey) return; e.preventDefault(); if (s !== en) this.core.reset(); this.boundary('\t'); return; }
      if (e.code === 'Backspace') { e.preventDefault(); this.backspace(); return; }
      const c = R.CODE[e.code];
      if (c != null) { e.preventDefault(); if (s !== en) this.core.reset(); this.letter({ code: c, shift: e.shiftKey, caps: e.getModifierState && e.getModifierState('CapsLock') }); return; }
      if (e.key === 'Unidentified' || e.key === 'Process') return;
      if (e.key === 'Escape') { e.preventDefault(); this.core.reset(); return; }   // complete: (a list not drawn)
      this.core.reset();   // arrows, Home, End, Page keys, fn-Delete: the field's own (NSTextView's bindings)
    }

  }
  window.retyperLive = [...document.querySelectorAll('[data-retyper-live]')].map((r) => new Block(r));
})();

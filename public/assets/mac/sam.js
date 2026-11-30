// Save as Markdown on the shared Mac (mac.js): Safari shows Wikipedia's «Markdown», the whole article; a right-click on the
// page offers «Save as Markdown» and the file lands on the desktop as «YYYY-MM-DD HH-MM-SS Markdown.md»; a double-click opens
// it in TextEdit with the Markdown the app wrote for that page. Text on the page selects as in Safari (drag, double click a
// word, triple click a paragraph, ⌘A), copies (⌘C, Copy) and, selected, saves as the app's Services helper writes it.
// Every file's text is the app's own output where the app could be run on it (sam-data.js says how it was made).
// Opus 5.5, 2026-11-29; round 2 the same day, after his review recording of 10:12 (the toolbar is only the address field,
// menus hold only what works, the whole article, selection and copy, TextEdit's own opening, tiling at the screen's edges,
// resizing, Notification Center under the clock); round 3 after his recording of 12:38 (selection painted as Safari 27's
// WebKit paints it on this page, letter by letter; the Dock always shown; right-click menus wherever a Mac has them; sleep
// instant; every menu item works or is dimmed, by the engine's rule).
// What does nothing here is not drawn (rules.md, section 5).
(() => {
  const S = (window.MAC_SCENES = window.MAC_SCENES || {});
  S['save-as-markdown'] = (Mac, K) => {
    const { BASE, M, ease, spring, still, touchOnly, onMac, el, wait, GLYPH } = K;
    const D = window.SAM_DATA, MB = 33;
    // Safari's window. Measured in the test machine with his Dock (hidden): 202, 104, 1324 x 940. A visitor's Dock stays on
    // screen (his word 2026-11-29 12:38), so the window keeps that width and the measured 36 pt clear of the menu bar and of
    // the Dock's top (unmeasured with a shown Dock: 855 tall).
    const SAF = { x: 202, y: 69, w: 1324, h: 855 }, TBH = 52;
    // His TextEdit window: where and how big it opened his file (2026-11-29 08:51; the same frame in his recording of 10:18).
    const TED = { x: 185, y: 82, w: 1260, h: 800 };
    // Context menus from Safari: the menu's corner 1 pt right of and 5.75 pt above the click (his two menus: +0.5/-6, +1.5/-5.5).
    const CTX_DX = 1, CTX_DY = -5.75;
    // A word: [x, y, w, h, block, text, saved (0 | 1 = inside a link | {md, t} the helper's own file when it differs), start
    // and end in its block's text, its link's index or -1]. A block: [x, y, w, h, id, md, title, text] (sam-data.js).
    const WS = 7, WE = 8, WL = 9, BT = 7;
    const two = (n) => String(n).padStart(2, '0');
    const stamp = (d, sep) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}${sep}${two(d.getMinutes())}`;
    // MarkdownFile.fileName (Shared/MarkdownFile.swift), the same steps: unsafe characters to spaces, spaces squeezed, no
    // leading dot, at most 80 characters, cut at a word when one ends after the 40th.
    const fileName = (t) => {
      let n = t.split(/[/:\\\n\r\t"<>|?*]/).join(' ').split(' ').filter(Boolean).join(' ');
      while (n.startsWith('.')) n = n.slice(1);
      if ([...n].length > 80) { const cut = [...n].slice(0, 80).join(''); const sp = cut.lastIndexOf(' '); n = sp > 40 ? cut.slice(0, sp) : cut; }
      return n.trim();
    };
    // SaveService.title and visibleText (the helper's code, the same patterns in the same order): the first line with a letter
    // or a digit, as a person reads it, names the file.
    const visible = (line) => {
      let t = line; const sub = (re, w) => { t = t.replace(re, w); };
      const tx = String.raw`((?:\\.|[^\]\\])*)`, url = String.raw`\((?:\\.|[^)\\])*\)`;
      sub(new RegExp(String.raw`!\[` + tx + String.raw`\]` + url, 'g'), '');
      sub(new RegExp(String.raw`\[\\?\[[0-9a-z]{1,4}\\?\]\]` + url, 'g'), '');
      sub(new RegExp(String.raw`\[` + tx + String.raw`\]` + url, 'g'), '$1');
      sub(/<((?:https?|mailto):[^>\s]+)>/g, '$1');
      sub(/\[[0-9]{1,4}\]|\[[a-z]\]/g, '');
      sub(/^\s*(?:>\s*)+/, ''); sub(/^\s*#{1,6}\s+/, ''); sub(/^\s*(?:[-*+]|[0-9]{1,9}[.)])\s+(?:\[[ xX]\]\s+)?/, '');
      sub(/`+([^`]*)`+/g, '$1'); sub(/(\*\*|__|~~)(?=\S)(.+?)(?<=\S)\1/g, '$2');
      sub(/(?<![\w*])\*(?=\S)(.+?)(?<=\S)\*(?![\w*])/g, '$1'); sub(/(?<![\w_])_(?=\S)(.+?)(?<=\S)_(?![\w_])/g, '$1');
      sub(/\\([\\`*_{}\[\]()#+\-.!|<>~])/g, '$1');
      if (t.includes('|')) sub(/\s*\|\s*/g, ' ');
      return t.replace(/^[#>*\-_`|~ \t]+|[#>*\-_`|~ \t]+$/g, '');
    };
    const titleOf = (md) => {
      for (const line of md.split(/\r?\n/)) { const t = visible(line); if (/[\p{L}\p{Nd}]/u.test(t)) return [...t].slice(0, 200).join(''); }
      return (md.split(/\r?\n/).find(Boolean) || '').slice(0, 200);
    };
    const CHEV = '<svg viewBox="0 0 9 6"><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="#a0a0a0" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // The page's lines, measured in Safari's own WebKit and grouped by tools/build_data.py (D.lines: top, content bottom,
    // the first and last glyph's x, block, words [i0, i1)); words that cannot be selected (Wikipedia's «[ edit ]», the
    // references' hidden «Jump up to») are in no line and are never hit, drawn or copied.
    const W = D.words, B = new Map(), LINES = D.lines.map(([top, bot, x0, x1, b, i0, i1]) => ({ top, bot, x0, x1, b, i0, i1 }));
    const EX0 = 10, EX1 = 11, LN = 12, OFF = 13, EDG = 14, CELLS = D.cells || [];
    const wlen = (i) => W[i][5].length;
    const EDGES = W.map((w) => (w[EDG] ? w[EDG].split(',').map((v) => v / 4) : []));
    const edge = (i, c) => (c <= 0 ? 0 : c >= wlen(i) ? W[i][2] : EDGES[i][c - 1]);
    W.forEach((w, i) => { if (w[OFF]) return; let b = B.get(w[4]); if (!b) B.set(w[4], (b = { i0: i, i1: i, lines: [] })); b.i1 = i + 1; });
    LINES.forEach((L, j) => { const b = B.get(L.b); if (b) b.lines.push(L); L.j = j;
      // Safari paints a line from the previous line's foot in the same block (its first line from its own top) to its own
      // foot: within a paragraph the rows touch, between blocks nothing is filled (measured 2026-11-29, src/wiki/probe2.json).
      const p = LINES[j - 1]; L.ptop = p && p.b === L.b ? p.bot : L.top; });
    const BLK = new Map(D.blocks.map((b) => [b[4], b]));

    const SAM_DOES = new Set(['Save as Markdown', 'Reload Page', 'Copy', 'Cut', 'Paste', 'Undo', 'Redo', 'Select All', 'Open Link in New Tab',
      'Copy Link', 'Close Window', 'Close', 'Minimize', 'Zoom', 'Fill', 'Bring All to Front', 'Markdown - Wikipedia', 'Hide Safari',
      'Hide TextEdit', 'Quit Safari', 'Quit TextEdit', 'Open', 'Sleep', 'Move to Trash', 'Undo Trash', 'Show All Windows', 'Hide', 'Quit']);
    return class SamMac extends Mac {
      constructor(root) {
        super(root);
        // Keys reach the Mac only after a click in it (⌘A and ⌘C, as Safari and TextEdit answer them); the page around it keeps its own.
        root.tabIndex = -1;
        // Wikipedia's text is CC BY-SA 4.0: the block names its source and licence (no visible caption: rules.md, section 5).
        root.setAttribute('aria-label', 'A Mac showing Save as Markdown at work. The article “Markdown” is from Wikipedia, ' +
          'https://en.wikipedia.org/wiki/Markdown, by its contributors, under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).');
        root.addEventListener('keydown', (e) => this.key(e));
      }
      firstFrame() { return null; }
      put(f) { if (f) this.f = { ...f }; }
      label() {}

      // —— drawing ——
      build() {
        this.mode = 'sam'; this.app = 'Safari'; this.files = []; this.wins = []; this.running = { Safari: true, TextEdit: false };
        const r = this.root; r.innerHTML = '';
        const desk = this.desk = el('div', 'desk'); r.append(desk);
        Object.assign(desk.style, { width: this.W + 'px', height: this.H + 'px' });
        this.mb = el('div', 'mb'); this.ml = el('div', 'ml'); this.mr = el('div', 'mr');
        this.mb.append(this.ml, this.mr); desk.append(this.mb);
        this.ck = el('div', 'ck', '<span class="dt"></span><span class="tm"></span>'); this.mr.append(this.ck);
        this.icons = el('div', 'icons'); desk.append(this.icons);
        this.dock = el('div', 'dock'); desk.append(this.dock);
        this.night = el('div', 'night'); desk.append(this.night);
        this.safari = this.makeSafari(); this.paintDock();
        this.win = this.safari.el; this.state = 'open';   // the engine's single-window fields, kept harmless
        this.tls = { classList: { remove() {}, add() {} } };
      }
      paintDock() {
        const t = (name, img) => `<div class="tile" data-t="${name}"><img src="${img}" alt=""></div>`;
        this.dock.innerHTML = t('Safari', BASE + 'a/sam/safari.png') +
          (this.running.TextEdit ? t('TextEdit', BASE + 'a/sam/textedit.png') : '');
      }
      lights() { return `<div class="tls"><div class="tl r" data-b="close">${GLYPH.r}</div><div class="tl y" data-b="mini">${GLYPH.y}</div><div class="tl g" data-b="full">${GLYPH.g}</div></div>`; }
      // Safari's toolbar is its lights and the address field only (his word 2026-11-29 10:17: «кнопок вообще никаких может не
      // быть, просто строка»): none of the toolbar's buttons would do anything here.
      makeSafari() {
        const w = { kind: 'Safari', app: 'Safari', f: { ...SAF }, title: 'Markdown - Wikipedia', onStart: false };
        const e = w.el = el('div', 'win sam sw');
        e.innerHTML = `<div class="pane"><div class="view"><div class="pgs"><div class="pg" style="width:${D.page.w}px;height:${D.page.h}px"><img src="${BASE + D.page.src}" alt="Wikipedia's article «Markdown» in Safari"></div></div><div class="start" hidden><h2>Favorites</h2><div class="favs"><div class="fav" data-fav="wiki"><div class="fav-ic"><img src="${BASE}a/sam/favicon.png" alt=""></div><span>Markdown</span></div></div></div></div>
          <div class="tb">${this.lights()}<div class="fld"><div class="in"><img src="${BASE}a/sam/favicon.png" alt=""><span class="u">${D.url.replace(/^https:\/\//, '')}</span></div></div></div></div>`;
        this.desk.insertBefore(e, this.dock); w.view = e.querySelector('.view'); w.pgs = e.querySelector('.pgs'); w.pg = e.querySelector('.pg'); w.bar = e.querySelector('.tb');
        w.fld = e.querySelector('.fld'); w.start = e.querySelector('.start'); w.urlEl = e.querySelector('.fld .u');
        this.wins.push(w); this.place(w); return w;
      }
      setSafariStart(on) {
        const w = this.safari; w.onStart = !!on;
        w.el.classList.toggle('on-start', w.onStart);
        w.start.hidden = !w.onStart; w.pgs.hidden = w.onStart;
        w.urlEl.textContent = w.onStart ? 'Search or enter website name' : D.url.replace(/^https:\/\//, '');
        w.title = w.onStart ? 'Start Page' : 'Markdown - Wikipedia';
        if (w.onStart) this.clearSel(); else w.view.scrollTop = 0;
        this.paint();
      }
      makeTextEdit(file) {
        const n = this.wins.filter((x) => x.kind === 'TextEdit').length;
        // A second document cascades (unmeasured: 22 pt right and down, AppKit's usual step).
        const w = { kind: 'TextEdit', app: 'TextEdit', file, f: { ...TED, x: TED.x + 22 * n, y: TED.y + 22 * n }, title: file.name };
        const e = w.el = el('div', 'win sam tw');
        e.innerHTML = `<div class="pane"><textarea spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="${file.name}"></textarea>
          <div class="tbar">${this.lights()}<div class="tt"><img src="${BASE}a/sam/md-proxy.png" alt=""><span>${file.name}</span>${CHEV}</div></div></div>`;
        const ta = w.ta = e.querySelector('textarea'); ta.value = file.md;
        if (touchOnly) ta.readOnly = true;   // a finger reads and selects; the phone's keyboard stays away
        w.bar = e.querySelector('.tbar');
        this.desk.insertBefore(e, this.dock); this.wins.push(w); this.place(w); return w;
      }
      place(w) {
        const s = w.el.style, f = w.f; s.left = f.x + 'px'; s.top = f.y + 'px'; s.width = f.w + 'px'; s.height = f.h + 'px';
        if (w.fld) {
          // Safari's address field grows with the window: 280 pt at 1100, 415 at 1728 on his Mac (a line through both;
          // between them unmeasured), centred; never wider than the window leaves room for, beside its lights.
          const fw = Math.max(120, Math.min(Math.round(0.21576 * f.w + 42.15), f.w - 200));
          Object.assign(w.fld.style, { width: fw + 'px', left: Math.max(96, (f.w - fw) / 2) + 'px' });
          // The page is a picture of Safari's at the default window's width. A wider window centres it on the page's colour
          // (Wikipedia's limited width does centre it); a narrower one shows it whole, smaller (Safari would reflow the
          // article instead: approximate, but nothing of it is cut off).
          const k = w.k = Math.min(1, f.w / D.page.w);
          Object.assign(w.pgs.style, { width: D.page.w * k + 'px', height: D.page.h * k + 'px' });
          w.pg.style.transform = k < 1 ? `scale(${k})` : '';
        }
      }
      paint() {
        this.paintMenuBar();
        const front = this.frontWin();
        for (const w of this.wins) { w.el.classList.toggle('idle', w !== front || this.app !== w.app); w.el.hidden = !!(w.mini || w.closed || this.hidden[w.app]); }
        for (const f of this.files) f.el.classList.toggle('dim', this.app !== 'Finder');
      }
      get hidden() { return (this._hidden = this._hidden || {}); }
      frontWin() { const v = this.wins.filter((w) => !w.mini && !w.closed && !this.hidden[w.app]); return v[v.length - 1] || null; }
      raise(w) {
        const i = this.wins.indexOf(w); if (i >= 0) this.wins.splice(i, 1); this.wins.push(w);
        if (w.el.nextSibling !== this.dock) this.desk.insertBefore(w.el, this.dock);
        this.hidden[w.app] = false; this.app = w.app; this.paint();
      }
      focusApp(app) {
        if (this.app === app) return; this.closeMenu(true); this.app = app;
        if (app !== 'Finder') { this.hidden[app] = false; const ws = this.wins.filter((w) => w.app === app && !w.mini && !w.closed); if (ws.length) this.raise(ws[ws.length - 1]); }
        this.paint();
      }
      safariShown() { const w = this.safari; return !w.closed && !w.mini && !this.hidden.Safari; }
      safariArticle() { return this.safariShown() && !this.safari.onStart; }

      // —— the page: hit-testing, selection ——
      hitLink(p) { return D.links.find((l) => p.x >= l[0] && p.x <= l[0] + l[2] && p.y >= l[1] && p.y <= l[1] + l[3]); }
      hitWord(p) { return W.findIndex((w) => !w[OFF] && p.x >= w[0] - 1 && p.x <= w[0] + w[2] + 1 && p.y >= w[1] && p.y <= w[1] + w[3]); }
      // a point in page coordinates from a pointer on the Safari window
      pagePt(q) {
        const w = this.safari, k = w.k || 1, off = Math.max(0, (w.f.w - D.page.w * k) / 2);
        return { x: (q.x - w.f.x - off) / k, y: (q.y - w.f.y - TBH + w.view.scrollTop) / k };
      }
      // The caret a pointer puts between words: on the line it is over (or the nearest one), before the first word whose
      // middle lies right of it.
      // The caret a pointer puts, as Safari's drag does it, between letters: [word, letters before it]. On the line under the
      // pointer, else the nearest one (above or below by its distance, beside it by the gap: a pointer in the margin left of
      // a paragraph takes its line's start); within it the nearest letter edge (measured per letter, D.words[][EDG]).
      caretAt(p) {
        let best = null, bd = Infinity;
        for (const L of LINES) {
          const dy = p.y < L.ptop ? L.ptop - p.y : p.y > L.bot ? p.y - L.bot : 0;
          const dx = p.x < L.x0 ? L.x0 - p.x : p.x > L.x1 ? p.x - L.x1 : 0;
          const d = dy * 4 + dx; if (d < bd) { bd = d; best = L; if (!d) break; }
        }
        if (!best) return [0, 0];
        let prev = -1;
        for (let i = best.i0; i < best.i1; i++) {
          const w = W[i]; if (w[OFF]) continue;
          if (p.x < w[0]) { if (prev >= 0 && p.x - (W[prev][0] + W[prev][2]) < w[0] - p.x) return [prev, wlen(prev)]; return [i, 0]; }
          if (p.x <= w[0] + w[2]) { const n = wlen(i); let c = 0, cd = Infinity; for (let k = 0; k <= n; k++) { const dd = Math.abs(w[0] + edge(i, k) - p.x); if (dd < cd) { cd = dd; c = k; } } return [i, c]; }
          prev = i;
        }
        return prev >= 0 ? [prev, wlen(prev)] : [best.i0, 0];
      }
      // A selection from caret A to caret F (either order): the words it touches [a, b), and how many letters of the first
      // are left out (sc) and of the last are kept (ec).
      selCarets(A, F) {
        if (F[0] < A[0] || (F[0] === A[0] && F[1] < A[1])) [A, F] = [F, A];
        // A caret in the gap after a word keeps the space with the selection, as Safari paints it (a drag ending before
        // «created» runs to that word's first glyph, 2026-11-29).
        let a = A[0], sc = A[1], gapA = false; if (sc >= wlen(a)) { a++; sc = 0; gapA = true; }
        let b = F[0] + 1, ec = F[1], gapB = false; if (ec === 0) { b = F[0]; ec = b > 0 ? wlen(b - 1) : 0; gapB = true; }
        if (b <= a || (b - a === 1 && ec <= sc)) return this.clearSel();
        this.setSel(a, b, false, sc, ec, gapA && a > 0 ? a - 1 : -1, gapB && b < W.length ? b : -1);
      }
      inSel(p) { return this.sel && this.sel.rects.some((r) => p.x >= r[0] && p.x <= r[0] + r[2] && p.y >= r[1] && p.y <= r[1] + r[3]); }
      // Select the words [a, b) as Safari 27 paints it (measured in its WebKit on this very page, 2026-11-29): every line the
      // range touches gets one band over its glyphs only, from the range's start (or the line's first glyph) to its end (or
      // the line's last glyph, punctuation and footnote brackets included); bands of one paragraph touch, nothing between
      // paragraphs, in a margin or beside a column is filled. A table cell taken whole (the infobox) is filled to its box.
      // word: a double-click's word, exactly its letters.
      setSel(a, b, word, sc = 0, ec, gapA = -1, gapB = -1) {
        while (a < b && W[a][OFF]) { a++; sc = 0; } while (b > a && W[b - 1][OFF]) { b--; ec = undefined; }
        if (b <= a) return this.clearSel();
        if (ec === undefined) ec = wlen(b - 1);
        if (this.sel && this.sel.a === a && this.sel.b === b && this.sel.sc === sc && this.sel.ec === ec && this.sel.gapA === gapA && this.sel.gapB === gapB && !!this.sel.word === !!word) return;
        const rects = [], whole = new Set();
        for (const [x, y, w, h, ids] of CELLS) if (ids.every((id) => { const bk = B.get(id); return !bk || (bk.i0 >= a && bk.i1 <= b); }) && ids.some((id) => B.get(id))) { ids.forEach((id) => whole.add(id)); rects.push([x, y, w, h]); }
        for (let j = W[a][LN]; j < LINES.length; j++) {
          const L = LINES[j]; if (L.i0 >= b) break; if (L.i1 <= a || whole.has(L.b)) continue;
          const s0 = Math.max(a, L.i0), e0 = Math.min(b, L.i1) - 1;
          // a line of a table cell the selection runs on past is filled to the cell's right side (Safari, the infobox)
          const cell = CELLS.find((c) => c[4].includes(L.b)), past = b > L.i1;
          const x0 = word ? W[s0][0] : s0 === a && sc > 0 ? W[a][0] + edge(a, sc) : s0 === a && gapA >= 0 && W[gapA][LN] === j ? W[gapA][0] + W[gapA][2] : s0 === L.i0 ? L.x0 : W[s0][EX0];
          const x1 = word ? W[e0][0] + W[e0][2] : e0 === b - 1 && ec < wlen(e0) ? W[e0][0] + edge(e0, ec) : e0 === b - 1 && gapB >= 0 && W[gapB][LN] === j ? W[gapB][EX0]
            : b >= L.i1 ? (cell && past ? cell[0] + cell[2] : L.x1) : W[e0][EX1];
          const top = L.ptop;
          rects.push([x0, top, Math.max(1, x1 - x0), L.bot - top]);
        }
        this.clearSel(true);
        this.sel = { a, b, sc, ec, gapA, gapB, rects, word: !!word };
        const frag = document.createDocumentFragment();
        for (const r of rects) { const d = el('div', 'hl'); Object.assign(d.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); frag.append(d); }
        this.safari.pg.append(frag);
      }
      selWord(i) { this.setSel(i, i + 1, true); }
      selBlock(i) { const b = B.get(W[i][4]); this.setSel(b.i0, b.i1); }
      selAll() { if (W.length) this.setSel(0, W.length); }
      clearSel(keep) { if (!keep) this.sel = null; if (this.safari) this.safari.pg.querySelectorAll('.hl').forEach((x) => x.remove()); if (!keep) this.sel = null; }
      // What the selection is: its plain text (Copy) and the file the helper writes for it. A word, a whole paragraph and the
      // whole page were run through the helper itself (sam-data.js); any other range is put together from its blocks: whole
      // blocks as the helper wrote them, the cut ones as their text with their links (approximate: their bold and italics
      // are not kept).
      // where the selection starts and ends in its first and last word's block text (a drag may cut a word)
      selFrom(s) { return W[s][WS] + (s === this.sel.a ? this.sel.sc : 0); }
      selTo(e) { return e === this.sel.b - 1 ? Math.min(W[e][WE], W[e][WS] + this.sel.ec) : W[e][WE]; }
      selWhole(s, e, bk) { return s === bk.i0 && e === bk.i1 && this.selFrom(s) === W[s][WS] && this.selTo(e - 1) === W[e - 1][WE]; }
      selText() {
        const { a, b } = this.sel, parts = [];
        for (const [, bk] of B) { if (bk.i1 <= a || bk.i0 >= b) continue; const t = BLK.get(W[bk.i0][4])[BT];
          const s = Math.max(a, bk.i0), e = Math.min(b, bk.i1);
          parts.push(this.selWhole(s, e, bk) ? t.trim() : t.slice(this.selFrom(s), this.selTo(e - 1))); }
        return parts.join('\n');
      }
      selFile() {
        const { a, b } = this.sel;
        if (b - a === 1 && (this.sel.sc > 0 || this.sel.ec < wlen(a))) { const t = W[a][5].slice(this.sel.sc, this.sel.ec); return { md: t + '\n', title: t }; }
        if (b - a === 1 && W[a][6] !== 1) { const o = W[a][6]; return o ? { md: o.md, title: o.t } : { md: W[a][5] + '\n', title: W[a][5] }; }
        if (a === 0 && b === W.length && D.all) return D.all;
        const parts = [];
        for (const [, bk] of B) {
          if (bk.i1 <= a || bk.i0 >= b) continue;
          const blk = BLK.get(W[bk.i0][4]), s = Math.max(a, bk.i0), e = Math.min(b, bk.i1);
          if (this.selWhole(s, e, bk)) { if (B.size && s === a && e === b) return { md: blk[5], title: blk[6] }; parts.push(blk[5].trim()); continue; }
          const t = blk[BT]; let out = '', pos = this.selFrom(s);
          for (let i = s; i < e; i++) {
            const L = W[i][WL]; if (L < 0 || (i > s && W[i - 1][WL] === L)) continue;
            let j = i; while (j + 1 < e && W[j + 1][WL] === L) j++;
            const ls = Math.max(pos, W[i][WS]), le = this.selTo(j);
            out += t.slice(pos, ls) + `[${t.slice(ls, le)}](${D.links[L][4]})`; pos = le;
          }
          parts.push((out + t.slice(pos, this.selTo(e - 1))).trim());
        }
        const md = parts.join('\n\n') + '\n';
        return { md, title: titleOf(md) };
      }

      // —— saving ——
      // The extension's page save: the header the app writes (title, address, date to the minute), then the page's Markdown.
      // The file appears after the extension and the app have written it (unmeasured: 0.6 s).
      async savePage() { await wait(600); this.addFile('Markdown', `# ${D.title}\n\n${D.url}\n${stamp(new Date(), ':')}\n${D.body}`); }
      async saveSel() { if (!this.sel) return; const f = this.selFile(); await wait(600); this.addFile(f.title, f.md); }
      addFile(title, md) {
        const d = new Date(), base = `${stamp(d, '-')}-${two(d.getSeconds())}` + (fileName(title) ? ' ' + fileName(title) : '');
        let name = base + '.md', n = 2; while (this.files.some((f) => f.name === name)) name = `${base} (${n++}).md`;
        // Finder's grid on his desktop (rec5/spec.md §3): the first free cell from the top right, down, then the next column.
        let cell = 0; while (this.files.some((f) => f.cell === cell && !f.gone)) cell++;
        const f = { name, md, cell };
        const ic = f.el = el('div', 'icon md');
        ic.innerHTML = `<div class="th"><img src="${BASE}a/sam/md-thumb.png" alt=""></div><div class="lb"></div>`;
        const col = Math.floor(cell / 7), row = cell % 7;
        ic.style.left = 1662.75 - 121.5 * col - 56 + 'px'; ic.style.top = 36 + 138 * row + 'px';
        ic.dataset.i = this.files.length; this.icons.append(ic); this.files.push(f);
        this.labelOf(f); this.paint();
      }
      // Finder's label: one line, the middle cut to fit the 112 pt cell, the end kept (engine's label()).
      labelOf(f) {
        const lb = f.el.querySelector('.lb'), c = document.createElement('canvas').getContext('2d');
        c.font = '600 12px "Inter Mac"'; c.letterSpacing = '.1px';
        const full = f.name, fits = (s) => c.measureText(s).width <= 112;
        if (fits(full)) { lb.textContent = full; return; }
        const dot = full.lastIndexOf('.'), tailMin = full.length - dot + 5;
        for (let cut = 1; cut < full.length; cut++) {
          const keepHead = Math.ceil((full.length - cut) / 2), keepTail = Math.max(tailMin, full.length - cut - keepHead);
          const s = full.slice(0, Math.max(1, full.length - cut - keepTail)).trimEnd() + '…' + full.slice(full.length - keepTail);
          if (fits(s)) { lb.textContent = s; return; }
        }
      }
      selectFile(f) { for (const g of this.files) g.el.classList.toggle('sel', g === f); this.selFile_ = f; }

      // —— TextEdit ——
      // Out of the file's icon, the window's own picture growing with the icon's white page fading inside it (engine's
      // zoomWin, measured on his TextEdit): the window is never drawn white, nor shown before it has grown.
      async openFile(f) {
        if (this.busy) return;
        const have = this.wins.find((w) => w.kind === 'TextEdit' && w.file === f && !w.closed);
        if (have) { if (have.mini) return this.restore(have); this.raise(have); return; }
        this.busy = true;
        if (!this.running.TextEdit) await this.launch('TextEdit');
        const w = this.makeTextEdit(f); this.app = 'TextEdit';
        const im = f.el.querySelector('img'), from = this.rectOf(im);
        this.raise(w);
        await this.zoomWin(w.el, from, w.f, false, { src: im.src, ar: im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : .75 });
        w.el.style.transform = ''; w.el.style.opacity = ''; this.busy = false; this.paint();
        if (!touchOnly) { try { w.ta.focus({ preventScroll: true }); w.ta.setSelectionRange(0, 0); } catch (_) {} }
      }
      // A launch widens the Dock with the new tile and one bounce (engine's, measured on Preview).
      async launch(app) {
        this.running[app] = true; this.paintDock();
        const t = this.dock.querySelector(`[data-t="${app}"]`);
        if (!still.matches) {
          t.style.cssText = 'width:0;margin:0;transform:scale(0)'; t.getBoundingClientRect();
          t.style.transition = 'width .33s cubic-bezier(.45,0,.55,1),margin .33s cubic-bezier(.45,0,.55,1),transform .33s cubic-bezier(.45,0,.55,1)';
          t.style.cssText += ';width:128px;margin:0 3px;transform:translateY(-31px)';
          await wait(340); t.style.transition = 'transform .28s cubic-bezier(.45,0,.55,1)'; t.style.transform = ''; await wait(120);
        }
      }
      async quit(app) {
        for (const w of this.wins.filter((x) => x.app === app)) { w.closed = true; w.el.remove(); }
        this.wins = this.wins.filter((x) => x.app !== app);
        if (app === 'Safari') { this.safari.onStart = true; this.clearSel(); }
        this.app = 'Finder'; this.running[app] = false; this.paint();
        if (app === 'TextEdit') {
          const t = this.dock.querySelector('[data-t="TextEdit"]');
          if (t && !still.matches) { await wait(240); t.style.transition = 'width .44s cubic-bezier(.45,0,.55,1),margin .44s cubic-bezier(.45,0,.55,1),transform .44s cubic-bezier(.45,0,.55,1)'; t.style.cssText += ';width:0;margin:0;transform:scale(0)'; await wait(450); }
          this.paintDock();
        }
        // Safari stays in the Dock (it is kept there); its tile opens the page again.
      }
      // A document's window goes back into its file's icon (engine's zoomWin, 0.17 s, measured); Safari's just goes.
      async closeWin(w) {
        if (!w || this.busy || w.closed) return;
        if (w.kind === 'Safari') { w.closed = true; w.onStart = true; w.el.hidden = true; this.clearSel(); }
        else {
          const ic = w.file && w.file.el && w.file.el.isConnected && !w.file.el.hidden ? w.file.el.querySelector('img') : null;
          if (ic && !w.full) { this.busy = true; await this.zoomWin(w.el, this.rectOf(ic), w.f, true); this.busy = false; }
          w.closed = true; w.el.remove(); this.wins = this.wins.filter((x) => x !== w);
        }
        const next = this.frontWin();
        this.app = next && next.app === w.app ? w.app : (next ? next.app : 'Finder');
        if (w.kind !== 'Safari' && !this.wins.some((x) => x.app === 'TextEdit')) this.app = next ? next.app : 'Finder';
        if (w.full) { this.mb.classList.remove('away'); this.dock.classList.remove('away'); }
        this.paint();
      }
      reopenSafari() {
        const w = this.safari;
        if (w.closed) { w.closed = false; w.el.hidden = false; this.setSafariStart(!!w.onStart); }
        if (w.mini) return this.restore(w);
        this.raise(w);
      }
      // Minimize (Scale, into the app's tile, 0.21 s; engine's) and back.
      async minimize(w) {
        if (!w || this.busy || w.mini || w.full) return; this.busy = true;
        const t = this.dock.querySelector(`[data-t="${w.app}"] img`), r = this.rectOf(t);
        await this.scaleTo(w, { x: r.x + r.w * .1, y: r.y + r.h * .3, w: r.w * .8, h: r.w * .8 * w.f.h / w.f.w }, .21, ease.inOut, false);
        w.mini = true; w.el.style.transform = ''; this.busy = false;
        const next = this.frontWin(); this.app = next ? next.app : 'Finder'; this.paint();
      }
      async restore(w) {
        if (this.busy) return; this.busy = true; await wait(85);
        const t = this.dock.querySelector(`[data-t="${w.app}"] img`), r = this.rectOf(t);
        w.mini = false; this.raise(w);
        await this.scaleTo(w, { x: r.x + r.w * .1, y: r.y + r.h * .3, w: r.w * .8, h: r.w * .8 * w.f.h / w.f.w }, .21, ease.out, true);
        w.el.style.transform = ''; this.busy = false;
      }
      scaleTo(w, to, len, curve, reverse) {
        const f = w.f, s = w.el.style, sx = to.w / f.w, sy = to.h / f.h; s.transformOrigin = '0 0';
        return new Promise((res) => {
          if (still.matches) return res();
          const t0 = performance.now();
          const step = (ts) => { const t = Math.min(1, (ts - t0) / (len * 1000)), q = reverse ? 1 - curve(t) : curve(t);
            s.transform = `translate(${(to.x - f.x) * q}px,${(to.y - f.y) * q}px) scale(${1 + (sx - 1) * q},${1 + (sy - 1) * q})`;
            if (t < 1) requestAnimationFrame(step); else res(); };
          if (reverse) s.transform = `translate(${to.x - f.x}px,${to.y - f.y}px) scale(${sx},${sy})`;
          requestAnimationFrame(step);
        });
      }
      // Fill, tiles and their way back: the engine's spring, measured on Fill (his TextEdit's Fill of 10:18:52 runs the same:
      // a third of the way in 25 ms, 95 % in ~0.17 s). Full screen keeps the engine's ease in 0.53 s, out 0.44 s.
      animTo(w, to, len) {
        const a = { ...w.f }, t0 = performance.now(), id = w.anim = (w.anim || 0) + 1;
        if (still.matches) { w.f = to; this.place(w); return; }
        const sp = !len; len = len || .34;
        const step = (ts) => { if (id !== w.anim) return; const t = Math.min(len, (ts - t0) / 1000), q = sp ? (t >= len ? 1 : spring(t)) : ease.inOut(t / len);
          w.f = { x: a.x + (to.x - a.x) * q, y: a.y + (to.y - a.y) * q, w: a.w + (to.w - a.w) * q, h: a.h + (to.h - a.h) * q }; this.place(w);
          if (t < len) requestAnimationFrame(step); }; requestAnimationFrame(step);
      }
      fill(w) { if (!w || w.full) return; if (w.pre && w.tiled === 'Fill') { const p = w.pre; w.pre = null; w.tiled = null; this.animTo(w, p); return; } this.tileWin(w, 'Fill'); }
      tileWin(w, z) { const f = this.tileFrame(z); if (!f || w.full) return; if (!w.pre) w.pre = { ...w.f }; w.tiled = z; this.animTo(w, f); }
      async fullScreen(w) {
        if (!w || this.busy) return;
        // full screen: the menu bar and the Dock go (engine's), back with the window
        if (w.full) { w.full = false; w.el.classList.remove('full'); this.mb.classList.remove('away'); this.dock.classList.remove('away'); this.animTo(w, w.preFull, .44); return; }
        w.preFull = { ...w.f }; w.full = true; this.mb.classList.add('away'); this.dock.classList.add('away');
        this.animTo(w, { x: 0, y: 0, w: this.W, h: this.H }, .53); w.el.classList.add('full');
      }
      // A window's edges and corners for a mouse (the engine's bands: 3 pt inside, 4 outside, 16 at a corner, in the visitor's pixels).
      edgeOf(w, p) {
        if (!w || w.full || w.mini || w.closed || this.busy) return null;
        const f = w.f, k = this.k, inn = 3 / k, out = 4 / k, cor = 16 / k;
        const l = p.x - f.x, r = f.x + f.w - p.x, t = p.y - f.y, b = f.y + f.h - p.y;
        if (l < -out || r < -out || t < -out || b < -out) return null;
        if (l > inn && r > inn && t > inn && b > inn) return null;
        if (t < cor && l < cor) return 'nw'; if (t < cor && r < cor) return 'ne';
        if (b < cor && l < cor) return 'sw'; if (b < cor && r < cor) return 'se';
        if (l <= inn) return 'w'; if (r <= inn) return 'e'; if (t <= inn) return 'n'; return 's';
      }
      edgeAtAny(p) { for (let i = this.wins.length - 1; i >= 0; i--) { const w = this.wins[i]; if (w.el.hidden) continue; const z = this.edgeOf(w, p); if (z) return { w, z };
        const f = w.f; if (p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h) return null; } return null; }

      // —— menus ——
      // What this scene performs (act() below): every other item of a menu is dimmed (engine's can()/enabled()).
      can(a) { return SAM_DOES.has(a) || this.wins.some((w) => w.title === a); }
      dims(t, name) {
        if (name === 'file' || name === 'desk') { if (t !== 'Open' && t !== 'Move to Trash') return true; }   // Finder's own: only these work here
        if (this.app === 'Finder' || name === 'file' || name === 'desk') {
          if (t === 'Open' || t === 'Move to Trash') return !this.selFile_ || !!this.selFile_.gone;
          if (t === 'Select All') return !this.files.some((f) => !f.gone);
        }
        if (name === 'dock') return false;
        if (name === 'text') {
          const ta = this.ctxTa; if (!ta) return true;
          if (t === 'Cut' || t === 'Copy') return ta.selectionStart === ta.selectionEnd || (t === 'Cut' && ta.readOnly);
          if (t === 'Paste') return !this.clip || ta.readOnly;
        }
        const front = this.frontWin(), hasWin = front && front.app === this.app;
        if (name === 'Window') {
          if (t === 'Minimize' || t === 'Bring All to Front') return !hasWin;
          if (t === 'Zoom' || t === 'Fill') return !hasWin || front.full;
          return false;
        }
        if (this.app === 'Safari') {
          if (t === 'Close Window') return !hasWin;
          if (t === 'Reload Page') return !this.safariArticle();
          if (name === 'Edit' && t === 'Copy') return !this.sel || !this.safariArticle();
          if (name === 'Edit' && t === 'Select All') return !this.safariArticle();
        }
        if (this.app === 'TextEdit' && name === 'Edit') {
          const ta = hasWin && front.ta; if (!ta) return true;
          if (t === 'Cut' || t === 'Copy') return ta.selectionStart === ta.selectionEnd || (t === 'Cut' && ta.readOnly);
          if (t === 'Undo' || t === 'Redo') return ta.readOnly || !front.edited;
          if (t === 'Paste') return !this.clip || ta.readOnly;
        }
        if (this.app === 'TextEdit' && t === 'Close') return !hasWin;
        return false;
      }
      checked(t, name) {
        if (name === 'Window') { const front = this.frontWin(); if (t === this.safari.title) return !!(front && front.kind === 'Safari'); const w = this.wins.find((x) => x.title === t); if (w) return w === front; }
        return null;
      }
      paintMenuBar() {
        // TextEdit's Window menu lists its documents (as Preview's lists its picture).
        if (M.TextEdit) { const wm = M.TextEdit.find((m) => m[0] === 'Window'); wm[1] = wm[1].slice(0, 6).concat(this.wins.filter((w) => w.kind === 'TextEdit').map((w) => w.title + '|||icon:macwindow')); }
        const sw = M.Safari.find((m) => m[0] === 'Window'); sw[1] = sw[1].slice(0, 6).concat(this.safari && !this.safari.closed ? [this.safari.title + '|||icon:macwindow'] : []);
        super.paintMenuBar();
      }
      context(tg, p) {
        if (tg.closest('.menu')) return;
        this.closeMenu(true); clearTimeout(this.holdTimer); this.hideTip(); this.tipFor = undefined;
        if (tg.closest('.mt,.nc')) return;
        let items, kind;
        const sw = tg.closest('.sw'), ic = tg.closest('.icon'), tw = tg.closest('.tw'), tile = tg.closest('.tile');
        if (tile) {
          const app = tile.dataset.t; if (app !== 'Safari' && app !== 'TextEdit') return;
          this.dockApp = app; kind = 'dock';
          const ws = this.wins.filter((w) => w.app === app && !w.closed);
          items = [...ws.map((w) => `${w.title}||`), ...(ws.length ? ['---'] : []), 'Show All Windows||', 'Hide||', 'Quit||'];
        } else if (sw) {
          if (!tg.closest('.view') || this.safari.onStart) return;
          this.raise(this.safari); this.app = 'Safari';
          const q = this.pagePt(p), link = this.hitLink(q);
          if (link) { kind = 'link'; this.ctxLink = link; this.clearSel(); items = M.ctx.link; }
          else if (this.inSel(q)) { kind = 'sel'; items = M.ctx.sel; }
          else { const i = this.hitWord(q); if (i >= 0 && W[i][6] !== 1) { this.selWord(i); kind = 'sel'; items = M.ctx.sel; } else { this.clearSel(); kind = 'page'; items = M.ctx.page; } }
          this.paint();
        } else if (ic) {
          const f = this.files[+ic.dataset.i]; this.selectFile(f); this.focusApp('Finder'); kind = 'file';
          const stem = f.name.replace(/\.md$/, '');
          items = M.ctx.file.map((x) => x.replace(/^Compress “[^”]*”/, `Compress “${stem}”`));
        } else if (tw) {
          const ta = tg.closest('textarea'); if (!ta) return;
          const w = this.wins.find((x) => x.el === tw); if (w) this.raise(w);
          this.ctxTa = ta; kind = 'text'; items = ['Cut||', 'Copy||', 'Paste||'];
        } else { this.selectFile(null); this.focusApp('Finder'); kind = 'desk'; items = M.ctx.desk; }
        const m = this.buildMenu(items, kind); if (!m) return;
        this.menu = m; this.menuIx = 'ctx'; this.desk.append(m);
        if (kind === 'dock') {   // above the tile, a pointer at its foot aimed at the icon (engine's)
          const r = this.rectOf(tile.querySelector('img')), top = this.rectOf(this.dock).y;
          m.style.left = Math.max(5, Math.min(r.x + r.w / 2 - m.offsetWidth / 2, this.W - m.offsetWidth - 5)) + 'px'; m.style.top = top - 12 - 9 - m.offsetHeight + 'px';
          // nosemgrep: react-unsanitized-method (K.TIP is the engine's constant SVG of the menu pointer, no input reaches it)
          m.insertAdjacentHTML('beforeend', `<i class="ptr">${K.TIP}</i>`); return;
        }
        if (kind !== 'file' && kind !== 'desk') m.classList.add('ctx');
        const finder = kind === 'file' || kind === 'desk', dx = finder ? 2.5 : CTX_DX, dy = finder ? -2.5 : CTX_DY;
        m.style.left = Math.min(p.x + dx, this.W - m.offsetWidth - 5) + 'px';
        m.style.top = Math.max(MB + 1, Math.min(p.y + dy, this.H - m.offsetHeight - 5)) + 'px';
      }
      act(a) {
        const front = this.frontWin();
        const tw = front && front.kind === 'TextEdit' && this.app === 'TextEdit' ? front : null;
        switch (a) {
          case 'Save as Markdown': if (this.sel) this.saveSel(); else this.savePage(); break;
          case 'Paste': { const ta = this.ctxTa && this.ctxTa.isConnected ? this.ctxTa : tw && tw.ta; if (ta && this.clip && !ta.readOnly) { ta.focus(); try { document.execCommand('insertText', false, this.clip); } catch (_) {} const w = this.wins.find((x) => x.ta === ta); if (w) w.edited = true; } this.ctxTa = null; break; }
          case 'Move to Trash': if (this.selFile_ && !this.selFile_.gone) this.trashFile(this.selFile_); break;
          case 'Undo Trash': this.untrashFile(); break;
          case 'Show All Windows': { const app = this.dockApp; this.hidden[app] = false; const ws = this.wins.filter((w) => w.app === app && !w.closed); ws.filter((w) => w.mini).forEach((w) => this.restore(w)); if (ws.length) this.raise(ws[ws.length - 1]); else if (app === 'Safari') this.reopenSafari(); else this.focusApp(app); break; }
          case 'Hide': this.hidden[this.dockApp] = true; if (this.app === this.dockApp) this.app = 'Finder'; this.paint(); break;
          case 'Quit': this.quit(this.dockApp); break;
          case 'Reload Page': this.reload(); break;
          case 'Copy': if (this.ctxTa) { this.taOn(this.ctxTa, 'copy'); this.ctxTa = null; } else if (this.app === 'Safari' && this.sel) this.copyText(this.selText()); else if (tw) this.taCmd(tw, 'copy'); break;
          case 'Cut': if (this.ctxTa) { this.taOn(this.ctxTa, 'cut'); this.ctxTa = null; } else if (tw) this.taCmd(tw, 'cut'); break;
          case 'Undo': if (tw) this.taCmd(tw, 'undo'); break;
          case 'Redo': if (tw) this.taCmd(tw, 'redo'); break;
          case 'Select All': if (this.app === 'Finder') { for (const f of this.files) f.el.classList.toggle('sel', !f.gone); this.selFile_ = this.files.find((f) => !f.gone) || null; break; } if (tw) { tw.ta.focus(); tw.ta.select(); } else if (this.app === 'Safari' && this.safariArticle()) this.selAll(); break;
          case 'Open Link in New Tab': if (this.ctxLink) window.open(this.ctxLink[4], '_blank', 'noopener'); break;
          case 'Copy Link': if (this.ctxLink) this.copyText(this.ctxLink[4]); break;
          case 'Close Window': this.closeWin(this.safari.closed ? null : this.safari); break;
          case 'Close': if (tw) this.closeWin(tw); break;
          case 'Minimize': if (front && front.app === this.app) this.minimize(front); break;
          case 'Zoom': case 'Fill': if (front && front.app === this.app) this.fill(front); break;
          case 'Bring All to Front': if (front) this.raise(front); break;
          case 'Markdown - Wikipedia': case 'Start Page': this.reopenSafari(); break;
          case 'Hide Safari': case 'Hide TextEdit': this.hidden[this.app] = true; this.app = 'Finder'; this.paint(); break;
          case 'Quit Safari': this.quit('Safari'); break;
          case 'Quit TextEdit': this.quit('TextEdit'); break;
          case 'Open': if (this.selFile_) this.openFile(this.selFile_); break;
          case 'Sleep': this.sleep(); break;
          default: { const w = this.wins.find((x) => x.title === a); if (w) { if (w.mini) this.restore(w); else this.raise(w); } }
        }
      }
      // The visitor's own clipboard gets the text, as ⌘C in Safari would give it.
      copyText(s) {
        this.clip = s;   // what TextEdit's Paste gives back (the block cannot read the visitor's own clipboard)
        const fallback = () => { const t = el('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.append(t); t.select();
          try { document.execCommand('copy'); } catch (_) {} t.remove(); try { this.root.focus({ preventScroll: true }); } catch (_) {} };
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).catch(fallback); else fallback(); } catch (_) { fallback(); }
      }
      taOn(ta, c) { const w = this.wins.find((x) => x.ta === ta); if (w) this.taCmd(w, c); }
      // Finder's Move to Trash: the icon goes 0.63 s after the choice (engine's, measured on Fully's desktop); Edit > Undo
      // brings it back.
      trashFile(f) { setTimeout(() => { f.gone = true; f.el.hidden = true; f.el.classList.remove('sel'); this.selFile_ = null; this.trashed = true; this.trashedName = f.name; this.trashedFile = f; }, still.matches ? 0 : 630); }
      untrashFile() { const f = this.trashedFile; if (!f) return; f.gone = false; f.el.hidden = false; this.trashed = false; this.trashedFile = null; this.selectFile(f); }
      taCmd(w, c) { w.ta.focus(); try { document.execCommand(c); } catch (_) {} if (c === 'cut' || c === 'undo' || c === 'redo') w.edited = true; }
      async reload() {   // the page goes blank for a moment and comes back where it was (timing unmeasured: 0.15 s)
        const w = this.safari; this.clearSel(); w.pg.classList.add('blank'); await wait(150); w.pg.classList.remove('blank');
      }
      button(w, b) {
        if (b === 'close') this.closeWin(w);
        else if (b === 'mini') this.minimize(w);
        else this.fullScreen(w);
      }
      // ⌘A and ⌘C (Control on a computer that is not a Mac) while the Mac has the keyboard: Safari selects the whole page and
      // copies the selection; TextEdit's text answers them itself.
      key(e) {
        if (this.asleep()) { this.wake(); e.preventDefault(); return; }
        if (e.key === 'Escape') return;
        const mod = onMac ? e.metaKey : (e.ctrlKey || e.metaKey);
        if (!mod || e.altKey || e.target.closest('textarea')) return;
        const k = e.key.toLowerCase(), front = this.frontWin();
        if (k === 'a') {
          if (this.app === 'Safari' && this.safariShown()) { e.preventDefault(); this.selAll(); }
          else if (this.app === 'TextEdit' && front && front.ta) { e.preventDefault(); front.ta.focus(); front.ta.select(); }
        } else if (k === 'c' && this.app === 'Safari' && this.sel) { e.preventDefault(); this.copyText(this.selText()); }
      }

      // —— input ——
      bind() {
        const Dk = this.desk; let press = null, last = { t: 0, x: 0, y: 0, what: null, n: 0 };
        const under = (ev) => document.elementFromPoint(ev.clientX, ev.clientY);
        const winOf = (node) => { const e = node && node.closest && node.closest('.win'); return e && this.wins.find((w) => w.el === e); };
        Dk.addEventListener('pointermove', (e) => {
          const p = this.pt(e);
          if (press && press.move) { press.move(p, e); return; }
          // in full screen the menu bar comes down when the pointer touches the top (engine's 0.14 s fade)
          if (this.wins.some((x) => x.full)) this.mb.classList.toggle('away', p.y > (this.mb.classList.contains('away') ? 3 : MB));
          if (e.pointerType !== 'mouse') return;
          const tile = e.target.closest && e.target.closest('.tile');
          if (tile !== this.tipFor && !this.menu) { this.tipFor = tile; this.showTip(tile); }
          // the window's edges (resize arrows), a hand on links, the I-beam over text (Safari's)
          const ez = this.menu ? null : this.edgeAtAny(p); this.setCursor(ez && ez.z);
          let cur = '';
          if (!ez && e.target.closest('.sw .view') && !this.menu && !this.safari.onStart) { const q = this.pagePt(p); cur = this.hitLink(q) ? 'ptr' : this.hitWord(q) >= 0 ? 'ibeam' : ''; }
          if (this.cur2 !== cur) { if (this.cur2) Dk.classList.remove(this.cur2); if (cur) Dk.classList.add(cur); this.cur2 = cur; }
          if (this.menu) {
            const mt = e.target.closest('.mt'); if (mt && this.menuIx !== 'ctx' && +mt.dataset.m !== this.menuIx) this.openMenu(+mt.dataset.m);
            const mi = e.target.closest('.mi'); if (mi) this.hoverItem(mi); else if (!e.target.closest('.menu')) this.hoverItem(null);
          }
        });
        Dk.addEventListener('pointerleave', () => { this.hideTip(); this.tipFor = null; this.setCursor(null); });
        Dk.addEventListener('pointerdown', (e) => {
          const p = this.pt(e), tg = e.target;
          if (!tg.closest('textarea')) { try { this.root.focus({ preventScroll: true }); } catch (_) {} }
          if (this.asleep()) { this.wake(); return; }
          if (this.ncPress(tg)) return;
          if (e.button === 2 || (e.button === 0 && e.ctrlKey)) { e.preventDefault(); this.context(tg, p); return; }
          if (e.button > 0) return;
          clearTimeout(this.holdTimer);
          // a finger held 0.5 s is a secondary click (engine's); moving first cancels it
          if (e.pointerType === 'touch' && !tg.closest('.menu,.mt')) {
            const sx = e.clientX, sy = e.clientY;
            this.holdTimer = setTimeout(() => { press = null; this.context(tg, p); }, 500);
            const stop = (ev) => { if (ev.type !== 'pointermove' || Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { clearTimeout(this.holdTimer); Dk.removeEventListener('pointermove', stop); Dk.removeEventListener('pointerup', stop); Dk.removeEventListener('pointercancel', stop); } };
            Dk.addEventListener('pointermove', stop); Dk.addEventListener('pointerup', stop); Dk.addEventListener('pointercancel', stop);
          }
          const tol = (e.pointerType === 'mouse' ? 4 : 12) / this.k;
          const count = (what) => { const n = e.timeStamp - last.t < 500 && Math.hypot(p.x - last.x, p.y - last.y) <= tol && last.what === what ? last.n + 1 : 1; last = { t: e.timeStamp, x: p.x, y: p.y, what, n }; return n; };
          const capture = () => { try { Dk.setPointerCapture(e.pointerId); } catch (_) {} };
          const mt = tg.closest('.mt');
          if (mt) {
            const i = +mt.dataset.m; if (this.menuIx === i) this.closeMenu(); else this.openMenu(i); count(null);
            press = { move: (q, ev) => { const t2 = under(ev); if (t2) { const m2 = t2.closest('.mt'); if (m2 && this.menu && +m2.dataset.m !== this.menuIx) this.openMenu(+m2.dataset.m); this.hoverItem(t2.closest('.mi')); } },
              up: (ev) => { const t2 = under(ev), mi = t2 && t2.closest('.mi'); if (mi) this.choose(mi); } };
            capture(); return;
          }
          const mi = tg.closest('.mi'); if (mi) { this.choose(mi); count(null); return; }
          if (tg.closest('.menu')) return;
          if (this.menu) { this.closeMenu(); count(null); return; }
          if (this.busy) return;
          // resizing by an edge or a corner (a mouse; a finger scrolls the page)
          const ez = e.pointerType === 'mouse' ? this.edgeAtAny(p) : null;
          if (ez) {
            e.preventDefault(); const w = ez.w, z = ez.z; this.raise(w); count(null);
            const f0 = { ...w.f }, minW = w.kind === 'Safari' ? 500 : 300, minH = w.kind === 'Safari' ? 300 : 150; w.pre = null; w.tiled = null; w.anim = 0;
            press = { move: (q) => {
              let { x, y, w: ww, h } = f0; const dx = q.x - p.x, dy = q.y - p.y;
              if (z.includes('e')) ww = Math.min(Math.max(minW, f0.w + dx), this.W - x);
              if (z.includes('s')) h = Math.min(Math.max(minH, f0.h + dy), this.H - y);
              if (z.includes('w')) { ww = Math.max(minW, f0.w - dx); x = f0.x + f0.w - ww; if (x < 0) { ww += x; x = 0; } }
              if (z.includes('n')) { h = Math.max(minH, f0.h - dy); y = f0.y + f0.h - h; if (y < MB) { h -= MB - y; y = MB; } }
              w.f = { x: Math.round(x), y: Math.round(y), w: Math.round(ww), h: Math.round(h) }; this.place(w);
            } };
            capture(); return;
          }
          const w = winOf(tg);
          if (w) {
            if (w !== this.frontWin() || this.app !== w.app) this.raise(w);
            const b = tg.closest('.tl');
            if (b) {
              count(null);
              b.parentNode.classList.add('show');
              press = { up: (ev) => { b.parentNode.classList.remove('show'); const t2 = under(ev); if (t2 && t2.closest('.tl') === b) this.button(w, b.dataset.b); }, cancel: () => b.parentNode.classList.remove('show') };
              capture(); return;
            }
            if (w.kind === 'Safari' && tg.closest('.fld')) { count(null); w.fld.classList.add('focus'); this.fieldOn = true; return; }
            if (w.kind === 'Safari' && this.fieldOn) { w.fld.classList.remove('focus'); this.fieldOn = false; }
            if (tg.closest('.tb,.tbar')) {   // the title bar: a drag moves the window (to an edge: a tile); a double-click Fills
              e.preventDefault(); const n = count('bar' + w.kind);
              if (w.full) return;
              const off = { x: p.x - w.f.x, y: p.y - w.f.y }; let moved = false;
              press = {
                move: (q) => {
                  if (!moved && Math.hypot(q.x - p.x, q.y - p.y) < 1 / this.k) return; moved = true; w.anim = 0;
                  if (w.pre) { const pr = w.pre; w.pre = null; w.tiled = null; off.x = Math.min(pr.w - 100, Math.max(100, off.x / w.f.w * pr.w)); w.f = { ...w.f, w: pr.w, h: pr.h }; }
                  w.f = { ...w.f, x: Math.round(Math.max(-w.f.w + 80, Math.min(q.x - off.x, this.W - 80))), y: Math.round(Math.max(MB, Math.min(q.y - off.y, this.H - 80))) }; this.place(w);
                },
                up: (ev) => {
                  const q = this.pt(ev);
                  if (n >= 2 && !moved && Math.hypot(q.x - p.x, q.y - p.y) <= 4 / this.k) this.fill(w);
                },
              };
              capture(); return;
            }
            if (w.kind === 'Safari' && tg.closest('.view')) {
              const fav = tg.closest('.fav');
              if (fav) { count(null); this.setSafariStart(false); return; }
              if (w.onStart) return;
              const q = this.pagePt(p), link = this.hitLink(q), n = count('page');
              if (e.pointerType === 'mouse') e.preventDefault();
              if (link && n === 1) {   // a link opens where a link opens: the real page, in a new tab of this browser
                press = { up: (ev) => { const t2 = this.pagePt(this.pt(ev)); if (this.hitLink(t2) === link) window.open(link[4], '_blank', 'noopener'); } };
                return;
              }
              const wi = this.hitWord(q);
              if (n === 2 && wi >= 0) { this.selWord(wi); return; }
              if (n >= 3) { const c = wi >= 0 ? wi : Math.min(W.length - 1, this.caretAt(q)[0]); this.selBlock(c); return; }
              this.clearSel();
              if (e.pointerType !== 'mouse') return;   // a finger scrolls the page; a mouse drags a selection
              const anchor = this.caretAt(q), view = w.view;
              press = { move: (p2) => {
                // past the page's top or foot the page scrolls under the pointer, as Safari's does
                const vt = w.f.y + TBH, vb = w.f.y + w.f.h;
                if (p2.y > vb) view.scrollTop += Math.min(60, p2.y - vb); else if (p2.y < vt) view.scrollTop -= Math.min(60, vt - p2.y);
                this.selCarets(anchor, this.caretAt(this.pagePt(p2)));
              } };
              capture(); return;
            }
            return;   // inside TextEdit's text: the text area's own handling
          }
          const ic = tg.closest('.icon');
          if (ic) {
            const f = this.files[+ic.dataset.i]; this.selectFile(f); this.focusApp('Finder');
            const n = count('icon' + ic.dataset.i);
            let ghost = null; const o = { x: p.x - parseFloat(ic.style.left), y: p.y - parseFloat(ic.style.top) };
            press = {
              move: (q) => {
                if (e.pointerType !== 'mouse' && !ghost && Math.hypot(q.x - p.x, q.y - p.y) < 8 / this.k) return;
                if (!ghost) { if (Math.hypot(q.x - p.x, q.y - p.y) < 3 / this.k) return; ghost = ic.cloneNode(true); ghost.classList.add('ghost-icon'); this.desk.append(ghost); }
                ghost.style.left = q.x - o.x + 'px'; ghost.style.top = q.y - o.y + 'px';
              },
              up: (ev) => {
                if (ghost) {   // dropped on Finder's grid (rec5/spec.md §3)
                  const q = this.pt(ev); ghost.remove(); const cx = q.x - o.x + 56, top = q.y - o.y;
                  const i = Math.max(0, Math.min(13, Math.round((1662.75 - cx) / 121.5))), j = Math.max(0, Math.min(6, Math.round((top - 36) / 138)));
                  if (!this.files.some((g) => g !== f && g.cell === i * 7 + j)) { f.cell = i * 7 + j; ic.style.left = 1662.75 - 121.5 * i - 56 + 'px'; ic.style.top = 36 + 138 * j + 'px'; }
                  return;
                }
                if (n >= 2) this.openFile(f);
              },
              cancel: () => ghost && ghost.remove(),
            };
            if (e.pointerType === 'mouse') capture();
            return;
          }
          const tile = tg.closest('.tile');
          if (tile) {
            count(null); tile.classList.add('down');
            press = { up: (ev) => {
              tile.classList.remove('down'); const t2 = under(ev); if (!t2 || t2.closest('.tile') !== tile) return;
              const n = tile.dataset.t;
              if (n === 'Safari') { if (!this.running.Safari) { this.running.Safari = true; this.safari.closed = true; } this.reopenSafari(); return; }
              if (n === 'TextEdit') { const ws = this.wins.filter((x) => x.kind === 'TextEdit'); const mini = ws.find((x) => x.mini); if (mini) this.restore(mini); else if (ws.length) this.raise(ws[ws.length - 1]); else this.focusApp('TextEdit'); return; }
              this.selectFile(null); this.focusApp('Finder');
            }, cancel: () => tile.classList.remove('down') };
            capture(); return;
          }
          // the desktop: Finder in front, nothing selected; a mouse drag draws the selection rectangle (engine's, rec5/spec.md)
          count(null); this.selectFile(null); this.focusApp('Finder');
          if (this.fieldOn) { this.safari.fld.classList.remove('focus'); this.fieldOn = false; }
          if (e.pointerType === 'mouse') {
            const band = el('div', 'band'); let shown = false;
            press = {
              move: (q) => {
                const r = { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(q.x - p.x), h: Math.abs(q.y - p.y) };
                if (!shown) { this.desk.append(band); shown = true; }
                Object.assign(band.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
                let first = null;
                for (const f of this.files) { if (f.gone) continue; const t = this.rectOf(f.el.querySelector('img'));
                  const hit = r.x < t.x + t.w && r.x + r.w > t.x && r.y < t.y + t.h && r.y + r.h > t.y; f.el.classList.toggle('sel', hit); if (hit && !first) first = f; }
                this.selFile_ = first;
              },
              up: () => { if (!shown) return; band.classList.add('out'); setTimeout(() => band.remove(), 210); },
              cancel: () => band.remove(),
            };
            capture();
          }
        });
        const end = (e) => { if (!press) return; const pr = press; press = null; if (e.type === 'pointerup') pr.up && pr.up(e); else pr.cancel && pr.cancel(); };
        Dk.addEventListener('pointerup', end); Dk.addEventListener('pointercancel', end);
        Dk.addEventListener('dblclick', (e) => { if (!e.target.closest('textarea')) e.preventDefault(); });
        Dk.addEventListener('contextmenu', (e) => e.preventDefault());
        Dk.addEventListener('wheel', (e) => { if (this.menu) e.preventDefault(); }, { passive: false });
        Dk.addEventListener('input', (e) => { const w = winOf(e.target); if (w) w.edited = true; });
        const took = (e) => { const t = e.target; if (t && t.tagName === 'TEXTAREA' && t.selectionEnd > t.selectionStart) this.clip = t.value.slice(t.selectionStart, t.selectionEnd); };
        Dk.addEventListener('copy', took); Dk.addEventListener('cut', took);
        addEventListener('keydown', (e) => { if (e.key === 'Escape') { clearTimeout(this.holdTimer); if (this.ncOn) this.ncClose(); else if (this.menu) this.closeMenu(); else { const f = this.wins.find((w) => w.full); if (f) this.fullScreen(f); } } });
        document.addEventListener('pointerdown', (e) => { if (this.menu && !this.root.contains(e.target)) this.closeMenu(); if (this.ncOn && !this.root.contains(e.target)) this.ncClose(); });
      }
    };
  };
})();

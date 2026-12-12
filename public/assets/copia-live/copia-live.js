// Copia, live: Copia's history panel alone on the page's black, centred (his pick 2026-12-02, variant 2 of three: «то,
// что я себе представлял… посередине»). The one function: several copies picked in order and given back at once, joined
// by a new line in pick order, onto the visitor's own clipboard. Round 2 (his recording of the real Copia, 2026-12-02):
// the Space preview, the row's right-click menu, fourteen items of every kind Copia keeps. Opus 5.5, 2026-12-02.
//
// What is drawn (the depth test, skill live-blocks): the search field (click, Tab or ⌘F; letters dead otherwise; «/»
// offers the kinds), the rows (click, ⌘-click, ⇧-click, ⌘A, ↑↓, ⌫ / ⌘⌫, ⌘Z, the order numbers, ⌘'s Quick Pick digits),
// the facts line, the Space preview (text editable in place as in Copia, ⌘B ⌘I, Revert to Original; pictures and the
// PDF as Quick Look shows them), the item menu with Copy, Copy as Plain Text, Share… (only where the browser has the
// system's own share picker) and Delete. Cut: Paste and Paste as Plain Text (nothing to paste into), Open With, Show in
// Finder, Open in Browser (they lead outside), the empty-space menu, the big window, the Paste Queue deck, the paste
// permission alert. A copy (Return, ⌘C, a double click, the menu's Copy and Copy as Plain Text, ⌘1…⌘9) does what Copia
// does: the panel leaves with its real motion and the copied items move to the top with their new time; departure (his
// word, 2026-12-02): 2.5 s later the panel comes back by itself, as ⌥⌘C would bring it, its room on the page kept.
// Share… and Delete leave it in place, as in Copia. Esc steps back through the menu, the preview, then the search and the
// picks, and stops there (as round 2; his recording does not show what made the real panel leave at 27.67 s).
//
// Every number lives in SPEC once, with its source:
//   src  = Copia's source, ~/.local/share/clipboard/app at 94e69b7 (file: the name)
//   rec  = his recording of the real Copia, 2026-12-02, measured: ~/.local/share/live-blocks/copia/rec-2026-12-02/spec.md
//          (its section and the frame's time)
//   pic  = the README picture ~/.local/share/app-pictures/final/Copia/scene-dark.png (his Mac at 2x, sRGB), the panel at
//          1088..2368 x 576..1422 px
//   ak   = AppKit on his Mac in Dark Aqua
//   unmeasured = nothing better yet
(() => {
  'use strict';
  const SPEC = window.COPIA_SPEC;
  const DATA = window.COPIA_HISTORY || [];
  const KINDS = [['text', 'Text', 'text.alignleft'], ['links', 'Links', 'link'], ['images', 'Images', 'photo'], ['video', 'Video', 'film'],
    ['audio', 'Audio', 'waveform'], ['files', 'Files', 'folder'], ['colors', 'Colors', 'paintpalette']];   // src browser.swift Pane, kindPanes

  const BASE = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  const asset = (n) => new URL('a/' + n, BASE).href;
  const ZF = 16 / SPEC.preview.size;   // the preview's text laid out at 16 px, drawn at its size (openPreview)
  const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && !touchOnly;
  const isSafari = /Safari\//.test(navigator.userAgent) && !/Chrome\/|Chromium\/|Edg\/|OPR\/|Firefox\//.test(navigator.userAgent);
  const browserApp = isSafari ? 'safari' : null;   // the copying app's icon for copies made on the page: only Safari's is on his Mac
  const canShare = typeof navigator.share === 'function';

  // ---------- words and numbers (src text.swift): English words, numbers in the visitor's region, times in their locale
  const lang = navigator.language || 'en-US';
  let region = ''; try { region = new Intl.Locale(lang).maximize().region || ''; } catch (e) { /* none */ }
  const uiLocale = 'en' + (region ? '-' + region : '');
  const nf = (() => { try { return new Intl.NumberFormat(uiLocale); } catch (e) { return new Intl.NumberFormat('en'); } })();
  const grouped = (n) => nf.format(n);
  const counted = (n, forms) => { const f = forms.split('|'); return grouped(n) + ' ' + (n === 1 ? f[0] : f[f.length - 1]); };
  const sizeText = (b) => {
    if (b < 1000) return counted(b, 'byte|bytes');
    let v = b / 1000, u = 0; const units = ['KB', 'MB', 'GB', 'TB'];
    while (v >= 999.95 && u < units.length - 1) { v /= 1000; u++; }
    return new Intl.NumberFormat(uiLocale, { maximumFractionDigits: u === 0 ? 0 : 1 }).format(v) + ' ' + units[u];
  };
  const timeFmt = (() => { try { return new Intl.DateTimeFormat(lang, { timeStyle: 'short' }); } catch (e) { return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }); } })();
  const timeText = (ms) => timeFmt.format(new Date(ms));
  const dayStart = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const dayText = (ms) => {   // src dayText(): Today, Yesterday, then the date (weekday this year), in the interface's English
    const t = dayStart(Date.now()), d = dayStart(ms);
    if (d === t) return 'Today';
    if (d === dayStart(t - 43200000)) return 'Yesterday';
    const same = new Date(d).getFullYear() === new Date(t).getFullYear();
    const s = new Intl.DateTimeFormat(uiLocale, same ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  const seg = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(uiLocale, { granularity: 'grapheme' }) : null;
  const graphemes = (s) => seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s);
  // src TextStats.count, tokenEstimate, roundTokensUp, imageTokens
  const isWordChar = (g) => /^[\p{L}\p{N}]/u.test(g);
  const stats = (s) => {
    let ch = 0, wd = 0, inWord = false;
    for (const g of graphemes(s)) { ch++; const w = isWordChar(g); if (w && !inWord) wd++; inWord = w || (inWord && (g === '-' || g === "'" || g === '’')); }
    let cyr = 0, other = 0; for (const c of s) { const u = c.codePointAt(0); if (u >= 0x400 && u <= 0x4ff) cyr++; else other++; }
    return { chars: ch, words: wd, tokens: cyr / 2.8 + other / 4 };
  };
  const roundTokensUp = (x) => { if (x <= 0) return 0; if (x < 10) return Math.ceil(x); const st = x < 100 ? 5 : x < 1000 ? 10 : x < 10000 ? 50 : 100; return Math.ceil(x / st) * st; };
  const imageTokens = (w, h) => { const a = w * h, s = Math.min(1, 1568 / Math.max(w, h), Math.sqrt(1150000 / a)); return (w * s) * (h * s) / 750; };
  const utf8 = (s) => new TextEncoder().encode(s).length;
  const headline = (t) => { let out = '', sp = false, n = 0; for (const c of t) { if (/\s/u.test(c)) { sp = out.length > 0; continue; } if (sp) { out += ' '; sp = false; n++; } out += c; if (++n >= 300) break; } return out; };
  const isColor = (s) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s);
  const rgb = (hex) => { let h = hex.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); const v = parseInt(h, 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
  const isWebAddress = (s) => { if (!s || /\s/.test(s)) return false; try { const u = new URL(s); return /^https?:$/.test(u.protocol) && !!u.host; } catch (e) { return false; } };
  const sameAddress = (a, b) => { const bare = (s) => s.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, ''); return bare(a) === bare(b); };
  const fold = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();   // src fold(): case, diacritics, width (ё/е with them)
  const htmlText = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };

  // ---------- DOM helpers
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); if (txt != null) e.textContent = txt; return e; };
  const px = (e, o) => { for (const k in o) e.style[k] = typeof o[k] === 'number' && k !== 'opacity' && k !== 'zIndex' && k !== 'fontWeight' ? o[k] + 'px' : o[k]; return e; };
  // Inter's metrics (ascent 1984, descent 494 of 2048): the line box's top for a baseline at `base`.
  const lineTop = (base, size, lh) => base - ((lh - size * 2478 / 2048) / 2 + size * 1984 / 2048);
  const text = (parent, cls, s, size, x, base, weight, extra) => {
    const lh = Math.ceil(size * 1.25);
    const t = el('div', 'cl-t ' + (cls || ''), parent, s);
    px(t, { left: x, top: lineTop(base, size, lh), fontSize: size, lineHeight: lh, fontWeight: weight, ...(extra || {}) });
    return t;
  };
  const symbol = (parent, key, box, mode) => {   // an SF Symbol traced from AppKit (copia-symbols.js)
    const [w, h, tf, d, ink] = window.COPIA_SYMBOLS[key];
    let k, x, y;
    if (mode === 'ink') { k = box[3] / ink[3]; x = box[0] - ink[0] * k + (box[2] - ink[2] * k) / 2; y = box[1] - ink[1] * k; }
    else { k = Math.min(box[2] / w, box[3] / h); x = box[0] + (box[2] - w * k) / 2; y = box[1] + (box[3] - h * k) / 2; }
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'cl-sym'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('viewBox', `0 0 ${w * 40} ${h * 40}`);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', tf);
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); g.appendChild(p); s.appendChild(g);
    px(s, { left: x, top: y, width: w * k, height: h * k }); parent.appendChild(s); return s;
  };
  const icon = (parent, name, box) => {   // an AppKit-rendered icon, 2x and 3x
    const i = el('img', '', parent); i.alt = ''; i.draggable = false; i.decoding = 'async';
    i.src = asset(name + '-2x.png'); i.srcset = `${asset(name + '-2x.png')} 2x, ${asset(name + '-3x.png')} 3x`;   // no «@» in a name: the site's server answers it with a redirect
    px(i, { left: box[0], top: box[1], width: box[2], height: box[2] }); return i;
  };

  // ---------- the selection (src selection.swift, a straight port)
  class Selection {
    constructor() { this.order = []; this.anchor = null; this.base = []; this.cursor = null; }
    copy() { const s = new Selection(); s.order = this.order.slice(); s.anchor = this.anchor; s.base = this.base.slice(); s.cursor = this.cursor; return s; }
    get empty() { return !this.order.length; }
    has(id) { return this.order.includes(id); }
    badge(id) { if (this.order.length < 2) return null; const i = this.order.indexOf(id); return i < 0 ? null : i + 1; }
    clear() { this.order = []; this.anchor = null; this.base = []; this.cursor = null; }
    click(id) { this.order = [id]; this.anchor = id; this.base = []; this.cursor = id; }
    toggle(id) { const i = this.order.indexOf(id); if (i >= 0) this.order.splice(i, 1); else this.order.push(id); this.anchor = id; this.cursor = id; this.base = this.order.filter((x) => x !== id); }
    extend(id, list) {
      const ia = list.indexOf(this.anchor), ib = list.indexOf(id);
      if (this.anchor == null || ia < 0 || ib < 0) { this.click(id); return; }
      const range = ia <= ib ? list.slice(ia, ib + 1) : list.slice(ib, ia + 1).reverse();
      this.order = this.base.concat(range.filter((x) => !this.base.includes(x))); this.cursor = id;
    }
    all(list) { const kept = this.order.filter((x) => list.includes(x)); this.order = kept.concat(list.slice().reverse().filter((x) => !kept.includes(x))); this.anchor = list[0] ?? null; this.base = []; this.cursor = list[0] ?? null; }
    move(step, list, extending) {
      if (!list.length) return;
      const i = this.cursor != null ? list.indexOf(this.cursor) : -1;
      const next = i >= 0 ? list[Math.max(0, Math.min(list.length - 1, i + step))] : step > 0 ? list[0] : list[list.length - 1];
      if (extending && this.anchor != null && list.includes(this.anchor)) this.extend(next, list); else this.click(next);
    }
    remove(ids) { this.order = this.order.filter((x) => !ids.has(x)); this.base = this.base.filter((x) => !ids.has(x)); if (ids.has(this.anchor)) this.anchor = this.order.at(-1) ?? null; if (ids.has(this.cursor)) this.cursor = this.order.at(-1) ?? null; }
  }

  // ---------- the block
  class Block {
    constructor(root) {
      this.root = root;
      this.t0 = Date.now(); this.nextId = 1;
      this.entries = DATA.map((d) => this.fromData(d));
      this.sel = new Selection(); this.query = ''; this.kindToken = null; this.suggestions = []; this.suggestion = 0;
      this.undo = []; this.noteText = null; this.digits = false; this.mods = new Set(); this.armed = true; this.key = true;
      this.lastKeys = []; this.blobs = new Map();
      const C = SPEC.colors, css = root.style;
      for (const [k, v] of Object.entries(C)) css.setProperty('--cl-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()), v);
      css.setProperty('--cl-w-semi', SPEC.weight.semibold);
      if (!onMac && !touchOnly) root.classList.add('cl-foreign');
      this.k = 1;
      this.build();
      this.bind();
      this.reload(); this.setBox(this.contentHeight()); this.selectionChanged();
    }
    // An entry as capture prepares it (src model.swift prepare()); `d` is one of copia-data.js's copies.
    fromData(d) {
      const copied = this.t0 - d.min * 60000;
      if (d.kind === 'image') return this.finish({ kind: 'image', title: 'Image', text: '', app: d.app, copied, bytes: d.img.bytes, img: d.img, width: d.img.w, height: d.img.h });
      if (d.kind === 'files') return this.finish({ kind: 'files', title: d.file.name, text: d.file.name, app: d.app, copied, bytes: d.file.bytes, file: d.file });
      const e = this.make(d.text, d.app, copied, d.url, d.title);
      if (d.html) e.html = d.html;
      return e;
    }
    make(t, app, copied, href, linkTitle) {
      const one = t.trim();
      const e = { text: t, app, copied, bytes: utf8(t), kind: 'text', title: headline(t), url: null };
      if (isColor(one)) { e.kind = 'color'; e.title = one.toUpperCase(); }
      else if (isWebAddress(one)) { e.kind = 'link'; e.title = linkTitle && !sameAddress(linkTitle, one) ? linkTitle : one; }
      else if (href && isWebAddress(href)) { e.kind = 'link'; e.title = sameAddress(one, href) ? href : one; if (href !== one) e.url = href; }
      return this.finish(e);
    }
    finish(e) {
      e.id = this.nextId++; e.deleted = null;
      const s = e.kind === 'image' || e.kind === 'files' ? { chars: 0, words: 0, tokens: 0 } : stats(e.text);
      e.chars = s.chars; e.words = s.words; e.tokens = s.tokens;
      if (e.kind === 'image') e.tokens = imageTokens(e.width, e.height);
      return e;
    }

    // ---------- the scene: the panel on the page's black, its own room reserved so the page never moves
    build() {
      const P = SPEC.panel, W = SPEC.weight;
      this.box = px(el('div', 'cl-box', this.root), { height: SPEC.scene.h });
      this.desk = px(el('div', 'cl-desk', this.box), { width: SPEC.scene.w, height: SPEC.scene.h });
      const p = this.panel = el('div', 'cl-panel', this.desk);
      p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'Copia');   // group, not dialog: it sits in the page, nothing modal (audit 2026-12-12)
      const f = this.field = px(el('div', 'cl-field', p), { position: 'absolute', left: 0, right: 0, top: 0, height: P.field });
      symbol(f, 'magnifyingglass', P.mag, 'ink').style.color = 'var(--cl-mag)';
      this.tokenEl = null;
      const inp = this.input = el('input', '', f);
      inp.type = 'text'; inp.placeholder = 'Search'; inp.maxLength = SPEC.queryLimit; inp.spellcheck = false; inp.autocomplete = 'off';
      inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('aria-label', 'Search'); inp.tabIndex = -1;
      this.layoutInput(P.input.x);
      px(el('div', 'cl-sep', p), { top: P.field });
      this.list = px(el('div', 'cl-list', p), { top: P.field + 1 });
      this.rowsEl = el('div', 'cl-rows', this.list);
      this.foot = px(el('div', 'cl-foot', p), { top: `max(calc(100% - ${P.facts + 1}px), ${P.field + 1}px)` });
      px(el('div', 'cl-sep', this.foot), { top: 0 });
      this.facts = text(this.foot, 'cl-facts', '', P.footSize, 20, 1 + P.footBase, W.regular, { right: 20, letterSpacing: SPEC.ls.facts });
      this.height = 0;
      this.fit();
    }
    // The place in the page (STT's way): the scene's box spans the column, the scene is moved so its centre is the page's.
    // Narrower than the scene (a phone): the whole scene scaled down as one picture to the column's width, its room on
    // the page with it (departure, his word 2026-12-02: the same block on iPhone and MacBook). k = 1 on a desktop.
    fit() {
      const S = SPEC.scene, col = this.root.clientWidth;
      const k = this.k = col && col < S.w ? col / S.w : 1;
      this.box.style.height = S.h * k + 'px';
      if (k < 1) { this.desk.style.left = '0px'; this.desk.style.transformOrigin = '0 0'; this.desk.style.transform = `scale(${k})`; return; }
      this.desk.style.transform = '';
      const page = document.documentElement.clientWidth, left = this.root.getBoundingClientRect().left + window.scrollX - document.documentElement.getBoundingClientRect().left;
      this.desk.style.left = Math.round((page - S.w) / 2 - left) + 'px';
    }

    // ---------- data (src panel.swift reload(), filter())
    reload() {
      const live = new Set(this.entries.filter((e) => !e.deleted).map((e) => e.id));
      const gone = new Set(this.sel.order.filter((id) => !live.has(id)));
      if (gone.size) this.sel.remove(gone);
      this.filter();
    }
    filter() {
      if (this.query.startsWith('/')) {
        const t = this.query.slice(1).trim().toLowerCase();
        this.suggestions = KINDS.filter((k) => !t || k[1].toLowerCase().startsWith(t));
      } else this.suggestions = [];
      this.suggestion = Math.min(this.suggestion, Math.max(0, this.suggestions.length - 1));
      const all = this.entries.filter((e) => !e.deleted).sort((a, b) => b.copied - a.copied || b.id - a.id);
      const pool = this.kindToken ? all.filter((e) => this.inKind(e, this.kindToken)) : all;
      const q = this.query.trim();
      this.shown = q && !this.suggestions.length ? pool.filter((e) => fold(e.title + '\n' + e.text + (e.url ? '\n' + e.url : '')).includes(fold(q))) : pool;
      const rows = [];
      if (this.suggestions.length) this.suggestions.forEach((k) => rows.push({ kind: k }));
      else { let day = null; for (const e of this.shown) { const d = dayStart(e.copied); if (d !== day) { rows.push({ head: dayText(e.copied) }); day = d; } rows.push({ e }); } }
      this.rows = rows;
      this.lastKeys = rows.map((r) => r.kind ? 'k:' + r.kind[0] : r.head ? 'h:' + r.head : 'e:' + r.e.id);
      this.drawRows();
      this.updateFacts();
      this.fitHeight(this.drawnOnce);
      this.drawnOnce = true;
    }
    // src browser.swift inPane()
    inKind(e, k) {
      const ext = (n) => (n.split('.').pop() || '').toLowerCase();
      const imgFile = e.kind === 'files' && /^(png|jpe?g|gif|tiff?|heic|webp)$/.test(ext(e.file.name));
      return k === 'text' ? e.kind === 'text' : k === 'links' ? e.kind === 'link' : k === 'colors' ? e.kind === 'color'
        : k === 'images' ? e.kind === 'image' || imgFile : k === 'files' ? e.kind === 'files' : false;
    }
    rowHeight(r) { const P = SPEC.panel; return (r.kind ? P.kindH : r.head ? P.head : P.rowH) + P.gap; }
    contentHeight() {   // src contentHeight()
      const P = SPEC.panel;
      if (!this.rows || !this.rows.length) return P.field;
      let list = P.bottom; for (const r of this.rows) list += this.rowHeight(r);
      return Math.min(P.max, P.field + 1 + list + (this.suggestions.length ? 0 : 1 + P.facts));
    }
    // src fitHeight(): rows already in place, the bottom edge moves to the new height (the top row holds its top)
    fitHeight(animated) {
      const h1 = this.contentHeight();
      if (h1 === this.height) return;
      if (!animated) { this.setBox(h1); return; }
      const h0 = parseFloat(getComputedStyle(this.panel).height);
      if (this.boxAnim) this.boxAnim.cancel();
      this.setBox(h1);
      this.boxAnim = this.panel.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: SPEC.motion.height, easing: SPEC.motion.ease });
      this.boxAnim.onfinish = () => { this.boxAnim = null; };
    }
    setBox(h) {
      const P = SPEC.panel;
      this.height = h;
      px(this.panel, { height: h, top: 0, left: 0 });
      this.list.style.height = Math.max(0, (this.suggestions.length ? h : Math.max(h - P.facts - 1, P.field + 1)) - P.field - 1) + 'px';
      this.foot.hidden = !!this.suggestions.length;
    }

    // ---------- the rows
    picture(row, e, box) {   // src rows.swift Thumbs.make(): the row's 36 pt picture by kind
      const [x, y, s] = box;
      if (e.kind === 'color') {
        const c = rgb(e.title);
        return px(el('div', 'cl-swatch', row), { left: x + s * 0.1, top: y + s * 0.1, width: s * 0.8, height: s * 0.8, borderRadius: s * 0.16, background: `rgb(${c})` });
      }
      const pic = e.kind === 'image' ? e.img : e.kind === 'files' && e.file.thumb ? e.file.thumb : null;
      if (pic) {   // src rounded(): 86 % of the cell, corners 12 % of the side, a hairline
        const a = pic.w / pic.h, b = s * 0.86, w = a >= 1 ? b : b * a, h = a >= 1 ? b / a : b;
        const im = el('img', 'cl-thumb', row); im.alt = ''; im.draggable = false; im.decoding = 'async'; im.src = asset(pic.thumb || pic.src);
        return px(im, { left: x + (s - w) / 2, top: y + (s - h) / 2, width: w, height: h, borderRadius: s * 0.12 });
      }
      return icon(row, e.kind === 'link' ? 'link' : e.kind === 'files' ? e.file.icon : 'doc', box);
    }
    // one frame (AppKit's reloadData; rec §5: a deletion or its undo reflows the list in one frame, then only the bottom edge moves)
    drawRows() {
      const P = SPEC.panel, R = P.row, W = SPEC.weight;
      this.rowsEl.textContent = ''; this.rowEls = new Map();
      let y = 0;
      this.rows.forEach((r, i) => {
        const h = this.rowHeight(r), key = this.lastKeys[i];
        const row = px(el('div', 'cl-row', this.rowsEl), { top: y + P.gap / 2, height: h - P.gap }); row.dataset.key = key;
        if (r.head) text(row, 'cl-head', r.head, P.headRow.size, P.headRow.x, P.headRow.base - P.gap / 2, W.semibold, { letterSpacing: SPEC.ls.head });
        else if (r.kind) {
          row.classList.add('cl-kind'); row.dataset.kind = r.kind[0];
          el('div', 'cl-pill', row);
          symbol(row, r.kind[2] + '.k', P.kindRow.icon);
          text(row, 'cl-title', r.kind[1], R.titleSize, P.kindRow.textX, P.kindRow.base, W.medium, { letterSpacing: SPEC.ls.title });
          row.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); this.pickKind(r.kind[0]); });
        } else {
          const e = r.e; row.dataset.id = e.id; row.classList.add('cl-entry');
          el('div', 'cl-pill', row);
          const pic = this.picture(row, e, R.pic); pic.classList.add('cl-pic');
          const titleW = R.textR - R.textX;
          text(row, 'cl-title', e.title, R.titleSize, R.textX, R.titleBase, W.medium, { width: titleW, letterSpacing: SPEC.ls.title });
          text(row, 'cl-meta', this.metaText(e), R.metaSize, R.textX, R.metaBase, W.regular, { width: titleW, letterSpacing: SPEC.ls.meta });
          const num = text(row, 'cl-num', '', R.titleSize, R.numR - 40, R.numBase, W.semibold, { width: 40 });
          const app = e.app ? icon(row, e.app, R.app) : null;
          this.rowEls.set(e.id, { row, num, app, pic });
          this.bindRow(row, e);
        }
        y += h;
      });
      this.rowsEl.style.height = y + P.bottom + 'px';
      this.paintSelection();
    }
    metaText(e) {   // src rows.swift metaText()
      const p = [timeText(e.copied)];
      if (e.kind === 'text') p.push(counted(e.chars, 'character|characters'));
      else if (e.kind === 'link') { const a = e.url || e.text.trim(); if (e.title !== a) p.push(a); }
      else if (e.kind === 'color') { const c = rgb(e.title); p.push(`RGB ${c[0]} · ${c[1]} · ${c[2]}`); }
      else if (e.kind === 'image') { p.push(`${e.width} × ${e.height}`, sizeText(e.bytes)); }
      else if (e.kind === 'files') { if (e.bytes > 0) p.push(sizeText(e.bytes)); }
      return p.join(' · ');
    }
    kindLabel(e) { return { text: 'Text', link: 'Link', color: 'Color', image: 'Image', files: 'File' }[e.kind]; }
    get searching() { return document.activeElement === this.input; }
    get focused() { return this.key && !this.searching && !this.editing; }
    paintSelection() {   // src selectionChanged(): only the rows' colours, numbers and the facts line change, in the same frame
      this.list.classList.toggle('cl-focus', this.focused);
      const quick = this.digits ? this.visibleEntryIDs() : [];
      for (const [id, { row, num, app }] of this.rowEls) {
        const on = this.sel.has(id), n = this.sel.badge(id), qi = quick.indexOf(id);
        row.classList.toggle('cl-on', on);
        const shortcut = qi >= 0 ? '⌘' + (qi + 1) : null;
        num.textContent = shortcut || (n != null ? String(n) : '');
        num.classList.toggle('cl-key', !!shortcut && !(on && this.focused));
        num.hidden = !shortcut && n == null;
        if (app) app.hidden = !num.hidden;
      }
      for (const n of this.rowsEl.querySelectorAll('.cl-kind')) n.classList.toggle('cl-hl', n.dataset.kind === (this.suggestions[this.suggestion] || [])[0]);
    }
    selectionChanged(scrollTo) {
      this.noteText = null;
      this.paintSelection();
      if (scrollTo != null) this.scrollToRow(scrollTo);
      this.updateFacts();
      // the preview follows the selection (src selectionChanged(): a new cursor row shows in it at once)
      if (this.preview && !this.preview.closing) { const c = this.sel.cursor ?? this.sel.order.at(-1); if (c != null && c !== this.preview.e.id) this.openPreview(this.byId(c), true); }
    }
    scrollToRow(id) {
      const r = this.rowEls.get(id); if (!r) return;
      const top = parseFloat(r.row.style.top), h = SPEC.panel.rowH, L = this.list;
      if (top < L.scrollTop) L.scrollTop = top; else if (top + h > L.scrollTop + L.clientHeight) L.scrollTop = top + h - L.clientHeight;
    }
    visibleEntryIDs() {   // src: the first nine rows in sight, at least half shown
      const L = this.list, a = L.scrollTop, b = a + L.clientHeight, out = [];
      for (const [id, { row }] of this.rowEls) {
        const t = parseFloat(row.style.top), h = SPEC.panel.rowH;
        if (Math.min(b, t + h) - Math.max(a, t) >= h / 2) out.push(id);
        if (out.length === 9) break;
      }
      return out;
    }
    // src updateFacts(), Facts: objects (or the kind of one) · size · characters · words · ≈tokens; a note instead for 4 s
    updateFacts() {
      const f = this.facts;
      if (this.suggestions.length) { f.textContent = ''; return; }
      f.classList.toggle('cl-note', !!this.noteText);
      if (this.noteText) { f.textContent = this.noteText; return; }
      if (!this.sel.empty) {
        const picked = this.picked();
        const head = picked.length === 1 ? this.kindLabel(picked[0]) : counted(picked.length, 'object|objects');
        let b = 0, ch = 0, wd = 0, tk = 0; for (const e of picked) { b += e.bytes; ch += e.chars; wd += e.words; tk += e.tokens; }
        const parts = []; if (b > 0) parts.push(sizeText(b));
        if (ch > 0) parts.push(counted(ch, 'character|characters'), counted(wd, 'word|words'));
        if (tk >= 1) parts.push('≈ ' + counted(roundTokensUp(tk), 'token|tokens'));
        f.textContent = ''; el('b', '', f, head); if (parts.length) f.appendChild(document.createTextNode('  ·  ' + parts.join('  ·  ')));
        return;
      }
      f.textContent = this.shown.length ? counted(this.shown.length, 'object|objects') : '';
    }
    note(s) {
      this.noteText = s; this.updateFacts();
      clearTimeout(this.noteTimer); this.noteTimer = setTimeout(() => { if (this.noteText === s) { this.noteText = null; this.updateFacts(); } }, SPEC.motion.note);
    }
    byId(id) { return this.entries.find((e) => e.id === id); }
    picked() { return this.sel.order.map((id) => this.byId(id)).filter(Boolean); }
    shownIds() { return this.shown.map((e) => e.id); }

    // ---------- the clipboard (src copy.swift Copia.items, plainText): what the browser can carry of Copia's one write
    blob(src) {   // the file's bytes, fetched once and kept (a write or a share must start inside the press)
      if (!this.blobs.has(src)) this.blobs.set(src, fetch(asset(src)).then((r) => r.blob()));
      return this.blobs.get(src);
    }
    prefetch(es) { for (const e of es) { if (e.kind === 'image') this.blob(e.img.src); if (e.kind === 'files') this.blob(e.file.src); } }
    plainText(es) { return es.filter((e) => e.kind !== 'image').map((e) => e.text).filter(Boolean).join('\n'); }
    hasPlain(es) { return es.some((e) => e.kind !== 'image' && (e.text || '').length > 0); }
    // Several texts: one text joined by a new line; one rich text: its HTML and plain text; a picture (or a picture file):
    // the PNG, with the texts beside it as plain text (a browser writes one item, Copia writes one per pick); a PDF: its
    // name (no browser puts a file on the clipboard). Copia's own write is never captured back (its marker).
    writePicks(es, plain) {
      if (!es.length) return;
      const log = (k, v) => { if (window.__copiaWrites) window.__copiaWrites.push([k, v]); };
      const texts = plain ? this.plainText(es) : es.filter((e) => e.kind !== 'image' && !(e.kind === 'files' && e.file.png)).map((e) => e.text).join('\n');
      const pic = plain ? null : es.find((e) => e.kind === 'image' || (e.kind === 'files' && e.file.png));
      const cb = navigator.clipboard;
      try {
        if (pic && typeof ClipboardItem === 'function' && cb && cb.write) {
          const src = pic.kind === 'image' ? pic.img.src : pic.file.png;
          const parts = { 'image/png': this.blob(src).then((b) => b.type === 'image/png' ? b : new Blob([b], { type: 'image/png' })) };
          if (texts) parts['text/plain'] = new Blob([texts], { type: 'text/plain' });
          log('image/png', src + (texts ? '\n' + texts : ''));
          cb.write([new ClipboardItem(parts)]).catch(() => {});
          return;
        }
        if (!plain && es.length === 1 && es[0].html && typeof ClipboardItem === 'function' && cb && cb.write) {
          log('text/html', es[0].text);
          cb.write([new ClipboardItem({ 'text/html': new Blob([es[0].html], { type: 'text/html' }), 'text/plain': new Blob([es[0].text], { type: 'text/plain' }) })]).catch(() => {});
          return;
        }
        if (!texts) return;
        log('text/plain', texts);
        if (cb && cb.writeText) cb.writeText(texts).catch(() => {});
      } catch (err) { /* refused: nothing more to do */ }
    }
    // src used(): copied back from here, the entries move to the top in their own order (shown at the next reload)
    used(ids) {
      const now = Date.now(), list = ids.map((id) => this.byId(id)).filter(Boolean).sort((a, b) => a.copied - b.copied || a.id - b.id);
      list.forEach((e, i) => { e.copied = now - (list.length - 1 - i); });
    }
    // Return, ⌘C, a double click, the menu's Copy: the picks (with none, Return takes the first row, Spotlight's top hit)
    copySelection(plain, firstIfNone) {
      if (this.hidden) return;   // src: a second Return while the panel leaves copies nothing
      if (this.sel.empty && firstIfNone && this.shown.length) { this.sel.click(this.shown[0].id); this.selectionChanged(); }
      const es = this.picked(); if (!es.length) return;
      if (plain && !this.hasPlain(es)) return;
      this.writePicks(es, plain); this.used(es.map((e) => e.id));
      this.hide();
    }
    // src hide(): the panel leaves with blur, fade and a slight growth (an open preview goes with it); departure, his
    // word: 2.5 s later it comes back by itself, as ⌥⌘C would bring it (src show(): search and picks cleared, the list at
    // its top, the copied items first with their new time). The page keeps its room: nothing else moves.
    hide() {
      const M = SPEC.motion;
      this.hidden = true; this.setDigits(false);
      if (this.menu && !this.menu.choosing) this.closeMenu(true);
      if (document.activeElement === this.input) this.input.blur();
      if (this.preview && this.preview.edit && document.activeElement === this.preview.edit) this.preview.edit.blur();
      const pv = this.preview ? this.preview.box : null;
      const frames = [{ opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' }, { opacity: 0, filter: `blur(${M.hideBlur}px)`, transform: `scale(${M.hideScale})` }];
      const a = this.panel.animate(frames, { duration: M.hide, easing: M.hideEase, fill: 'forwards' });
      if (pv) pv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: M.hide, easing: M.hideEase, fill: 'forwards' });
      a.onfinish = () => {
        this.panel.style.visibility = 'hidden'; a.cancel();
        if (this.preview) { this.preview.box.remove(); this.preview = null; }
        this.reappearTimer = setTimeout(() => this.show(), M.reappear);
      };
    }
    show() {
      this.hidden = false; this.editing = false;
      this.input.value = ''; this.query = ''; this.setToken(null); this.sel.clear(); this.pending = null; this.suggestions = [];
      this.noteText = null; this.key = true; this.armed = this.mods.size === 0;
      this.drawnOnce = false; this.reload(); this.list.scrollTop = 0;
      this.panel.style.visibility = '';
      this.panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SPEC.motion.appear, easing: 'linear' });
      this.selectionChanged();
    }
    quickPick(n) {
      const ids = this.visibleEntryIDs(); if (n >= ids.length) return;
      this.sel.clear(); this.sel.click(ids[n]); this.selectionChanged(); this.copySelection(false);
    }
    // src menuShare(), entryShareItems(): texts as text, pictures and files as files, by the system's own share picker
    share() {
      const es = this.picked(); if (!es.length || !canShare) return;
      const files = [], texts = [];
      for (const e of es) {
        if (e.kind === 'image' || e.kind === 'files') { const src = e.kind === 'image' ? e.img.src : e.file.src; const b = this.blobs.get(src); if (b && b.done) files.push(new File([b.done], e.kind === 'image' ? 'Image.png' : e.file.name, { type: b.done.type })); }
        else texts.push(e.text);
      }
      const data = {}; if (texts.length) data.text = texts.join('\n');
      if (files.length && (!navigator.canShare || navigator.canShare({ files }))) data.files = files;
      if (window.__copiaShares) window.__copiaShares.push({ text: data.text || null, files: (data.files || []).map((f) => f.name) });
      if (!data.text && !data.files) return;
      try { navigator.share(data).catch(() => {}); } catch (err) { /* refused */ }
    }
    deleteSelection() {
      const ids = this.sel.order.slice(); if (!ids.length) return;
      if (this.preview) this.closePreview(true);
      const list = this.shownIds(), first = Math.max(0, list.findIndex((id) => ids.includes(id)));
      this.undo.push([ids, this.sel.copy()]);
      const now = Date.now(); for (const id of ids) { const e = this.byId(id); if (e) e.deleted = now; }
      this.reload();
      const left = this.shownIds(); this.sel.clear(); if (left.length) this.sel.click(left[Math.min(first, left.length - 1)]);
      this.selectionChanged(this.sel.order[0]);
      this.note('Moved to Recently Deleted: ' + counted(ids.length, 'object|objects') + '  ·  ⌘Z');
    }
    undoDelete() {
      const u = this.undo.pop(); if (!u) return false;
      const [ids, before] = u; for (const id of ids) { const e = this.byId(id); if (e) e.deleted = null; }
      this.sel = before; this.reload(); this.selectionChanged(before.order[0]);
      return true;
    }
    selectAll() { this.sel.all(this.shownIds()); this.selectionChanged(); }
    move(step, ext) { this.sel.move(step, this.shownIds(), ext); this.selectionChanged(this.sel.cursor); }
    toList() { if (this.searching) this.input.blur(); this.key = true; this.selectionChanged(); }
    focusSearch() { if (this.preview) this.closePreview(); this.key = true; this.input.focus({ preventScroll: true }); this.input.select(); this.selectionChanged(); }
    // src escape(): the preview first, then the search and the picks together; the panel itself never goes (departure)
    escape() {
      if (this.menu) { this.closeMenu(); return; }
      if (this.preview) { this.closePreview(); return; }
      if (this.query || this.searching || !this.sel.empty || this.kindToken) {
        const had = !!(this.query || this.kindToken);
        this.input.value = ''; this.query = ''; this.setToken(null); this.sel.clear(); this.pending = null;
        if (this.searching) this.input.blur();
        if (had) this.filter();
        this.selectionChanged();
      }
    }
    pickKind(k) {
      this.kindToken = k; this.suggestions = []; this.suggestion = 0;
      this.input.value = ''; this.query = ''; this.setToken(k);
      if (!this.searching) this.input.focus({ preventScroll: true });
      this.filter(); this.selectionChanged();
    }
    moveSuggestion(d) { if (!this.suggestions.length) return; this.suggestion = (this.suggestion + d + this.suggestions.length) % this.suggestions.length; this.paintSelection(); }
    setToken(k) {   // src PanelView.setToken(): the kind's capsule before the search text
      const P = SPEC.panel, T = P.token;
      if (this.tokenEl) { this.tokenEl.remove(); this.tokenEl = null; }
      this.kindToken = k;
      if (!k) { this.layoutInput(P.input.x); return; }
      const K = KINDS.find((x) => x[0] === k);
      const t = this.tokenEl = px(el('div', 'cl-token', this.field), { left: T.x, top: T.y, height: T.h });
      symbol(t, K[2] + '.t', T.icon).style.color = 'var(--cl-secondary)';
      const label = text(t, '', K[1], T.size, T.titleX, T.base, SPEC.weight.medium);
      const w = Math.ceil(T.titleX + label.getBoundingClientRect().width / this.k + T.padR);
      t.style.width = w + 'px';
      this.layoutInput(T.x + w + T.gap + 2);   // src: the field from the token's end + 6, its text 2 further
    }
    layoutInput(x) {
      const I = SPEC.panel.input, lh = I.h;
      px(this.input, { left: x, width: SPEC.panel.w - x - I.right, top: lineTop(I.base, I.size, lh), height: lh, fontSize: I.size, lineHeight: lh, fontWeight: SPEC.weight.regular, letterSpacing: SPEC.ls.search });
    }

    // ---------- Quick Pick's digits (src flagsChanged()): ⌘ alone shows ⌘1… on the rows in sight
    flagsChanged() {
      clearTimeout(this.digitTimer);
      if (this.mods.size === 0) this.armed = true;
      const only = this.mods.size === 1 && this.mods.has('cmd');
      if (!only || this.menu || this.hidden) { this.setDigits(false); return; }
      if (this.digits) return;
      if (this.armed) { this.setDigits(true); return; }
      this.digitTimer = setTimeout(() => this.setDigits(true), SPEC.motion.digits);
    }
    setDigits(on) { if (!on) clearTimeout(this.digitTimer); if (on === this.digits) return; this.digits = on; if (this.rowEls) this.paintSelection(); }

    // ---------- capture (src capture.swift, Store.add): a copy joins at the top at the next 0.25 s poll; the same text
    // again moves its entry to now (back from Recently Deleted too), with the newer copy's app
    capture(t, app, href, html) {
      if (!t) return;
      const M = SPEC.motion.poll, wait = M - ((Date.now() - this.t0) % M);
      setTimeout(() => {
        const found = this.entries.find((e) => e.text === t && e.kind !== 'files' && e.kind !== 'image');
        if (found) { found.copied = Date.now(); found.app = app || found.app; found.deleted = null; if (html) found.html = html; }
        else { const e = this.make(t, app, Date.now(), href); if (html && e.kind === 'text') e.html = html; this.entries.push(e); }
        if (!this.hidden) { const keep = this.list.scrollTop; this.reload(); this.list.scrollTop = keep; this.paintSelection(); }
        if (window.__copiaCaptured) window.__copiaCaptured.push(t);
      }, wait);
    }

    // ---------- the Space preview (src preview.swift): a glass box over the panel, centred on it, 640 wide, as tall as
    // its content; it grows out of the row's picture (uniform scale, the content one picture) and closes back into it
    previewHeight(e) {   // src idealHeight()
      const V = SPEC.preview;
      if (e.kind === 'image') return Math.max(200, Math.min(V.maxH, (V.w - 24) * e.height / e.width + 24 + V.foot));
      if (e.kind === 'files') return V.fileH;
      return null;   // a text: measured once laid out
    }
    openPreview(e, swap) {
      if (!e) return;
      const V = SPEC.preview, W = SPEC.weight;
      if (this.preview && !swap) return;
      if (this.preview) { this.savePreview(); this.preview.box.remove(); this.preview = null; }
      const box = px(el('div', 'cl-preview', this.desk), { borderRadius: V.corner });
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', e.title);
      const body = el('div', 'cl-pv-body', box);
      let edit = null, h = this.previewHeight(e);
      if (e.kind === 'image' || (e.kind === 'files' && e.file.w)) {
        // a picture: inset 12 (src idealHeight); a picture file: Quick Look's view, the picture filling the space above the
        // footer, aspect kept, no inset (rec §2, 56.917)
        const pic = e.kind === 'image' ? e.img : e.file, inset = e.kind === 'image' ? V.picInset : 0;
        const im = el('img', 'cl-pv-img', body); im.alt = ''; im.draggable = false; im.src = asset(pic.src);
        const aw = V.w - 2 * inset, ah = h - V.foot - 2 * inset, a = pic.w / pic.h, w = Math.min(aw, ah * a);
        px(im, { left: (V.w - w) / 2, top: inset + (ah - w / a) / 2, width: w, height: w / a });
      } else if (e.kind === 'files') {   // Quick Look's compact view of a PDF: its pages, scrolled
        const sc = px(el('div', 'cl-pv-pages', body), { left: 0, right: 0, top: 0, bottom: V.foot });
        for (const pg of e.file.pages) { const im = el('img', '', sc); im.alt = ''; im.draggable = false; im.src = asset(pg); }
      } else {
        edit = el('div', 'cl-pv-text', body);
        // a text is editable in place (src: isEditable for texts); a link's address and a colour are read-only
        try { edit.contentEditable = e.kind === 'text' ? (e.html ? 'true' : 'plaintext-only') : 'false'; } catch (err) { edit.contentEditable = 'true'; }
        edit.spellcheck = false;
        if (e.html) edit.innerHTML = e.html; else edit.textContent = e.text;
        // laid out at 16 px and drawn at V.size by its own scale: Safari on iPhone and iPad zooms the page into a field
        // whose font is under 16 px (WebKit: the focused element's used font size, transforms not counted), and the
        // drawn text stays the measured one (Inter's optical size pinned to the drawn size)
        px(edit, { padding: `${V.inset[1] * ZF}px ${(V.inset[0] + 5) * ZF}px`, fontSize: V.size * ZF, lineHeight: V.line * ZF + 'px', fontWeight: W.regular,
          fontVariationSettings: `"opsz" ${V.size}`, right: 'auto', bottom: 'auto', width: V.w * ZF, transformOrigin: '0 0', transform: `scale(${1 / ZF})` });
        edit.addEventListener('input', () => { this.preview.edited = true; this.previewFacts(); });
        edit.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); this.editing = true; this.paintSelection(); });
        edit.addEventListener('focus', () => { this.editing = true; this.paintSelection(); });
        edit.addEventListener('blur', () => { this.editing = false; this.savePreview(); this.paintSelection(); });
      }
      const foot = px(el('div', 'cl-pv-foot', box), { height: V.foot });
      px(el('div', 'cl-sep', foot), { top: 0 });
      const facts = text(foot, 'cl-pv-facts', '', SPEC.panel.footSize, V.factsX, 1 + V.factsBase, W.regular, { letterSpacing: SPEC.ls.facts });
      const revert = px(el('button', 'cl-pv-revert', foot, 'Revert to Original'), { width: V.revert.w, height: V.revert.h, right: V.revert.right, top: 1 + V.revert.top, lineHeight: V.revert.h });
      revert.type = 'button'; revert.tabIndex = -1;
      revert.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); this.revertPreview(); });
      box.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      this.preview = { e, box, edit, facts, revert, edited: false };
      if (h == null) {   // a text: its laid-out height + 2 × 12 + 24 + the footer, within 140..560 (src idealHeight())
        px(box, { width: V.w, height: 2000, left: 0, top: 0, visibility: 'hidden' });
        const used = edit.getBoundingClientRect().height / this.k - 2 * V.inset[1];   // drawn size (the field's own scale counted)
        h = Math.max(V.minText, Math.min(V.maxH, used + 2 * V.inset[1] + 24 + V.foot));
        box.style.visibility = '';
      }
      // src place(): centred on the panel
      const top = Math.round(this.height / 2 - h / 2);
      px(box, { width: V.w, height: h, left: 0, top });
      if (edit) edit.style.height = (h - V.foot) * ZF + 'px';
      this.previewFacts();
      if (swap) return;   // the arrows: the new item in one frame
      const from = this.picRect(e.id);
      if (!from) return;
      const s = Math.min(from.w / V.w, from.h / h), x = from.x + from.w / 2 - V.w * s / 2, y = from.y + from.h / 2 - h * s / 2;
      this.preview.anim = box.animate([{ transform: `translate(${x}px, ${y - top}px) scale(${s})` }, { transform: 'none' }],
        { duration: V.open.ms, easing: V.open.ease });
    }
    picRect(id) {   // the row's picture in the scene's coordinates, if the row is in sight
      const r = this.rowEls.get(id); if (!r) return null;
      const L = this.list, t = parseFloat(r.row.style.top) - L.scrollTop, P = SPEC.panel, R = P.row;
      if (t + R.pic[1] + R.pic[2] / 2 < 0 || t + R.pic[1] + R.pic[2] / 2 > L.clientHeight) return null;
      return { x: R.pic[0], y: P.field + 1 + t + R.pic[1], w: R.pic[2], h: R.pic[2] };
    }
    closePreview(instant) {
      const p = this.preview; if (!p || p.closing) return;
      this.savePreview();
      const to = instant ? null : this.picRect(p.e.id), V = SPEC.preview;
      if (document.activeElement === p.edit) p.edit.blur();
      this.editing = false;
      if (!to) { p.box.remove(); this.preview = null; this.paintSelection(); return; }
      p.closing = true;
      const h = parseFloat(p.box.style.height), top = parseFloat(p.box.style.top);
      const s = Math.min(to.w / V.w, to.h / h), x = to.x + to.w / 2 - V.w * s / 2, y = to.y + to.h / 2 - h * s / 2;
      if (p.anim) p.anim.cancel();
      const a = p.box.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y - top}px) scale(${s})` }], { duration: V.close.ms, easing: V.close.ease, fill: 'forwards' });
      a.onfinish = () => { p.box.remove(); if (this.preview === p) this.preview = null; this.paintSelection(); };
      this.preview = null;
      this.paintSelection();
    }
    togglePreview() {
      if (this.preview) { this.closePreview(); return; }
      const c = this.sel.cursor ?? this.sel.order.at(-1); if (c == null) return;
      this.openPreview(this.byId(c));
    }
    previewFacts() {   // src preview.swift updateFacts(): a text counts live; the rest: kind · size · pixels · ≈tokens
      const p = this.preview; if (!p) return;
      const e = p.e; let parts;
      if (p.edit) {
        const t = p.edit.innerText.replace(/\n$/, ''), s = stats(t);
        const lines = t ? t.split('\n').length : 0;
        parts = [sizeText(utf8(t)), counted(s.chars, 'character|characters'), counted(s.words, 'word|words'), counted(lines, 'line|lines'), '≈ ' + counted(roundTokensUp(s.tokens), 'token|tokens')];
      } else {
        parts = [this.kindLabel(e)];
        if (e.bytes > 0) parts.push(sizeText(e.bytes));
        if (e.kind === 'image') parts.push(`${e.width} × ${e.height}`, '≈ ' + counted(roundTokensUp(imageTokens(e.width, e.height)), 'token|tokens'));
      }
      p.facts.textContent = parts.join('  ·  ');
      p.revert.hidden = !(p.edited || e.original);
    }
    savePreview() {   // src save(): an edited text goes into its entry, the row shows it at once
      const p = this.preview; if (!p || !p.edited || !p.edit) return;
      p.edited = false;
      const e = p.e, t = p.edit.innerText.replace(/\n$/, '');
      if (!e.original) e.original = { text: e.text, html: e.html };
      e.text = t; if (e.html) e.html = p.edit.innerHTML;
      e.title = headline(t); e.bytes = utf8(t); Object.assign(e, stats(t));
      const keep = this.list.scrollTop; this.reload(); this.list.scrollTop = keep;
      p.revert.hidden = false;
    }
    revertPreview() {
      const p = this.preview; if (!p || !p.edit) return;
      const e = p.e; if (!e.original && !p.edited) return;
      if (e.original) { e.text = e.original.text; e.html = e.original.html; e.original = null; }
      p.edited = false;
      if (e.html) p.edit.innerHTML = e.html; else p.edit.textContent = e.text;
      e.title = headline(e.text); e.bytes = utf8(e.text); Object.assign(e, stats(e.text));
      const keep = this.list.scrollTop; this.reload(); this.list.scrollTop = keep; this.previewFacts();
    }

    // ---------- the item menu (src menu.swift makeItemMenu(); look and timing: rec §3)
    openMenu(id, x, y) {
      if (this.menu) this.closeMenu(true);
      if (this.preview) this.closePreview(true);
      if (!this.sel.has(id)) { this.sel.click(id); this.selectionChanged(); }   // src contextMenu(row:): a row outside the picks is picked first
      const es = this.picked(); this.prefetch(es);
      const M = SPEC.menu, W = SPEC.weight;
      const items = [['Copy', '⌘C', () => this.copySelection(false), true], ['Copy as Plain Text', '⌥⇧⌘C', () => this.copySelection(true), this.hasPlain(es)], null];
      if (canShare) items.push(['Share…', '', () => this.share(), true], null);
      items.push(['Delete', '⌘⌫', () => this.deleteSelection(), true]);
      const m = px(el('div', 'cl-menu', this.desk), { borderRadius: M.corner }); m.setAttribute('role', 'menu');
      let yy = M.padTop; const rows = [];
      for (const it of items) {
        if (!it) { px(el('div', 'cl-menu-sep', m), { top: yy + (M.sepH - 1) / 2, left: M.sepX, width: M.w - 2 * M.sepX }); yy += M.sepH; continue; }
        const r = px(el('div', 'cl-mi', m), { top: yy, height: M.rowH, left: M.hlInset, right: M.hlInset, borderRadius: M.hlR }); r.setAttribute('role', 'menuitem');
        if (!it[3]) { r.classList.add('cl-off'); r.setAttribute('aria-disabled', 'true'); }
        text(r, 'cl-mi-t', it[0], M.size, M.textX - M.hlInset, M.base, W.regular, { letterSpacing: SPEC.ls.menu });
        if (it[1]) text(r, 'cl-mi-k', it[1].slice(0, -1) + '\u2009' + it[1].slice(-1), M.size, 0, M.base, W.regular, { right: M.keyRight - M.hlInset, left: 'auto', textAlign: 'right', letterSpacing: SPEC.ls.menuKey });   // rec §3: «⌘ C», the key apart from its modifiers
        rows.push({ r, act: it[2], on: it[3] }); r.dataset.i = rows.length - 1;
        yy += M.rowH;
      }
      const h = yy + M.padBottom;
      // where it opens: at the pointer (rec §3: the menu's top left at the click + M.at), kept inside the page's width;
      // on a scaled scene also inside the scene's height (the page below it is not the Mac's screen)
      const dx = Math.min(x + M.at[0], (document.documentElement.clientWidth - this.desk.getBoundingClientRect().left) / this.k - M.w - 4);
      const dy = this.k < 1 ? Math.max(0, Math.min(y + M.at[1], SPEC.scene.h - h - 4)) : y + M.at[1];
      px(m, { left: dx, top: dy, width: M.w, height: h });
      this.menu = { m, rows, hl: -1, opened: performance.now(), es };
      this.setDigits(false);
      // the row under the point itself: a finger's event may name the menu as its target (Chromium's touch adjustment)
      const hit = (ev) => { const at = document.elementFromPoint(ev.clientX, ev.clientY) || ev.target, n = at.closest && at.closest('.cl-mi'); return n && m.contains(n) ? +n.dataset.i : -1; };
      m.addEventListener('pointermove', (ev) => this.menuHighlight(hit(ev)));
      m.addEventListener('pointerleave', () => this.menuHighlight(-1));
      m.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); });
      m.addEventListener('pointerup', (ev) => { ev.stopPropagation(); const i = hit(ev); if (i >= 0) this.menuChoose(i); });
      m.addEventListener('contextmenu', (ev) => ev.preventDefault());
    }
    menuHighlight(i) {
      const mm = this.menu; if (!mm || mm.choosing) return;
      if (i >= 0 && !mm.rows[i].on) i = -1;
      mm.hl = i; mm.rows.forEach((x, j) => x.r.classList.toggle('cl-hl', j === i));
    }
    // src NSMenu: the chosen row blinks off and on, then the menu fades; the command runs (rec §3)
    menuChoose(i) {
      const mm = this.menu; if (!mm || mm.choosing || i < 0 || !mm.rows[i].on) return;
      if (performance.now() - mm.opened < SPEC.menu.minUp) return;   // the release of the press that opened it chooses nothing
      mm.choosing = true;
      const r = mm.rows[i].r, M = SPEC.menu;
      r.animate([{ background: 'transparent', color: 'var(--cl-menu-text)' }, { background: 'transparent', color: 'var(--cl-menu-text)' }], { duration: M.blink.off });
      mm.rows[i].act();   // the clipboard write must stay inside the press (the browser's rule)
      const a = mm.m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: M.fade.ms, delay: M.blink.off + M.blink.after, easing: M.fade.ease, fill: 'forwards' });
      a.onfinish = () => { mm.m.remove(); if (this.menu === mm) this.menu = null; };
    }
    closeMenu(instant) {
      const mm = this.menu; if (!mm) return;
      this.menu = null;
      if (instant || mm.choosing) { if (!mm.choosing) mm.m.remove(); return; }
      const M = SPEC.menu;
      const a = mm.m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: M.fade.ms, easing: M.fade.ease, fill: 'forwards' });
      a.onfinish = () => mm.m.remove();
    }
    menuKey(e) {
      const mm = this.menu, k = e.key;
      const step = (d) => { const n = mm.rows.length; let i = mm.hl; for (let c = 0; c < n; c++) { i = (i + d + n) % n; if (i < 0) i = d > 0 ? 0 : n - 1; if (mm.rows[i].on) break; } this.menuHighlight(i); };
      if (k === 'ArrowDown') step(1); else if (k === 'ArrowUp') step(-1);
      else if (k === 'Enter' || k === ' ') { if (mm.hl >= 0) { mm.opened = 0; this.menuChoose(mm.hl); } }
      else if (k === 'Escape') this.closeMenu();
      e.preventDefault(); e.stopPropagation();
    }

    // ---------- pointer and keys
    bindRow(row, e) {
      row.addEventListener('mousedown', (ev) => {
        if (ev.button !== 0 || (onMac && ev.ctrlKey)) return;   // ⌃-click is the menu's
        ev.preventDefault(); ev.stopPropagation();
        if (this.menu) { this.closeMenu(); return; }
        const x = (ev.clientX - this.panel.getBoundingClientRect().left) / this.k;
        if (x < SPEC.panel.inset || x > SPEC.panel.w - SPEC.panel.inset) return;   // the side bands are the panel's edge
        this.rowDown(e.id, { cmd: ev.metaKey || (!onMac && ev.ctrlKey), shift: ev.shiftKey }, ev.detail || 1);
      });
      row.addEventListener('mouseup', (ev) => { if (ev.button === 0) this.rowUp(); });
      row.addEventListener('contextmenu', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        if (this.searching) this.input.blur();
        this.key = true;
        const d = this.desk.getBoundingClientRect(); this.openMenu(e.id, (ev.clientX - d.left) / this.k, (ev.clientY - d.top) / this.k);
      });
      // a finger: a tap adds or takes out a pick (departure: no ⌘ on glass); a double tap copies; a long press is the menu
      row.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'mouse') return;
        ev.preventDefault(); ev.stopPropagation();
        this.touch = { id: e.id, x: ev.clientX, y: ev.clientY };
        clearTimeout(this.holdTimer);
        this.holdTimer = setTimeout(() => { if (!this.touch) return; this.touch.held = true; const d = this.desk.getBoundingClientRect(); this.openMenu(e.id, (this.touch.x - d.left) / this.k, (this.touch.y - d.top) / this.k); }, SPEC.touch.hold);
      });
      row.addEventListener('pointermove', (ev) => { if (this.touch && Math.hypot(ev.clientX - this.touch.x, ev.clientY - this.touch.y) > SPEC.touch.slop) { clearTimeout(this.holdTimer); this.touch = null; } });
      row.addEventListener('pointerup', (ev) => {
        if (ev.pointerType === 'mouse' || !this.touch || this.touch.id !== e.id) return;
        clearTimeout(this.holdTimer);
        const t = this.touch; this.touch = null; if (t.held) return;
        if (this.menu) { this.closeMenu(); return; }
        if (this.searching) this.input.blur();
        this.key = true;
        const now = Date.now();
        if (this.lastTap && this.lastTap.id === e.id && now - this.lastTap.t < SPEC.touch.doubleTap) { this.lastTap = null; if (!this.sel.has(e.id)) this.sel.toggle(e.id); this.selectionChanged(); this.copySelection(false); return; }
        this.lastTap = { id: e.id, t: now };
        this.sel.toggle(e.id); this.selectionChanged();
      });
    }
    // src mouseDown(row:flags:clicks:), mouseUp()
    rowDown(id, f, clicks) {
      if (this.searching) this.input.blur();
      this.key = true;
      if (clicks >= 2) { this.pending = null; if (!this.sel.has(id)) this.sel.click(id); this.selectionChanged(); this.copySelection(false); return; }
      if (f.cmd) this.sel.toggle(id);
      else if (f.shift) this.sel.extend(id, this.shownIds());
      else if (this.sel.has(id) && this.sel.order.length > 1) { this.pending = id; this.paintSelection(); return; }
      else this.sel.click(id);
      this.selectionChanged();
    }
    rowUp() { if (this.pending != null) { const id = this.pending; this.pending = null; this.sel.click(id); this.selectionChanged(); } }

    bind() {
      const p = this.panel;
      p.addEventListener('contextmenu', (e) => e.preventDefault());   // the empty-space menu is cut; the browser's never opens over the panel
      p.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        e.stopPropagation();
        if (this.menu && !e.target.closest('.cl-entry')) this.closeMenu();
        this.key = true;
        if (e.target === this.input) { if (this.preview) this.closePreview(); this.selectionChanged(); return; }
        if (!e.target.closest('.cl-row')) { e.preventDefault(); this.paintSelection(); }
      });
      this.input.addEventListener('focus', () => this.selectionChanged());
      this.input.addEventListener('blur', () => this.paintSelection());
      this.input.addEventListener('input', () => { this.query = this.input.value; this.filter(); this.selectionChanged(); });
      // outside the panel: the page is not the Mac; the panel stays, without the keys (grey picks); an open menu closes
      document.addEventListener('pointerdown', (e) => {
        if (this.menu && !this.menu.m.contains(e.target)) this.closeMenu();
        if (p.contains(e.target) || (this.preview && this.preview.box.contains(e.target)) || e.target.closest?.('.cl-menu')) return;
        this.key = false; this.setDigits(false); this.paintSelection();
      }, true);
      window.addEventListener('blur', () => { this.mods.clear(); this.setDigits(false); if (this.menu) this.closeMenu(); });
      // copies made on the page and in the panel's own fields: the copying app is the browser (src capture.swift: the
      // app in front); a selection carrying markup keeps it (rich text), one link's text is a link
      for (const t of ['copy', 'cut']) document.addEventListener(t, (e) => {
        if (this.selfCopy) return;
        const a = document.activeElement;
        let s = '', href = null, html = null;
        if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && a.selectionStart != null) s = a.value.slice(a.selectionStart, a.selectionEnd);
        else {
          const g = getSelection(); s = g ? g.toString() : '';
          const n = g && g.rangeCount ? g.getRangeAt(0).commonAncestorContainer : null;
          const link = n && (n.nodeType === 1 ? n : n.parentElement)?.closest('a[href]');
          if (link && link.textContent.trim() === s.trim()) href = link.href;
          if (g && g.rangeCount && !href) { const d = document.createElement('div'); d.appendChild(g.getRangeAt(0).cloneContents()); if (d.querySelector('b,strong,i,em,a,code')) html = d.innerHTML; }
        }
        if (s) this.capture(s, browserApp, href, html);
      });
      // the page's own copy button (the Homebrew line) writes the clipboard: a copy like any other
      document.addEventListener('click', (e) => {
        const b = e.target.closest && e.target.closest('.cmdline .copy'); if (!b) return;
        const t = b.parentNode.querySelector('code,pre');
        setTimeout(() => { if (b.classList.contains('done') && t) this.capture(t.textContent, browserApp); }, 60);
      });
      document.addEventListener('keydown', (e) => this.onKey(e), true);
      document.addEventListener('keyup', (e) => this.trackMods(e), true);
      // next frame: fit() changes the block's height, which the observed page would report again in the same frame
      new ResizeObserver(() => { cancelAnimationFrame(this.fitRaf); this.fitRaf = requestAnimationFrame(() => this.fit()); }).observe(document.documentElement);
      this.list.addEventListener('scroll', () => { if (this.digits) this.paintSelection(); });
      // the share and copy payloads' bytes, kept once fetched
      const done = (src) => this.blob(src).then((b) => { this.blobs.get(src).done = b; }).catch(() => {});
      this.prefetchDone = done;
      const origPrefetch = this.prefetch.bind(this);
      this.prefetch = (es) => { origPrefetch(es); for (const e of es) { if (e.kind === 'image') done(e.img.src); if (e.kind === 'files') { done(e.file.src); if (e.file.png) done(e.file.png); } } };
    }
    trackMods(e) {
      const m = new Set(); if (e.metaKey || (!onMac && e.ctrlKey)) m.add('cmd'); if (e.altKey) m.add('alt'); if (e.shiftKey) m.add('shift'); if (onMac && e.ctrlKey) m.add('ctrl');
      const same = m.size === this.mods.size && [...m].every((x) => this.mods.has(x));
      this.mods = m; if (!same) this.flagsChanged();
    }
    onKey(e) {
      this.trackMods(e);
      if (this.menu) { if (!/^(Meta|Alt|Shift|Control)$/.test(e.key)) this.menuKey(e); return; }
      if (!this.key || this.hidden) return;
      const a = document.activeElement;
      const inEdit = this.preview && a === this.preview.edit;
      if (a && !inEdit && a !== this.input && a !== document.body && !this.panel.contains(a) && a !== document.documentElement) return;   // another field has the keys
      const cmd = e.metaKey || (!onMac && e.ctrlKey), alt = e.altKey, shift = e.shiftKey, ctrl = onMac && e.ctrlKey;
      const inSearch = a === this.input, k = e.key, none = !cmd && !alt && !shift && !ctrl;
      if (/^(Meta|Alt|Shift|Control|CapsLock|Fn)$/.test(k)) return;
      const stop = () => { e.preventDefault(); e.stopPropagation(); };
      // the preview's text has the keys (src PreviewWindow): its own editing, ⌘B ⌘I; Esc closes the preview
      if (inEdit) {
        if (k === 'Escape') { stop(); this.closePreview(); return; }
        if (cmd && !alt && !ctrl && (e.code === 'KeyB' || e.code === 'KeyI')) { stop(); if (this.preview.e.html) document.execCommand(e.code === 'KeyB' ? 'bold' : 'italic'); return; }
        return;
      }
      if (this.suggestions.length && none) {   // the kinds of «/»
        if (k === 'ArrowDown') { stop(); this.moveSuggestion(1); return; }
        if (k === 'ArrowUp') { stop(); this.moveSuggestion(-1); return; }
        if (k === 'Enter' || k === 'Tab') { stop(); this.pickKind(this.suggestions[this.suggestion][0]); return; }
      }
      // the settable keys at their defaults (src keys.swift Keys.action): ⌘1…⌘9, Return (⌘Return plain), ⌘C, ⌘⌫ (⌫ in the list), Space / ⌘Y
      const digit = /^Digit[1-9]$/.test(e.code) ? +e.code.slice(5) - 1 : -1;
      if (digit >= 0 && cmd && !alt && !ctrl) { stop(); this.quickPick(digit); return; }
      if (k === 'Enter' && !alt && !ctrl && !shift) { stop(); this.copySelection(cmd, true); return; }
      if (cmd && !alt && !shift && !ctrl && e.code === 'KeyC' && !inSearch) { stop(); this.copySelection(false); return; }
      if (cmd && alt && shift && !ctrl && e.code === 'KeyC' && !inSearch) { stop(); this.copySelection(true); return; }   // ⌥⇧⌘C
      if ((k === 'Backspace' || k === 'Delete') && !inSearch && (none || (cmd && !alt && !shift && !ctrl))) { stop(); this.deleteSelection(); return; }
      if (cmd && !alt && !ctrl && !shift && e.code === 'KeyY' && !inSearch) { stop(); if (this.preview || !this.sel.empty) this.togglePreview(); return; }
      if (cmd && !alt && !ctrl) {
        if (e.code === 'KeyF' && !shift) { stop(); this.focusSearch(); return; }
        if (inSearch) return;   // ⌘A ⌘C ⌘X ⌘V ⌘Z ⌘⌫ are the field's own
        if (e.code === 'KeyA' && !shift) { stop(); this.selectAll(); return; }
        if (e.code === 'KeyZ' && !shift) { stop(); this.undoDelete(); return; }
        if (e.code === 'KeyV' && !shift) { this.focusSearch(); return; }   // src: ⌘V in the list starts a search with the clipboard
        return;
      }
      if (inSearch) {
        if (k === 'ArrowUp' || k === 'ArrowDown') { stop(); this.toList(); this.move(k === 'ArrowUp' ? -1 : 1, shift); return; }
        if (k === 'Tab' && !alt && !ctrl && !cmd) { stop(); this.toList(); if (this.sel.empty) this.move(1, false); return; }
        if (k === 'Escape') { stop(); this.escape(); return; }
        if (k === 'Backspace' && !this.input.value && this.kindToken) { stop(); this.setToken(null); this.filter(); this.selectionChanged(); return; }
        return;
      }
      // the list has the keys: ↑ ↓ (⇧), Space, Esc, Tab; letters wait silently for ⌘F (src listKey, Panel.sendEvent)
      if (k === 'ArrowDown' || k === 'ArrowUp') { stop(); this.move(k === 'ArrowUp' ? -1 : 1, shift); return; }
      if (k === ' ' && none) { stop(); if (this.preview || !this.sel.empty) this.togglePreview(); return; }
      if (k === 'Escape') { stop(); this.escape(); return; }
      if (k === 'Tab') { stop(); this.focusSearch(); return; }
      if (!cmd && !ctrl) e.preventDefault();
    }
  }

  const start = () => { window.copiaLive = [...document.querySelectorAll('[data-copia-live]')].map((r) => new Block(r)); };
  if (document.fonts && document.fonts.load) document.fonts.load('14px "Inter Copia"').then(start, start); else start();
})();

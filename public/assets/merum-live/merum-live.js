// Merum, live (round 2, Opus 5.5, 2026-12-04): Merum's one window floating over the ordinary app page, as Merum floats
// over every app (Keep on Top). Moved by its toolbar anywhere over the page, resized by its edges down to Merum's own
// minimum; the notes list beside the open note; plain text typed into a note; notes made with New Note and named in
// words; an empty note left goes; the red button hides the window (Merum's own close is its hot key's hide), and it comes
// back by itself 2 s later; the note row's right-click menu (Pin, Rename, Copy, Delete Note) as his recording measured
// it; the sidebar sliding with his measured curve; the toolbar buttons' hover, press and release; ⌘S saving the note as
// «Name.txt» with no panel (his Merum saves to a set folder silently).
//
// His answers to round 1 (dev/live-blocks.md, «Merum, his answers 2026-12-04») and his scope rule of the same morning
// (skill live-blocks, «The idea»: the first round carries the fewest functions, each exact): Share, More, Search, Sort By,
// the empty space's right-click (New Note) and the toolbar's own right-click menu are left out (NOTES.md).
//
// The depth test (skill live-blocks), from Merum's source (~/.local/share/merum/app at 0.5, mac/window.swift,
// sidebar.swift, editor.swift, app.swift, sizer.swift; shared/note.swift, library.swift, facts.swift): the hot key can
// never be asked of a visitor, so the block is the window itself. Its toolbar is his (screenshot 2026-12-04): the sidebar
// button and New Note. Minimise and zoom drawn, inert (his word: where the app has three lights, draw three).
//
// Every number lives in SPEC once, with its source:
//   vm  = Merum 0.5 in a clean macOS 27.2 test machine, frames at 2x and AX (../variants/NOTES.md, ../rec-vm-2026-12-03/)
//   his = his screenshot of Merum's toolbar on his Mac, 2026-12-04 (../toolbar-his-2026-12-04.png), measured by code
//   src = Merum's source; mac = his Mac's own Merum settings (defaults com.geragaraza.merum, windowMinimum)
//   rec = his three recordings of 2026-12-04, measured: ../rec-his-2026-12-04/spec.json (key named after each number)
//   rt  = TextEdit's measured caret (retyper/rec-2026-12-03/spec.md §5): the same NSTextView caret
//   tl  = the shared traffic lights (~/.local/share/live-blocks/shared/traffic-lights)
//   unmeasured = nothing better yet; never an animation: anything unmeasured happens in one frame
(() => {
  'use strict';
  const SPEC = {
    // src MainWindow.defaultSize 926 x 606, sidebarDefault 241, sidebarMin 182 (ax: 182 at the smallest window)
    first: { W: 926, H: 606, side: 241 },
    sideMin: 182,
    // The minimum, 553 x 352: his real Mac (rec window_resize: 554 x 353 between the hairlines, ±1; mac: Merum's own measure
    // for his bar, windowMinimum.editor 371 + sidebarMin 182 = 553, and his saved frame 553 x 352 at it). Width = 182 + the
    // note's 371: Merum's Sizer found his bar's note part needs 371, more than the counts line's 368 (tools/countswidth.swift),
    // so the bar decides, not the counts line. Height 352 = the VM's (ax 645 x 352) and his frame; Merum's stored height
    // 332 (bar 52 + five rows) is not the binding limit: the window stops 20 pt higher on both Macs (cause not traced).
    // perSidebar (mac 0.629): each point of sidebar over 182 costs the note .629 pt more (src fitSidebar).
    editorMin: 371, minH: 352, perSidebar: 0.6292,
    bar: 52,                                    // ax: AXToolbar 52 tall; the list and the text start at 52
    lights: { x: 19, y: 19 },                   // ax: AXCloseButton 18..34 (14 pt light at 19); his: centre 25.5 from the edge
    sideButton: { x: 96, w: 36 },               // vm: capsule 96..132; his: the same
    newNote: { right: 8, w: 36.5 },             // his: capsule 592.75..629 in a window 637 wide (vm: Search ended 8 from the right)
    cap: { top: 8, h: 36 },                     // vm: capsules y 8..44; his: 8..43.5
    title: { dx: 21, collapsedX: 153, capTop: 20, size: 15, gap: 8 },   // vm: ink from side + 21, 153 hidden, cap top 20; his: 203 = 182 + 21, cap 19.5
    glyph: { side: [8.5, 18.5, 19.5, 15], nw: [11.5, 17, 16.5, 16.5] }, // vm s4b: ink boxes [x from the capsule's left, y, w, h]
    colors: {
      side: 'rgb(37,37,37)', main: 'rgb(30,30,30)', band: 'rgb(28,28,28)',   // vm: sidebar 37, note 30, the bar over the note 28 (his: 34-35 / 28-29)
      split: 'rgb(63,63,63)',                   // vm: the 0.5 pt line at side - 0.5
      capBody: 'rgb(59,59,59)',                 // vm: capsule body 59
      sel: 'rgb(67,67,67)', selFocus: 'rgb(0,122,255)',   // vm: the open note's row, list not focused / focused
    },
    rows: {                                     // ax / vm (src NoteCell: height 56, header 28)
      h: 56, head: 28, groupGap: 13,            // ax p1: «Notes» header at 97 after a pinned row ending at 84
      headX: 11, headCap: 9.5,                  // vm p1: «Pinned» ink from 11, cap top 9.5 (11 pt semibold, src)
      pill: { x: 10, right: 10.5, top: 0.5, bottom: 0.5, r: 8 },   // vm: x 10..230.5 at 241, y +0.5..+55.5; corner fitted 8
      titleX: 19, titleCap: 14.5, titleRight: 19, size: 13,       // vm: ink from 19, cap top 14.5
      dateCap: 32.5, small: 11, gap: 8,         // vm: date and preview cap top 32.5; preview 8 after the date's ink
    },
    text: { inset: 12, pad: 5, top: 10, size: 13, line: 16 },   // src: textContainerInset 12 x 10, padding 5, 13 pt; vm: lines 16
    counter: { h: 22, capTop: 16.5, size: 11, side: 8 },   // src counterHeight 22, frame x 8; vm: digits' top 16.5 above the bottom
    caret: { w: 2, solid: 650, period: 1000, keys: [[1, 0], [0, 0.133], [0, 0.366], [1, 0.5], [1, 1]] },   // vm 2 pt accent; rt blink
    rowRefresh: 300,                            // src MainWindow.edited: the row follows typing 0.3 s after a pause
    recount: 500,                               // src EditorController.recount(after: 0.5)
    back: 2000,                                 // his word (Copia, Retyper, Merum 2026-12-04): back by itself ≈ 2 s later
    // Page placement (departures, his word 2026-12-04: the window floats over the page at the right; the agent's numbers):
    // the window's right edge at the page's own side margin (site.css main: max(16px, 4vw)), its top level with the block's
    // place after the lead; on a column narrower than the window + 2 x 16 the whole window scaled down to it (as STT and
    // Copia), its place kept in the page so that it covers nothing at first. The window never covers the page's own
    // text and controls (the brew line, its Copy button, the links; 2026-12-13, Opus 5.5: at 1280-1512 the 926 pt window
    // lay over Copy and the GitHub link): where 926 does not fit beside them, the first window starts narrower, down to
    // Merum's minimum 553 (a window the user resized, still Merum's own); where even 553 does not fit, it starts below
    // them, at the right, at its full size. Re-placed while untouched whenever the block's place moves (the site's
    // stylesheet can land after this script: the lead 18 px tall, the window over the description, seen in WebKit).
    gutter: 16, clear: 16,   // clear: the least room kept between the window and the page's text (at 1728 the 926 window keeps its 20)
    // The resize zones, rec resize_zones (rec e, the pointer swept over a still window, ±2 pt): per edge [outside,
    // inside] where the cursor turns into the resize shape, and where it lets go once shown (it holds while moving: the
    // zone is wider on the way out): top 4.8 / 2.2, out at 5.5 / 6.2; bottom 5.2 / 3.2, out at 5.8 / 5.2; left 2.8 / 3.2,
    // out at 3.5 / 3.2; right 2 outside on entry, 7 on the way out, its inside not crossed (left's 3.2 taken). Corners
    // (from the corner's hairline point): the outside as the edges, reaching along the edges [along x, along y] inside:
    // top-left 14 / 7, top-right 5 / 9, bottom-right 28 / 9 (y: top-right's), bottom-left not hovered (top-left's).
    zones: {
      n: { enter: [4.8, 2.2], hold: [5.5, 6.2] }, s: { enter: [5.2, 3.2], hold: [5.8, 5.2] },
      w: { enter: [2.8, 3.2], hold: [3.5, 3.2] }, e: { enter: [2, 3.2], hold: [7, 3.2] },
      nw: [14, 7], ne: [5, 9], se: [28, 9], sw: [14, 7],
    },
    // The note row's right-click menu, rec sidebar_context_menu (rec a, six openings at 1:1): 105.5 x 128; pad 5, rows 24,
    // separator blocks 11 (row_layout_pt_from_top; the VM's More menu had 10 and 6: ±1 pt, his menu's own height wins);
    // text 13 pt, ink from 17.5, cap top 8 in its row (text.cap_tops 96 / 144 px: Rename and Copy); highlight bar 7 in from
    // the left and 6.5 from the right (highlight_bar x 14..198 px of 211), corner 7.5 (fitted 7-8); separator 1 pt from 17
    // to 16.5 before the right (separator_line x_inset 34 / 33 px); top-left at the pointer (position); opens in one
    // frame (open), closes with the measured fade (close_fade_E1: t from 41.592 s, alpha).
    menu: { w: 105.5, pad: 5, row: 24, sep: 11, bottom: 5, textX: 17.5, capTop: 8, size: 13, bar: [7, 6.5, 7.5], sepX: [17, 16.5],
      fade: { t: [41.592, 41.617, 41.633, 41.65, 41.667, 41.683, 41.7, 41.717, 41.733, 41.75, 41.767, 41.783], a: [1, 0.87, 0.73, 0.57, 0.43, 0.3, 0.23, 0.17, 0.1, 0.07, 0.03, 0] },
      // glass_colours fitted by tools/glassfit.py (rms 6.3 over five backdrops): saturate 1.5, brightness 0.409 under a
      // white veil .132; blur unmeasured (his menus never lay over text in a measured frame): round 1's 24 px
      // rec glass_over_green.unified_formula, one formula over any backdrop: out = 33.7 + 0.353 G + 0.088 (G - Y)
      // - 0.0547 (max G - min G), G the backdrop under a Gaussian σ 15.7 pt. Drawn as CSS can: blur 15.7, the backdrop's
      // colour away from its grey x (0.353 + 0.088) / 0.353 = 1.249 (saturate), dimmed to 0.353 under a white veil 33.7:
      // exact over grey and text; the last term (darkening by chroma) has no CSS filter, so over a saturated colour the
      // menu is up to 0.0547 x its spread lighter (≈ 10 levels over his green, 14 over the selected blue).
      // tools/glassfit.py shows that a free fit of veil / brightness / saturate trades 4 levels on every grey for those.
      glass: { sat: 1.249, k: 0.353, c: 33.7, blur: 15.7 }, radius: 10.5 },
    // rec note_delete (rec d, two deletes): Delete Note runs when the menu's fade ends; the note taking the open one's place
    // is selected in that frame (src Library.remove: the next, else the one above); the deleted row fades (alpha per
    // frame), the rows under it slide up to their places (progress per frame, 13 frames, ease-out)
    del: { step: 16.7, fade: [1, 0.95, 0.81, 0.675, 0.525, 0.4, 0.275, 0.19, 0.1, 0],
      slide: [0, 0.0625, 0.17, 0.32, 0.46, 0.6, 0.7, 0.79, 0.85, 0.89, 0.93, 0.955, 0.98, 0.99, 1] },
    // rec rename_field (rec a under Zoom 3.41, ratios to the 56 pt pill, ±0.3 pt; colours and timing exact): opens and
    // closes in one frame; ring 1.9 pt rgb(11,145,254) outside a 1.5 pt band rgb(37,98,141), fill rgb(27,27,27); box
    // 4.1 in from the pill's sides, 9.8..29.9 from the row's top; text where the row's name was; all selected
    // rgb(33,98,143); caret rgb(0,120,254) 1.7 x 15.8 after the text. Corner unmeasured (2).
    rename: { inset: 4.1, top: 9.8, h: 20.1, ring: 1.9, band: 1.5, caret: [1.7, 15.8], r: 2 },
    // rec sidebar_slide / rec_c.sidebar_toggle (4 collapses, 4 expands at 1:1, pooled in 16.7 ms bins): the sidebar slides,
    // the window and the note's text stay; starts on the button's release (press_to_slide)
    slide: { step: 16.7,
      collapse: [0, 0.011, 0.047, 0.128, 0.226, 0.287, 0.423, 0.54, 0.624, 0.733, 0.847, 0.903, 0.969, 0.993, 1],
      expand: [0, 0.014, 0.072, 0.109, 0.203, 0.354, 0.471, 0.579, 0.666, 0.791, 0.872, 0.93, 0.967, 0.989, 0.994, 1] },
    // rec_c.toolbar_buttons (annulus luminance around each capsule, his Mac): drawn as a white veil over the capsule whose
    // alpha lifts the idle level to the measured one, a = (L - idle) / (255 - idle). New Note: idle 48, hover 70 (one-frame
    // steps), press 98.5 (one-frame step), held settles to 93 over 1.8 s, release a step to 85 then the measured ease to
    // the hover level in 233 ms (release f6243-6257), released outside: back to idle in 230 ms. Sidebar button: idle 46,
    // hover 57 in 3 frames on and 2 off, press 95.5; its release and settle as New Note's (not measured apart).
    btn: {
      nw: { idle: 48, hover: 70, press: 98.5, held: 93, rel: 85, hoverIn: 0, hoverOut: 0 },
      side: { idle: 46, hover: 57, press: 95.5, hoverIn: 50, hoverOut: 33 },   // held and rel: New Note's, scaled (code)
      settle: 1800, relTable: [85, 84, 82, 80, 79, 78, 77, 77, 76, 74, 74, 73, 73, 72], relStep: 16.7, outFade: 230,
    },
    weight: { body: 450, bold: 700, semibold: 600 },           // unmeasured: Inter's weights standing in for SF's (round 1, fitted)
    ls: { 13: -0.15, 11: -0.1, 15: -0.2 },      // vm: letter-spacing making Inter as wide as SF in the frames (round 1)
  };
  // The notes' times (his word 2026-12-04: fixed and playful): a day of each text written as a time, month as the hour and
  // day as the minutes (M:DD, as the visitor's own clock writes a time; AM, so that 12- and 24-hour clocks show the same
  // digits). Sources in NOTES.md, «The times».
  const TIMES = { fermatDied: [1, 12], wilesLecture: [6, 23], wilesFix: [9, 19], warAndPeace: [2, 6] };

  const CM = window.MerumCM;
  const BASE = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); if (text != null) e.textContent = text; return e; };
  const UNITLESS = new Set(['fontWeight', 'opacity', 'zIndex']);
  const px = (e, o) => { for (const k in o) e.style[k] = typeof o[k] === 'number' && !UNITLESS.has(k) ? o[k] + 'px' : o[k]; return e; };
  // Inter's metrics (ascent 1984, descent 494, cap 1490 of 2048): where a line box starts so that capitals' tops stand at capTop.
  const lineTop = (capTop, size, lh) => capTop - ((lh - size * 2478 / 2048) / 2 + size * (1984 - 1490) / 2048);
  const text = (parent, cls, s, size, x, capTop, extra) => {
    const lh = Math.ceil(size * 1.25);
    const t = el('div', 'ml-t ' + (cls || ''), parent, s);
    px(t, { left: x, top: lineTop(capTop, size, lh), fontSize: size, lineHeight: lh + 'px', letterSpacing: (SPEC.ls[size] || 0) + 'px', fontVariationSettings: `"opsz" ${size}`, ...(extra || {}) });
    return t;
  };
  const symbol = (parent, key, box) => {
    const [w, h, tf, d, ink] = window.MERUM_SYMBOLS[key];
    const k = box[3] / ink[3];
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ml-sym'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('viewBox', `0 0 ${w * 40} ${h * 40}`);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', tf);
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); g.appendChild(p); s.appendChild(g);
    px(s, { left: box[0] - ink[0] * k + (box[2] - ink[2] * k) / 2, top: box[1] - ink[1] * k, width: w * k, height: h * k });
    parent.appendChild(s); return s;
  };
  const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && !touchOnly;
  const cmd = (e) => (onMac ? e.metaKey : e.metaKey || e.ctrlKey);   // ⌘ on a Mac, ⌘ or Ctrl elsewhere (an iPad's keyboard has ⌘)

  // ---------- Merum's core, ported (shared/note.swift Ordinal, shared/facts.swift Facts, mac/sidebar.swift NoteCell)
  const Ordinal = (() => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const scales = ['', 'Thousand', 'Million', 'Billion'];
    const irregular = { One: 'First', Two: 'Second', Three: 'Third', Five: 'Fifth', Eight: 'Eighth', Nine: 'Ninth', Twelve: 'Twelfth' };
    const below1000 = (n) => { const out = []; if (n >= 100) out.push(ones[Math.floor(n / 100)], 'Hundred'); const r = n % 100;
      if (r >= 20) out.push(r % 10 === 0 ? tens[r / 10 | 0] : tens[r / 10 | 0] + '-' + ones[r % 10]); else if (r > 0) out.push(ones[r]); return out; };
    const cardinal = (n) => { let words = [], rest = n, scale = 0;
      while (rest > 0) { const c = rest % 1000; if (c > 0) words = [...below1000(c), ...(scale > 0 ? [scales[scale]] : []), ...words]; rest = Math.floor(rest / 1000); scale++; }
      return words.join(' '); };
    const ord = (w) => irregular[w] || (w.endsWith('y') ? w.slice(0, -1) + 'ieth' : w + 'th');
    const words = (n) => { const w = cardinal(n).split(' '); const parts = w[w.length - 1].split('-'); parts[parts.length - 1] = ord(parts[parts.length - 1]);
      w[w.length - 1] = parts.join('-'); return w.join(' '); };
    return { noteName: (n) => words(n) + ' Note' };
  })();
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const Facts = {
    count(s) {   // src Facts.count: characters as seen, words as runs of letters and digits (- ' ’ inside), ≈ tokens
      let chars = 0, words = 0, inWord = false, cyr = 0, other = 0;
      const step = (ch) => {
        chars++;
        const w = /[\p{L}\p{N}]/u.test(ch);
        if (w && !inWord) words++;
        inWord = w || (inWord && (ch === '-' || ch === "'" || ch === '’'));
        for (const u of ch) { const c = u.codePointAt(0); if (c >= 0x400 && c <= 0x4ff) cyr++; else other++; }
      };
      if (seg && s.length < 200000) for (const g of seg.segment(s)) step(g.segment);
      else for (const ch of s) step(ch);   // a long note: code points (graphemes differ only in combining marks)
      return { chars, words, tokens: Facts.roundUp(cyr / 2.8 + other / 4) };
    },
    roundUp(x) { if (x <= 0) return 0; if (x < 10) return Math.ceil(x); const st = x < 100 ? 5 : x < 1000 ? 10 : x < 10000 ? 50 : 100; return Math.ceil(x / st) * st; },
    line(f) { const n = (v, one, many) => `${v.toLocaleString('en-US')} ${v === 1 ? one : many}`;
      return [n(f.chars, 'character', 'characters'), n(f.words, 'word', 'words'), '≈ ' + n(f.tokens, 'token', 'tokens')].join(' · '); },
  };
  const fmtTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  const fmtDay = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
  const fmtShort = new Intl.DateTimeFormat(undefined, { dateStyle: 'short' });
  const dateText = (t) => {   // src NoteCell.dateText: the time today, Yesterday, the weekday within a week, else the short date
    const d = new Date(t), now = new Date(), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const days = Math.round((day(now) - day(d)) / 864e5);
    if (days <= 0) return fmtTime.format(d).replace(' ', ' ');
    if (days === 1) return 'Yesterday';
    if (days > 0 && days < 7) return fmtDay.format(d);
    return fmtShort.format(d);
  };
  const today = ([h, m]) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.getTime(); };
  const preview = (s) => s.slice(0, 300).split(/\s+/).filter(Boolean).join(' ');   // src NoteCell.previewText

  // ---------- the notes (shared/library.swift: newNote, leave)
  let uid = 0;
  class Library {
    constructor(seed) {
      this.notes = seed.map((n, i) => ({ id: ++uid, title: n.title, renamed: false, pinned: false, created: n.time, modified: n.time, position: i + 1, text: n.text, state: null, madeHere: false, loading: !!n.loading, head: n.head || '' }));
    }
    get list() { return [...this.notes].sort((x, y) => x.position - y.position); }   // manual order, Merum's default
    freeName(except) { const taken = new Set(this.notes.filter((n) => n !== except).map((n) => n.title)); let i = 1; while (taken.has(Ordinal.noteName(i))) i++; return Ordinal.noteName(i); }
    newNote() {
      const t = Date.now();
      const n = { id: ++uid, title: this.freeName(), renamed: false, pinned: false, created: t, modified: t, position: Math.max(0, ...this.notes.map((x) => x.position)) + 1, text: '', state: null, madeHere: true, loading: false, head: '' };
      this.notes.push(n); return n;
    }
    remove(list) { this.notes = this.notes.filter((n) => !list.includes(n)); }
    // src Library.leave: a note made or emptied here and left empty goes, silently
    leave(n) { if (this.notes.includes(n) && n.madeHere && n.text.length === 0) { this.remove([n]); return true; } return false; }
    rename(n, name) {   // src Library.rename: one line, trimmed; an empty name gives the default back
      const clean = name.split(/\r?\n/).join(' ').trim();
      if (!clean) { if (!n.renamed) return false; n.renamed = false; n.title = this.freeName(n); }
      else { if (clean === n.title && n.renamed) return false; n.title = clean; n.renamed = true; }
      n.modified = Date.now(); return true;
    }
  }
  const pinName = (pin, count) => (pin ? 'Pin ' : 'Unpin ') + (count > 1 ? 'Notes' : 'Note');   // src History.pinName
  // src Saver.fileName: «/» and «:» become «-», leading dots go, empty is «Note»
  const fileName = (t) => { let s = t.replace(/[/:]/g, '-').replace(/^\.+/, '').trim(); return s || 'Note'; };

  // ---------- the block
  class Block {
    constructor(root) {
      this.root = root;
      const F = SPEC.first;
      this.W = F.W; this.H = F.H; this.side = F.side;
      // Fermat's margin note exactly as Merum read it off p. 61 of the 1670 Diophantus (the product picture's note,
      // app-pictures/apps/Merum/expected-on-his-mac.txt, Vision's errors kept: his word, as Pixlift or OCR would copy it),
      // its English, Diophantus's question beside it, and «Война и мир» whole (Tolstoy's text, the Merum bench copy).
      const WP = 'Лев ТОЛСТОЙ\n Война и мир\n ТОМ I\n Часть I\n Глава 1\n— Eh bien, mon prince. Gênes et Lucques ne sont plus que des apanages, des поместья, de la famille Buonaparte.';
      this.lib = new Library([
        { title: 'First Note', time: today(TIMES.fermatDied), text: 'OBSERVATIO DOMINI PETRI DE FERMAT.\nNVbum autem in duos cubos, aut quadratoquadratum in duos quadratoquadratos\nsO generaliter nullam in infinitum vltra quadratum potejtatem in duos einf-\ndem nominis fas eft diuidere cuius rei demonftrationem mirabilem fane deséxi.\nHanc marginis éxiguitas non caperet.' },
        { title: 'Second Note', time: today(TIMES.wilesLecture), text: "Fermat's note, in English:\nIt is impossible to separate a cube into two cubes, or a fourth power into two fourth powers, or in general any power higher than the second into two like powers. I have discovered a truly marvellous proof of this, which this margin is too narrow to contain." },
        { title: 'Third Note', time: today(TIMES.wilesFix), text: 'Arithmetica, Book II, question 8: divide a given square into two squares.\n16 = 256/25 + 144/25\nFermat wrote his note beside it, in the margin of his copy.' },
        { title: 'Fourth Note', time: today(TIMES.warAndPeace), text: '', loading: true, head: WP },
      ]);
      const wp = this.lib.notes[3];
      fetch(new URL('a/war-and-peace.txt', BASE).href).then((r) => r.text()).then((s) => {
        wp.text = s; wp.loading = false; wp.state = null; wp.head = '';
        if (this.cur === wp) { this.showNote(wp, false); this.recount(0); }
        this.renderList();
      }).catch(() => {});
      this.cur = this.lib.notes[0];
      this.picked = [this.cur.id];   // the selected rows, in the order picked (src NotesListController.picked)
      this.collapsed = false; this.key = false; this.listFocus = false; this.hidden = false; this.moved = false;
      this.steps = [];               // one history over text and new notes, in time order (src History)
      const C = SPEC.colors, css = root.style;
      for (const [k, v] of Object.entries({ side: C.side, main: C.main, band: C.band, split: C.split, capbody: C.capBody, sel: C.sel, selfocus: C.selFocus, 'pill-r': SPEC.rows.pill.r + 'px' })) css.setProperty('--ml-' + k, v);
      // The window lives in the page's own coordinates (it scrolls with the page), over everything in it
      this.host = el('div', 'ml-float', document.querySelector('main') || document.body);   // in <main> (audit 2026-12-12, WCAG 1.3.1); main is static, so the window is placed against the page as before
      for (const k of ['--ml-side', '--ml-main', '--ml-band', '--ml-split', '--ml-capbody', '--ml-sel', '--ml-selfocus', '--ml-pill-r']) this.host.style.setProperty(k, css.getPropertyValue(k));
      if (!onMac && !touchOnly) this.host.classList.add('ml-foreign');
      const Gl = SPEC.menu.glass;
      const veil = Gl.c / 255;
      this.host.style.setProperty('--ml-glass', `blur(${Gl.blur}px) saturate(${Gl.sat}) brightness(${(Gl.k / (1 - veil)).toFixed(4)})`);
      this.host.style.setProperty('--ml-veil', `rgba(255,255,255,${veil.toFixed(4)})`);
      this.host.style.setProperty('--ml-menu-r', SPEC.menu.radius + 'px');
      this.win = el('div', 'ml-win', this.host);
      this.win.setAttribute('role', 'group'); this.win.setAttribute('aria-label', 'Merum');   // group, not application (audit 2026-12-12)
      px(this.win, { fontWeight: SPEC.weight.body });
      this.layer = el('div', 'ml-layer', this.host);   // menus and the rename field: over the window, scaled with it
      this.build();
      this.place();
      let lastW = document.documentElement.clientWidth;
      const replace = () => { cancelAnimationFrame(this.fitRaf); this.fitRaf = requestAnimationFrame(() => {
        const w = document.documentElement.clientWidth;
        if (w !== lastW || (!this.moved && Math.round(this.pageOrigin().y) !== this.placedAt)) { lastW = w; this.place(); } }); };
      const ro = new ResizeObserver(replace); ro.observe(document.documentElement); ro.observe(this.host.parentNode);
      if (document.fonts) document.fonts.ready.then(() => { if (!this.moved) this.place(); });
      addEventListener('load', replace);
      this.bindGlobal();
      this.setKey(false);
      this.showNote(this.cur, false);
      this.renderList();
      this.recount(0);
    }

    // ---------- placing the window on the page
    pageOrigin() { const r = this.root.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY }; }
    place() {
      const vw = document.documentElement.clientWidth, G = SPEC.gutter, F = SPEC.first;
      const k = vw < F.W + 2 * G ? (vw - 2 * G) / F.W : 1;
      if (k !== this.k) { this.k = k; this.moved = false; }
      px(this.root, { height: k < 1 ? F.H * k : 0 });   // a narrow page keeps the window's room, so it covers nothing at first
      if (!this.moved) {
        const o = this.pageOrigin(), margin = Math.max(G, vw * 0.04);
        this.placedAt = Math.round(o.y);
        const f = k < 1 ? { W: F.W, y: o.y } : this.fit(Math.round(o.y), vw - margin);
        if (f.W !== this.W) { this.W = f.W; this.side = F.side; }   // a new first width: the sidebar fitted to it afresh (fitSide)
        this.pos = k < 1 ? { x: G, y: o.y } : { x: Math.round(vw - margin - f.W), y: Math.round(f.y) };
      }
      this.W = Math.min(this.W, this.maxW()); this.fitSide();
      this.clamp(); this.apply(); this.layout();
    }
    // The page's own text lines and controls after the block, in page coordinates: what the first window must not cover
    obstacles() {
      const out = [], sx = scrollX, sy = scrollY, after = (n) => this.root.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING;
      const add = (r) => { if (r.width > 0 && r.height > 0) out.push({ right: r.right + sx, top: r.top + sy, bottom: r.bottom + sy }); };
      const w = document.createTreeWalker(this.host.parentNode, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (n) =>
        n === this.host || n === this.root ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (!after(n)) continue;
        if (n.nodeType === 3) { if (n.data.trim()) { const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) add(r); } }
        else if (n.matches('a, button, input, select, textarea, [tabindex], .cmdline')) add(n.getBoundingClientRect());
      }
      return out;
    }
    fit(y, right) {
      const F = SPEC.first, gap = SPEC.clear, obs = this.obstacles();
      const beside = obs.filter((r) => r.top < y + F.H && r.bottom > y);
      const L = beside.length ? Math.max(...beside.map((r) => r.right)) : -Infinity;
      if (L + gap <= right - F.W) return { W: F.W, y };
      const W = Math.floor(right - L - gap);
      if (W >= this.minW()) return { W, y };
      return { W: F.W, y: Math.ceil(Math.max(...obs.map((r) => r.bottom))) + gap };
    }
    maxW() { return (document.documentElement.clientWidth) / this.k; }
    minW() { return SPEC.sideMin + SPEC.editorMin; }
    // src fitSidebar: the sidebar never wider than the window leaves beside the narrowest whole note; it does not grow back
    // by itself when the window widens (the sidebar's holding priority: the note takes the room)
    fitSide() {
      const m = SPEC.sideMin, p = SPEC.perSidebar, W = this.W;
      let most = Math.floor((W - SPEC.editorMin + p * m) / (1 + p));
      while (most > m && most + SPEC.editorMin + Math.ceil(p * (most - m)) > W) most--;
      this.side = Math.max(m, Math.min(this.side, most));
    }
    clamp() {   // kept on the page: wholly inside its width, the toolbar never above its top
      const vw = document.documentElement.clientWidth;
      this.pos.x = Math.max(0, Math.min(this.pos.x, vw - this.W * this.k));
      this.pos.y = Math.max(0, this.pos.y);
    }
    apply() {
      for (const e of [this.win, this.layer]) px(e, { left: this.pos.x, top: this.pos.y, transform: this.k < 1 ? `scale(${this.k})` : '' });
      px(this.win, { width: this.W, height: this.H });
    }

    // ---------- building the window
    build() {
      const w = this.win, S = SPEC;
      this.sideEl = el('div', 'ml-side', w);
      this.band = el('div', 'ml-band', w);
      this.splitEl = el('div', 'ml-split', w);
      this.listEl = el('div', 'ml-list', this.sideEl); this.listEl.tabIndex = 0; this.listEl.setAttribute('role', 'listbox'); this.listEl.setAttribute('aria-label', 'Notes');
      px(this.listEl, { top: S.bar });
      this.edWrap = el('div', 'ml-ed ml-ibeam', w);
      this.count = el('div', 'ml-count', w);
      // the toolbar: its bare parts move the window (a window's title bar), under the buttons
      this.barEl = el('div', 'ml-bar', w); px(this.barEl, { height: S.bar });
      this.lights = window.MacTrafficLights.create(w, { at: S.lights, active: false, close: () => this.hide(), minimize: false, zoom: false });
      this.sideCap = el('div', 'ml-cap', w);
      this.sideBtn = this.button(this.sideCap, 'Hide Sidebar', 'sidebar.left', S.glyph.side, S.sideButton.w, () => this.toggleSidebar(), 'side');
      this.titleEl = text(w, 'ml-title', '', S.title.size, 0, S.title.capTop, { width: 200 });
      this.newCap = el('div', 'ml-cap', w);
      this.newBtn = this.button(this.newCap, 'New Note', 'square.and.pencil', S.glyph.nw, S.newNote.w, () => this.newNote(), 'nw');
      // the editor (CodeMirror under Merum's look: 13 pt laid out at 16 px and scaled: a phone zooms into text under 16 px)
      this.view = new CM.EditorView({ parent: this.edWrap, state: this.makeState('', false) });
      el('div', 'ml-rim', w);
      // edges, then each corner as two arms (along its two edges), above the edges
      this.grips = ['n', 's', 'e', 'w', 'ne', 'ne', 'nw', 'nw', 'se', 'se', 'sw', 'sw'].map((d, i) => { const g = el('div', 'ml-grip ml-g-' + d, this.host); g.dataset.d = d; g.dataset.arm = i >= 4 ? (i % 2 ? 'y' : 'x') : ''; return g; });
      for (const g of this.grips) {
        g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { this.held = g.dataset.d; this.placeGrips(); } });
        g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && this.held === g.dataset.d && !this.sizing) { this.held = null; this.placeGrips(); } });
      }
      this.listEl.addEventListener('pointerdown', (e) => this.listPress(e));
      this.listEl.addEventListener('keydown', (e) => this.listKey(e));
      this.listEl.addEventListener('contextmenu', (e) => this.rowMenu(e));
      this.listEl.addEventListener('dblclick', (e) => { const r = e.target.closest('.ml-row'); if (r && r.dataset.id) this.beginRename(this.byId(+r.dataset.id)); });   // src: double-click renames
      this.listEl.addEventListener('copy', (e) => this.listCopy(e));
      this.listEl.addEventListener('focus', () => { this.listFocus = true; this.listEl.classList.add('ml-focus'); this.setKey(true); });
      this.listEl.addEventListener('blur', () => { this.listFocus = false; this.listEl.classList.remove('ml-focus'); });
      this.view.contentDOM.addEventListener('focus', () => { this.setKey(true); this.caretOn(true); });
      this.view.contentDOM.addEventListener('blur', () => this.caretOn(false));
      this.bindDrag(); this.bindResize();
    }
    // A toolbar button with its measured looks (SPEC.btn): a veil over the capsule, its alpha moved by WAAPI from the
    // measured levels; the action on release inside (rec_c press_to_slide: the slide starts on mouse-up)
    button(cap, label, sym, ink, wdt, fn, kind) {
      const b = el('button', 'ml-btn', cap); b.setAttribute('aria-label', label);
      px(b, { left: 0, width: wdt });
      const veil = el('div', 'ml-veil', cap);
      symbol(b, sym, [ink[0], ink[1] - SPEC.cap.top, ink[2], ink[3]]);
      const B = SPEC.btn, M = B[kind], N = B.nw, A = (L) => (L - M.idle) / (255 - M.idle);
      // the sidebar button's held and released levels: New Note's, scaled between its own hover and press
      const scale = (L) => M.hover + (L - N.hover) / (N.press - N.hover) * (M.press - M.hover);
      const held = kind === 'nw' ? N.held : scale(N.held), rel = kind === 'nw' ? N.rel : scale(N.rel);
      let cur = 0, anim = null, over = false, down = false;
      const now = () => (anim ? +getComputedStyle(veil).opacity : cur);
      const to = (frames, ms) => {   // frames: alphas evenly spaced over ms (0: one frame)
        const from = now(); if (anim) anim.cancel(); anim = null;
        cur = frames[frames.length - 1]; veil.style.opacity = cur;
        if (ms > 0) anim = veil.animate([{ opacity: from }, ...frames.map((o) => ({ opacity: o }))], { duration: ms, easing: 'linear' });
      };
      const hoverA = () => A(M.hover);
      b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; over = true; if (!down) to([hoverA()], M.hoverIn); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; over = false; if (!down) to([0], M.hoverOut); });
      b.addEventListener('pointerdown', (e) => { if (e.button !== 0 || b.disabled) return; e.preventDefault(); e.stopPropagation(); this.setKey(true);
        down = true; to([A(M.press)], 0); to([A(held)], B.settle);
        const up = (u) => { removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); down = false;
          const r = b.getBoundingClientRect(), inside = u.type === 'pointerup' && u.clientX >= r.left && u.clientX <= r.right && u.clientY >= r.top && u.clientY <= r.bottom;
          if (inside) {
            const T = B.relTable, end = T[T.length - 1], ah = u.pointerType === 'mouse' ? A(M.hover) : 0;
            to([A(rel)], 0);
            to(T.slice(1).map((L) => A(rel) + (A(rel) - ah) * ((L - T[0]) / (T[0] - end))), (T.length - 1) * B.relStep);
            fn();
          } else to([0], B.outFade);
        };
        addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
      return b;
    }
    makeState(doc, readOnly) {
      const z = 16 / SPEC.text.size, T = SPEC.text;
      return CM.EditorState.create({ doc, extensions: [
        CM.history(), CM.drawSelection({ cursorBlinkRate: 0 }), CM.EditorView.lineWrapping, CM.EditorState.readOnly.of(readOnly),
        CM.keymap.of([{ key: 'Mod-z', run: () => this.undo(), preventDefault: true }, { key: 'Mod-Shift-z', run: () => this.redo(), preventDefault: true },
          { key: 'Mod-y', run: () => this.redo(), preventDefault: true },
          // NSTextView: Tab types a tab (the browser would move the keys out of the note)
          { key: 'Tab', run: (v) => { v.dispatch(v.state.replaceSelection('\t'), { userEvent: 'input.type' }); return true; }, preventDefault: true }, ...CM.defaultKeymap]),
        CM.EditorView.contentAttributes.of({ spellcheck: 'false', autocorrect: 'off', autocapitalize: 'off', 'aria-label': 'Note' }),
        CM.EditorView.theme({
          '.cm-scroller': { fontSize: '16px', lineHeight: T.line * z + 'px', letterSpacing: SPEC.ls[13] * z + 'px', fontVariationSettings: '"opsz" 13', fontWeight: SPEC.weight.body },
          '.cm-content': { padding: `${T.top * z}px 0 ${T.top * z}px`, minHeight: '100%' },
          '.cm-line': { padding: `0 ${T.pad * z}px` },
          '.cm-cursor': { width: SPEC.caret.w * z + 'px', marginLeft: -SPEC.caret.w * z / 2 + 'px' },
        }),
        CM.EditorView.updateListener.of((u) => this.edUpdate(u)),
      ] });
    }

    layout() {
      const S = SPEC, side = this.collapsed ? 0 : this.side, W = this.W;
      this.win.classList.toggle('ml-collapsed', this.collapsed);
      px(this.sideEl, { width: side }); px(this.splitEl, { left: side - 0.5 });
      px(this.band, { left: side });
      px(this.sideCap, { left: S.sideButton.x, width: S.sideButton.w });
      this.sideBtn.setAttribute('aria-label', this.collapsed ? 'Show Sidebar' : 'Hide Sidebar');
      const nw = W - S.newNote.right - S.newNote.w;
      px(this.newCap, { left: nw, width: S.newNote.w });
      const tx = this.collapsed ? S.title.collapsedX : side + S.title.dx;
      px(this.titleEl, { left: tx - 1, width: Math.max(0, nw - S.title.gap - tx) });
      const T = S.text, z = 16 / T.size, mainW = W - side;
      px(this.edWrap, { left: side + T.inset, top: S.bar, width: (mainW - 2 * T.inset) * z, height: (this.H - S.bar - S.counter.h) * z, transform: `scale(${1 / z})` });
      const C = S.counter, lh = 14;
      px(this.count, { left: side + C.side, width: mainW - 2 * C.side, top: lineTop(this.H - C.capTop, C.size, lh), fontSize: C.size, lineHeight: lh + 'px', letterSpacing: SPEC.ls[11] + 'px', fontVariationSettings: '"opsz" 11' });
      if (this.rows) this.renderList();
      this.placeGrips();
      this.view.requestMeasure();
    }
    // SPEC.zones in the window's points, scaled with it (k); the edge or corner under the pointer takes its wider «hold»
    placeGrips() {
      const Z = SPEC.zones, k = this.k, x = this.pos.x, y = this.pos.y, w = this.W * k, h = this.H * k;
      const band = (d) => { const z = Z[d], held = this.held && this.held.includes(d); const [o, i] = held ? z.hold : z.enter; return [o * k, i * k]; };
      const [no, ni] = band('n'), [so, si] = band('s'), [wo, wi] = band('w'), [eo, ei] = band('e');
      const arms = (d) => { const [ax, ay] = Z[d].map((v) => v * k), top = d[0] === 'n', left = d[1] === 'w';
        const [vo, vi] = top ? [no, ni] : [so, si], [ho, hi] = left ? [wo, wi] : [eo, ei];
        const xArm = [left ? x - ho : x + w - ax, top ? y - vo : y + h - vi, ax + ho, vo + vi];   // along the top / bottom edge
        const yArm = [left ? x - ho : x + w - hi, top ? y - vo : y + h - ay, ho + hi, ay + vo];   // along the side edge
        return { x: xArm, y: yArm }; };
      const box = { n: [x, y - no, w, no + ni], s: [x, y + h - si, w, so + si], w: [x - wo, y, wo + wi, h], e: [x + w - ei, y, eo + ei, h] };
      const corner = { ne: arms('ne'), nw: arms('nw'), se: arms('se'), sw: arms('sw') };
      for (const g of this.grips) {
        const d = g.dataset.d, [l, t, gw, gh] = g.dataset.arm ? corner[d][g.dataset.arm] : box[d];
        px(g, { left: l, top: t, width: gw, height: gh, display: this.hidden ? 'none' : '' });
      }
    }

    // ---------- the window's states
    setKey(v) {
      if (this.key === v) return;
      this.key = v;
      this.win.classList.toggle('ml-key', v); this.win.classList.toggle('ml-off', !v);
      this.lights.setActive(v);
      if (!v) this.closeMenu(true);
      this.caretOn(v && this.view.hasFocus);
    }
    caretOn(v) { this.edWrap.classList.toggle('ml-caret', !!v && this.key); this.blink(); }
    // rt: solid for 0.65 s after any change, then the measured fade blink, once a second
    blink() {
      const layer = this.edWrap.querySelector('.cm-cursorLayer'); if (!layer) return;
      if (this.blinkAnim) this.blinkAnim.cancel();
      const C = SPEC.caret;
      this.blinkAnim = layer.animate(C.keys.map(([o, off]) => ({ opacity: o, offset: off })), { duration: C.period, delay: C.solid, iterations: Infinity, easing: 'linear' });
    }
    hide() {   // src App.hide: NSApp.hide, the window gone in one frame; back by itself (his word), not key
      this.closeMenu(true); this.endRename(true);
      this.leave(this.cur);
      this.hidden = true; this.host.classList.add('ml-hidden'); this.placeGrips();
      if (document.activeElement && this.win.contains(document.activeElement)) document.activeElement.blur();
      this.setKey(false);
      clearTimeout(this.backT);
      this.backT = setTimeout(() => { this.hidden = false; this.host.classList.remove('ml-hidden'); this.placeGrips(); }, SPEC.back);
    }
    // The sidebar slides (SPEC.slide, measured): the list and its background move with the edge, the window and the
    // note's text stay; the layout changes where the text cannot be seen to move: a collapse at its end, an expand at its
    // start. The toolbar's title takes its new place with the layout (unmeasured: one frame).
    toggleSidebar() {
      if (this.slideEnd) this.slideEnd();   // a press during a slide: the slide ends where it was going, the new one starts
      this.endRename(true); this.closeMenu(true);
      const S = SPEC.slide, w = this.side, collapse = !this.collapsed;
      const table = collapse ? S.collapse : S.expand, n = table.length - 1;
      const at = (p) => `translateX(${(collapse ? -p : p - 1) * w}px)`;
      if (collapse && this.listFocus) this.focusEditor();
      if (!collapse) { this.collapsed = false; this.fitSide(); this.layout(); }
      this.sideBtn.setAttribute('aria-label', collapse ? 'Show Sidebar' : 'Hide Sidebar');
      const kf = table.map((p, i) => ({ transform: at(p), offset: i / n }));
      // fill forwards: the last step holds until end() runs; without it a frame could paint between the effect's end and the
      // finish event, the whole sidebar back for one frame (the check's «never back» caught it, 2026-12-13)
      const anims = [this.sideEl, this.splitEl].map((e) => e.animate(kf, { duration: n * S.step, easing: 'linear', fill: 'forwards' }));
      this.sliding = collapse ? 'collapse' : 'expand';
      const end = () => {
        if (this.slideEnd !== end) return;
        this.slideEnd = null; this.sliding = null;
        for (const a of anims) a.cancel();
        if (collapse) { this.collapsed = true; this.layout(); }
      };
      this.slideEnd = end;
      anims[0].onfinish = end;
    }

    // ---------- moving and resizing (a window's title bar and edges)
    bindDrag() {
      this.barEl.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault(); this.setKey(true); this.closeMenu(true);
        const x0 = e.pageX - this.pos.x, y0 = e.pageY - this.pos.y, id = e.pointerId;
        const mv = (m) => { if (m.pointerId !== id) return; this.moved = true; this.pos.x = m.pageX - x0; this.pos.y = m.pageY - y0; this.clamp(); this.apply(); this.placeGrips(); };
        const up = (u) => { if (u.pointerId !== id) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      });
    }
    bindResize() {
      for (const g of this.grips) g.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || this.hidden) return;
        e.preventDefault(); e.stopPropagation(); this.setKey(true); this.closeMenu(true); this.endRename(false);
        const d = g.dataset.d, k = this.k, id = e.pointerId;
        const s = { x: this.pos.x, y: this.pos.y, W: this.W, H: this.H, px: e.pageX, py: e.pageY };
        const right = s.x + s.W * k, bottom = s.y + s.H * k;
        document.documentElement.classList.add('ml-sizing-' + d); this.sizing = true;
        const mv = (m) => {
          if (m.pointerId !== id) return;
          const dx = (m.pageX - s.px) / k, dy = (m.pageY - s.py) / k, vw = document.documentElement.clientWidth;
          let W = s.W, H = s.H;
          if (d.includes('e')) W = Math.min(s.W + dx, (vw - s.x) / k);
          if (d.includes('w')) W = Math.min(s.W - dx, right / k);
          if (d.includes('s')) H = s.H + dy;
          if (d.includes('n')) H = Math.min(s.H - dy, bottom / k);
          W = Math.round(Math.max(this.minW(), W)); H = Math.round(Math.max(SPEC.minH, H));
          this.W = W; this.H = H; this.moved = true;
          this.pos.x = d.includes('w') ? right - W * k : s.x;
          this.pos.y = d.includes('n') ? bottom - H * k : s.y;
          this.fitSide(); this.apply(); this.layout();
        };
        const up = (u) => { if (u.pointerId !== id) return; document.documentElement.classList.remove('ml-sizing-' + d); this.sizing = false; this.held = null; this.placeGrips(); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      });
    }

    // ---------- the list
    byId(id) { return this.lib.notes.find((n) => n.id === id); }
    // the rows: the notes, and while some are pinned a «Pinned» group first and a «Notes» group after it (src rows)
    rowsNow() {
      const list = this.lib.list, pinned = list.filter((n) => n.pinned);
      if (!pinned.length) return list.map((n) => ({ note: n }));
      const rest = list.filter((n) => !n.pinned);
      return [{ head: 'Pinned' }, ...pinned.map((n) => ({ note: n })), ...(rest.length ? [{ head: 'Notes' }, ...rest.map((n) => ({ note: n }))] : [])];
    }
    noteRows() { return this.rows.filter((r) => r.note); }
    renderList() {
      const R = SPEC.rows, side = this.side;
      this.rows = this.rowsNow();
      const top = this.listEl.scrollTop;
      this.listEl.textContent = '';
      let y = 0;
      const inner = el('div', '', this.listEl);
      this.rows.forEach((r, i) => {
        if (r.head) {
          if (i > 0) y += R.groupGap;
          const h = el('div', 'ml-row', inner); px(h, { top: y, height: R.head });
          text(h, 'ml-head', r.head, R.small, R.headX, R.headCap, { fontWeight: SPEC.weight.semibold });
          y += R.head; return;
        }
        const n = r.note, row = el('div', 'ml-row', inner);
        row.dataset.id = n.id; row.setAttribute('role', 'option');
        px(row, { top: y, height: R.h });
        const sel = this.picked.includes(n.id);
        row.classList.toggle('ml-sel', sel); row.setAttribute('aria-selected', sel);
        row.classList.toggle('ml-ring', !!(this.menu && this.menu.ids.includes(n.id)));
        px(el('div', 'ml-pill', row), { left: R.pill.x, right: R.pill.right, top: R.pill.top, bottom: R.pill.bottom });
        text(row, 'ml-rt', n.title, R.size, R.titleX - 0.5, R.titleCap, { width: side - R.titleX - R.titleRight + 0.5, fontWeight: SPEC.weight.bold });
        const line = text(row, '', '', R.small, R.titleX - 0.5, R.dateCap, { width: side - R.titleX - R.titleRight + 0.5, display: 'flex', gap: R.gap + 'px' });
        const d = el('span', 'ml-rd', line, dateText(n.modified)); d.style.flex = 'none';
        const p = el('span', 'ml-rp', line, preview(n.loading ? n.head : n.text)); px(p, { overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 });
        r.el = row; y += R.h;
      });
      px(inner, { position: 'relative', height: y });
      this.listEl.scrollTop = top;
      if (this.renaming) this.placeRename();
    }
    listPress(e) {
      if (e.button !== 0 || (e.ctrlKey && onMac)) return;   // ⌃-click is a right click on a Mac (contextmenu)
      this.setKey(true);
      const rowEl = e.target.closest('.ml-row');
      const n = rowEl && rowEl.dataset.id ? this.byId(+rowEl.dataset.id) : null;
      if (this.renaming && (!n || n !== this.renaming.note)) this.endRename(false);
      if (this.renaming) return;
      e.preventDefault(); this.listEl.focus({ preventScroll: true });
      if (!n) { this.clickedEmpty(); return; }
      if (cmd(e)) {   // ⌘-click: add or take out; the open note stays selected when it is the last one (src)
        if (this.picked.includes(n.id)) { if (this.picked.length > 1) this.picked = this.picked.filter((x) => x !== n.id); }
        else this.picked.push(n.id);
        this.renderList(); return;
      }
      if (e.shiftKey) {
        const ids = this.noteRows().map((r) => r.note.id), a = ids.indexOf(this.cur.id), b = ids.indexOf(n.id);
        this.picked = ids.slice(Math.min(a, b), Math.max(a, b) + 1); this.renderList(); return;
      }
      this.open(n, false);
    }
    clickedEmpty() {   // src clickedEmpty: back to the open note alone; an open note left empty goes
      if (this.cur && this.cur.text.length === 0 && this.lib.notes.length > 1 && this.cur.madeHere) { this.leave(this.cur); return; }
      this.picked = [this.cur.id]; this.renderList();
    }
    listKey(e) {
      if (this.renaming) return;
      const rows = this.noteRows(), i = rows.findIndex((r) => r.note === this.cur);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const j = Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
        if (rows[j]) this.open(rows[j].note, false);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {   // src NotesTable: ⌫ ⌦ ⌘⌫ delete the selected notes, no question
        e.preventDefault(); this.deleteNotes(this.picked.map((id) => this.byId(id)).filter(Boolean));
      } else if (e.key === 'Enter') { e.preventDefault(); if (this.picked.length === 1) this.beginRename(this.cur); }   // src: Return renames
      else if (e.key === 'Escape') { e.preventDefault(); this.picked = [this.cur.id]; this.renderList(); }
      else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); this.focusEditor(); }
      else if (cmd(e) && e.key.toLowerCase() === 'a') { e.preventDefault(); this.picked = rows.map((r) => r.note.id); this.renderList(); }
      else if (cmd(e) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); }
      else if (e.key === ' ') e.preventDefault();
    }
    // ⌘C in the list: the selected notes' texts as plain text, one line break between, in the order picked (src copySelected)
    listCopy(e) { e.clipboardData.setData('text/plain', this.copyText()); e.preventDefault(); }
    copyText() { return this.picked.map((id) => this.byId(id)).filter((n) => n && n.text).map((n) => n.text).join('\n'); }

    // ---------- the row's right-click menu (src menuNeedsUpdate; SPEC.menu from his recording)
    rowMenu(e) {
      e.preventDefault();
      if (this.hidden || touchOnly) return;   // touch: no right click (NOTES)
      const rowEl = e.target.closest('.ml-row'), n = rowEl && rowEl.dataset.id ? this.byId(+rowEl.dataset.id) : null;
      this.closeMenu(true); this.endRename(false);
      if (!n) return;   // empty space: New Note (src), left out until recorded
      this.setKey(true); this.listEl.focus({ preventScroll: true });
      // a right click on a row outside the selection acts on that row alone, opened (src, as Finder)
      if (!this.picked.includes(n.id)) this.open(n, false);
      const list = this.picked.map((id) => this.byId(id)).filter(Boolean), many = list.length > 1;
      const items = [
        { t: pinName(!list.every((x) => x.pinned), list.length), fn: () => this.pin(list) }, { sep: true },
        ...(many ? [] : [{ t: 'Rename', fn: () => this.beginRename(n) }]),
        { t: 'Copy', fn: () => this.copy() }, { sep: true },
        { t: many ? 'Delete Notes' : 'Delete Note', fn: () => this.deleteNotes(list), late: true },
      ];
      const wr = this.win.getBoundingClientRect();
      this.openMenu(items, (e.clientX - wr.left) / this.k, (e.clientY - wr.top) / this.k, list.map((x) => x.id));
    }
    openMenu(items, x, y, ids) {
      const M = SPEC.menu, box = el('div', 'ml-menu', this.layer); box.setAttribute('role', 'menu'); box.tabIndex = -1;
      let yy = M.pad; const rows = [];
      for (const it of items) {
        if (it.sep) { px(el('div', 'ml-msep', box), { top: yy + M.sep / 2 - 0.5, left: M.sepX[0], right: M.sepX[1] }); yy += M.sep; continue; }
        const r = el('div', 'ml-mi', box); r.setAttribute('role', 'menuitem'); px(r, { top: yy, left: M.bar[0], right: M.bar[1], borderRadius: M.bar[2] });
        r._t = text(r, '', it.t, M.size, M.textX - M.bar[0] - 0.5, M.capTop, {});
        rows.push({ it, r }); yy += M.row;
      }
      px(box, { left: x, top: y, width: M.w, height: yy + M.bottom });
      // NSMenu fits its widest item: wider than the measured menu only by what a longer label needs (Unpin Notes…)
      const need = Math.max(...rows.map((o) => o.r._t.scrollWidth)), base = this.menuBase || (this.menuBase = this.textWidth('Delete Note', M.size));
      const mw = M.w + Math.max(0, need - base), mh = yy + M.bottom; px(box, { width: mw });
      // it hangs outside the window over the page where it must (rec e); at the screen's right edge it opens to the left of
      // the pointer (rec glass_over_green.setup), at the bottom it moves up (AppKit keeps a menu on its screen)
      const wr = this.win.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight;
      if (wr.left + (x + mw) * this.k > vw) px(box, { left: x - mw });
      if (wr.top + (y + mh) * this.k > vh) px(box, { top: Math.max((-wr.top) / this.k, (vh - wr.top) / this.k - mh) });
      const m = { box, rows, hi: -1, ids };
      m.setHi = (i) => { if (m.hi === i) return; m.hi = i; rows.forEach((o, j) => o.r.classList.toggle('ml-hi', j === i)); };
      // Delete waits for the fade's end (rec note_delete), the rest act at once (rename_field: the field opens as the menu fades)
      m.choose = (i) => { const it = rows[i].it; const f = this.closeMenu(false); if (it.late && f) f.then(it.fn); else it.fn(); };
      box.addEventListener('pointermove', (e) => { const r = e.target.closest('.ml-mi'); m.setHi(r ? rows.findIndex((o) => o.r === r) : -1); });
      box.addEventListener('pointerleave', () => m.setHi(-1));
      box.addEventListener('pointerdown', (e) => e.preventDefault());
      box.addEventListener('pointerup', (e) => { const r = e.target.closest('.ml-mi'); if (r) m.choose(rows.findIndex((o) => o.r === r)); });
      box.addEventListener('contextmenu', (e) => e.preventDefault());
      box.addEventListener('keydown', (e) => {
        const n = rows.length;
        if (e.key === 'Escape') { e.preventDefault(); this.closeMenu(false); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); m.setHi((m.hi + 1) % n); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); m.setHi(m.hi < 0 ? n - 1 : (m.hi - 1 + n) % n); }
        else if (e.key === 'Enter' && m.hi >= 0) { e.preventDefault(); m.choose(m.hi); }
      });
      this.menu = m; this.renderList();
      this.menuDoc = (e) => { if (!box.contains(e.target)) this.closeMenu(false); };
      setTimeout(() => { if (this.menu === m) { document.addEventListener('pointerdown', this.menuDoc, true); box.focus({ preventScroll: true }); } }, 0);
    }
    // closed: the measured fade (SPEC.menu.fade), or at once when the window goes or the sidebar moves
    closeMenu(now) {
      const m = this.menu; if (!m) return;
      this.menu = null; document.removeEventListener('pointerdown', this.menuDoc, true);
      m.box.style.pointerEvents = 'none'; m.box.removeAttribute('role');
      let done = null;
      if (now) m.box.remove();
      else { const F = SPEC.menu.fade, t0 = F.t[0], dur = (F.t[F.t.length - 1] - t0) * 1000;
        const a = m.box.animate(F.a.map((o, i) => ({ opacity: o, offset: (F.t[i] - t0) / (F.t[F.t.length - 1] - t0) })), { duration: dur, easing: 'linear', fill: 'forwards' });
        done = a.finished.then(() => m.box.remove(), () => m.box.remove()); }
      this.renderList();
      if (this.key && !this.renaming && document.activeElement && (document.activeElement === m.box || document.activeElement === document.body)) this.listEl.focus({ preventScroll: true });
      return done;
    }
    textWidth(s, size, weight) { const c = (this.cv ||= document.createElement('canvas').getContext('2d')); c.font = `${weight || SPEC.weight.body} ${size}px "Inter Merum"`; return c.measureText(s).width + (SPEC.ls[size] || 0) * s.length; }

    pin(list) {   // src pin: unpins when every one is pinned, else pins them all; one undo step
      const on = !list.every((n) => n.pinned);
      for (const n of list) n.pinned = on;
      this.steps.push({ kind: 'pin', notes: list, on });
      this.renderList();
    }
    deleteNotes(list) {   // src Library.delete: for good, one undo step brings them back
      list = list.filter((n) => this.lib.notes.includes(n)); if (!list.length) return;
      const before = this.rowTops();
      this.cur.state = this.view.state;
      const next = this.neighbour(list);
      this.lib.remove(list);
      this.steps.push({ kind: 'delete', notes: list, open: this.cur });
      if (!this.lib.notes.includes(this.cur)) { if (next) { this.cur = next; this.showNote(next, false); } else this.empty(); }
      this.picked = [this.cur.id]; this.renderList(); this.recount(0);
      this.animateRows(before, list);
    }
    // src Library.remove: the note that takes the open one's place in the list is shown next, else the one above
    neighbour(gone) {
      if (!gone.includes(this.cur)) return this.cur;
      const L = this.lib.list, at = L.indexOf(this.cur);
      return L.slice(at + 1).find((n) => !gone.includes(n)) || L.slice(0, at).reverse().find((n) => !gone.includes(n)) || null;
    }
    rowTops() { const m = new Map(); for (const r of this.rows || []) if (r.note && r.el) m.set(r.note.id, { top: parseFloat(r.el.style.top), el: r.el }); return m; }
    // rec note_delete: the gone rows fade where they were, the rows that moved slide from their old places (a header too)
    animateRows(before, gone) {
      const D = SPEC.del, inner = this.listEl.firstChild; if (!inner) return;
      for (const n of gone) { const b = before.get(n.id); if (!b) continue;
        const g = b.el; g.classList.remove('ml-sel', 'ml-ring'); g.style.zIndex = 0; inner.insertBefore(g, inner.firstChild);
        g.animate(D.fade.map((o, i) => ({ opacity: o, offset: i / (D.fade.length - 1) })), { duration: (D.fade.length - 1) * D.step, easing: 'linear', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove()); }
      for (const r of this.rows) { if (!r.note || !r.el) continue; const b = before.get(r.note.id); if (!b) continue;
        const dy = b.top - parseFloat(r.el.style.top); if (!dy) continue; r.el.style.zIndex = 1;
        r.el.animate(D.slide.map((p, i) => ({ transform: `translateY(${dy * (1 - p)}px)`, offset: i / (D.slide.length - 1) })), { duration: (D.slide.length - 1) * D.step, easing: 'linear' }); }
    }
    copy() {   // src copySelected, onto the system clipboard
      const t = this.copyText();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(() => this.copyFallback(t)); else this.copyFallback(t);
    }
    copyFallback(t) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (_) {} a.remove(); this.listEl.focus({ preventScroll: true }); }
    // ⌘S (src File > Save…): his Merum writes «Name.txt» to its folder with no panel; here the browser's download of it,
    // no dialog of ours (a browser that asks where to save asks by its own setting)
    save() {
      const n = this.cur, a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([this.view.state.doc.toString()], { type: 'text/plain;charset=utf-8' }));
      a.download = fileName(n.title) + '.txt'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }

    // ---------- rename in place (src beginRename: the row's name becomes a field, all of it selected; Return or a press
    // elsewhere keeps it, Esc puts the old name back; an empty name gives the default back). SPEC.rename: his recording.
    beginRename(n) {
      if (!n || this.collapsed) return;
      if (this.cur !== n) this.open(n, false);
      const box = el('div', 'ml-rf', this.layer), f = el('input', '', box), caret = el('div', 'ml-rf-caret', box);
      f.value = n.title; f.spellcheck = false; f.setAttribute('aria-label', 'Name');
      this.renaming = { note: n, field: f, box, caret };
      this.placeRename();
      f.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); this.endRename(false); this.listEl.focus(); } else if (e.key === 'Escape') { e.preventDefault(); this.endRename(true); this.listEl.focus(); } });
      f.addEventListener('blur', () => setTimeout(() => this.endRename(false), 0));
      for (const t of ['input', 'select', 'keyup', 'pointerup', 'selectionchange']) (t === 'selectionchange' ? document : f).addEventListener(t, this.renaming.sync = this.renaming.sync || (() => this.renameCaret()));
      f.focus({ preventScroll: true }); f.select(); this.listEl.classList.add('ml-focus');
      this.renameCaret();
    }
    placeRename() {
      const r = this.rows.find((x) => x.note === this.renaming.note); if (!r) return this.endRename(true);
      const R = SPEC.rows, N = SPEC.rename, z = 16 / R.size, rowTop = parseFloat(r.el.style.top) + SPEC.bar - this.listEl.scrollTop;
      const left = R.pill.x + N.inset, w = this.side - R.pill.x - R.pill.right - 2 * N.inset;
      // the ring and the band as inset shadows: a border snaps to device pixels (1.9 drew as 1 or 1.5)
      px(this.renaming.box, { left, top: rowTop + N.top, width: w, height: N.h, borderRadius: N.r, boxShadow: `inset 0 0 0 ${N.ring}px rgb(11,145,254), inset 0 0 0 ${N.ring + N.band}px rgb(37,98,141)` });
      // the text where the row's name was: its ink from titleX, cap top titleCap in the row (rec: «no shift»)
      const tx = R.titleX - 0.5 - left, lh = 17;
      px(this.renaming.field, { left: tx, top: lineTop(R.titleCap - N.top, R.size, lh), width: (w - N.ring - tx) * z, height: lh * z, fontSize: '16px', lineHeight: lh * z + 'px',
        letterSpacing: SPEC.ls[13] * z + 'px', transformOrigin: '0 0', transform: `scale(${1 / z})`, fontVariationSettings: '"opsz" 13', fontWeight: SPEC.weight.bold });
      this.renaming.tx = tx; this.renaming.inner = N.h;
      this.renameCaret();
    }
    // the caret drawn as measured (1.7 x 15.8, rgb(0,120,254)) after the text before it; the browser's own is hidden
    renameCaret() {
      const r = this.renaming; if (!r) return;
      const f = r.field, a = f.selectionStart, b = f.selectionEnd, z = 16 / SPEC.rows.size, N = SPEC.rename;
      const on = a === b && document.activeElement === f;
      r.caret.style.display = on ? '' : 'none'; if (!on) return;
      const x = r.tx + this.textWidth(f.value.slice(0, a), SPEC.rows.size, SPEC.weight.bold) - f.scrollLeft / z;
      px(r.caret, { left: x - N.caret[0] / 2, top: (r.inner - N.caret[1]) / 2, width: N.caret[0], height: N.caret[1] });
      if (r.blink) r.blink.cancel();
      const C = SPEC.caret;   // rt: TextEdit's measured blink, the same AppKit caret
      r.blink = r.caret.animate(C.keys.map(([o, off]) => ({ opacity: o, offset: off })), { duration: C.period, delay: C.solid, iterations: Infinity, easing: 'linear' });
    }
    endRename(cancel) {
      const r = this.renaming; if (!r) return; this.renaming = null;
      const old = { title: r.note.title, renamed: r.note.renamed };
      if (!cancel && this.lib.rename(r.note, r.field.value)) this.steps.push({ kind: 'rename', note: r.note, old });
      document.removeEventListener('selectionchange', r.sync); if (r.blink) r.blink.cancel();
      r.box.remove();
      if (r.note === this.cur) this.titleEl.textContent = r.note.title;
      this.renderList();
    }

    // ---------- notes
    open(n, focus) {
      const old = this.cur, before = this.rowTops();
      if (old && old !== n) old.state = this.view.state;
      this.cur = n; this.picked = [n.id];
      this.showNote(n, focus);
      const left = old && old !== n && this.leave(old, true);
      this.renderList(); this.recount(0);
      if (left) this.animateRows(before, [old]);
      const r = this.rows.find((x) => x.note === n); if (r && r.el) r.el.scrollIntoView({ block: 'nearest' });
    }
    showNote(n, focus) {
      if (!n.state || n.state.readOnly !== n.loading) n.state = this.makeState(n.text, n.loading);
      this.quiet = true; this.view.setState(n.state); this.quiet = false;
      this.titleEl.textContent = n.title;
      if (focus) this.focusEditor();
    }
    focusEditor() { this.view.focus(); this.setKey(true); this.caretOn(true); }
    leave(n, noRender) {   // an empty note left behind goes (src Library.leave), its row as a deleted one (both removeRows .effectFade)
      if (!n || !this.lib.notes.includes(n)) return;
      const next = this.cur === n ? this.neighbour([n]) : null, before = this.rowTops();
      if (!this.lib.leave(n)) return;
      this.steps = this.steps.filter((s) => s.note !== n);
      if (this.cur === n) { if (next) { this.cur = next; this.picked = [next.id]; this.showNote(next, false); } else this.empty(); }
      if (!noRender) { this.renderList(); this.recount(0); this.animateRows(before, [n]); }
      return true;
    }
    empty() { const n = this.lib.newNote(); this.cur = n; this.picked = [n.id]; this.showNote(n, false); }   // src ensureNote
    newNote() {   // src MainWindow.newNote
      const old = this.cur;
      if (old && old.text.length === 0 && !old.loading) {
        if (this.lib.notes.length === 1) { this.focusEditor(); return; }
        if (old.madeHere) { this.lib.remove([old]); this.steps = this.steps.filter((s) => s.note !== old); }
      }
      if (old && this.lib.notes.includes(old)) old.state = this.view.state;
      const n = this.lib.newNote();
      this.steps.push({ kind: 'new', note: n });
      this.cur = n; this.picked = [n.id]; this.showNote(n, true);
      this.renderList(); this.recount(0);
      const r = this.rows.find((x) => x.note === n); if (r) r.el.scrollIntoView({ block: 'nearest' });
    }

    // ---------- the text
    edUpdate(u) {
      if (u.selectionSet || u.docChanged) this.blink();
      if (!u.docChanged || this.quiet) return;
      const n = this.cur; n.text = u.state.doc.toString(); n.modified = Date.now(); n.madeHere = true;
      const userEdit = u.transactions.some((t) => t.annotation(CM.Transaction.userEvent) && !t.isUserEvent('undo') && !t.isUserEvent('redo'));
      const last = this.steps[this.steps.length - 1];
      if (userEdit && !(last && last.kind === 'text' && last.note === n)) this.steps.push({ kind: 'text', note: n });
      clearTimeout(this.rowT); this.rowT = setTimeout(() => this.renderList(), SPEC.rowRefresh);
      this.recount(SPEC.recount);
    }
    recount(delay) {
      clearTimeout(this.countT);
      const go = () => { const n = this.cur; this.count.textContent = n.loading ? '' : Facts.line(Facts.count(n.text)); };
      if (delay) this.countT = setTimeout(go, delay); else go();
    }
    // One history in time order over text and new notes (src History): the last step is undone, in its note, which is
    // opened if it is not the one shown. Text steps are the editor's own undo groups.
    undo() {
      for (;;) {
        const s = this.steps[this.steps.length - 1]; if (!s) return true;
        if (s.kind === 'text') {
          if (!this.lib.notes.includes(s.note)) { this.steps.pop(); continue; }
          if (this.cur !== s.note) this.open(s.note, true);
          if (CM.undoDepth(this.view.state) > 0) { CM.undo(this.view); if (CM.undoDepth(this.view.state) === 0) this.steps.pop(); return true; }
          this.steps.pop(); continue;
        }
        this.steps.pop();
        if (s.kind === 'delete') {
          for (const n of s.notes) if (!this.lib.notes.includes(n)) this.lib.notes.push(n);
          const first = s.notes.find((n) => n === s.open) || s.notes[0];
          this.open(first, false); this.picked = s.notes.map((n) => n.id); this.renderList();
        } else if (s.kind === 'pin') { for (const n of s.notes) n.pinned = !s.on; this.renderList(); }
        else if (s.kind === 'rename') { s.note.title = s.old.title; s.note.renamed = s.old.renamed; if (s.note === this.cur) this.titleEl.textContent = s.note.title; this.renderList(); }
        else if (s.kind === 'new' && this.lib.notes.includes(s.note)) {
          this.lib.remove([s.note]);
          if (this.cur === s.note) { const f = this.lib.list[0]; if (f) { this.cur = f; this.picked = [f.id]; this.showNote(f, false); } else this.empty(); }
          this.renderList(); this.recount(0);
        }
        return true;
      }
    }
    redo() { if (CM.redoDepth(this.view.state) > 0) CM.redo(this.view); return true; }

    // ---------- page-wide
    bindGlobal() {
      // no browser menu over the window: Merum's own right-click menu waits for his recording (NOTES)
      this.win.addEventListener('contextmenu', (e) => e.preventDefault());
      // a press anywhere outside the window is another app taking the keys: the window goes to the background
      document.addEventListener('pointerdown', (e) => {
        if (this.win.contains(e.target) || this.layer.contains(e.target) || this.grips.includes(e.target)) { if (!this.key) this.setKey(true); return; }
        this.setKey(false); this.endRename(false);
      }, true);
      // A press on the toolbar, its buttons or the window's bare parts leaves the keys where they were (AppKit's first
      // responder does not change; buttons do not take focus on a Mac)
      this.win.addEventListener('mousedown', (e) => { if (!e.target.closest('.ml-list,.ml-ed')) e.preventDefault(); });
      for (const t of ['dragover', 'drop']) this.win.addEventListener(t, (e) => { if (!this.edWrap.contains(e.target)) e.preventDefault(); });
      document.addEventListener('keydown', (e) => {
        const a = document.activeElement;
        // WebKit outside Safari still goes back a page on Backspace with nothing focused: never from this page
        if (e.key === 'Backspace' && (!a || a === document.body)) e.preventDefault();
        // ⌘S (src File > Save…) wherever the keys are in the window
        if (this.key && !this.hidden && cmd(e) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's' && (!a || a === document.body || this.win.contains(a) || this.layer.contains(a))) { e.preventDefault(); this.save(); return; }
        if (!this.key || this.hidden || e.defaultPrevented || (a && a !== document.body)) return;
        if (cmd(e) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); }
        else if (e.key === 'Backspace' || e.key === ' ') e.preventDefault();   // keys with nothing to take them do nothing
      });
    }
  }

  const start = () => { window.merumLive = [...document.querySelectorAll('[data-merum-live]')].map((r) => new Block(r)); };
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('13px "Inter Merum"'), document.fonts.load('700 13px "Inter Merum"')]).then(start, start); else start();
})();

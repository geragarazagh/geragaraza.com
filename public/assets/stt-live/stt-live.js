// STT, live: STT's History window at its tile width, the folders beside the list (dev/live-blocks.md, STT). Nothing is
// sent anywhere: Record runs STT's own recording bar on silence, and Stop ends, after STT's own time of making the text,
// in an alert that says the text is made by the app on the visitor's Mac, with Download (the page's own link) and
// Cancel. His word 2026-12-02: the site's servers never transcribe a visitor's voice. Opus 5.5, 2026-12-02.
//
// What is drawn and why (the depth test, skill live-blocks):
//   the record control, the list (select, arrows, ⌫), the open recording (text editable in place, the player), search,
//   the trash button, the folders (All Recordings; Recently Deleted while it holds something; Recover, Recover All,
//   Delete All, Delete Forever with STT's own question). Cut: Share (the system share sheet), the right-click menu,
//   Settings, the sidebar button (his call: the folders always stand beside the list), the window's minimise and zoom
//   buttons (the Dock; full screen and tiling). Only close is drawn, as macOS draws a window that cannot be minimised
//   or zoomed (STT's own Settings window in the same picture): its leaf is a real close.
//
// Every number lives in SPEC once, with its source:
//   pic  = the product picture ~/.local/share/app-pictures/final/STT/scene-dark.png (3456 x 2234, his Mac at 2x; the
//          window at px 224..2526 x 308..1926), crops measured by code (2 px = 1 pt)
//   rig  = STT's own mac/main-window.swift (commit 71223dc) drawn by the window server at 780 x 520 with the folders
//          beside, and at 820 x 520 for the parts that do not depend on the width (tools/rig.swift: the window is put
//          in under the desktop picture, so nothing shows on his screen, and taken with screencapture -l); its frames
//          are inactive (grey traffic lights, title and glass), so colours of those come from pic
//   ak   = AppKit on his Mac in Dark Aqua (tools/ak.swift): NSFont.preferredFont sizes, NSColor values
//   src  = STT's source, ~/.local/share/stt (mac/main-window.swift: line numbers as in 1ba6db7, names as in 71223dc)
//   rec  = his recording of the real window, 2026-12-02 (~/.local/share/live-blocks/stt/rec-2026-12-02/spec.md, its
//          section and pts): every timing, the active window's colours, the sidebar; it wins over the source's defaults
//   unmeasured = nothing better yet (AppKit's value or a choice), waiting for a recording; never an animation: every
//          motion left is measured (rec), anything unmeasured happens in one frame
// The picture is a Display P3 PNG: its colours were read after converting it to sRGB with its own profile (greys are the
// same either way).
(() => {
  'use strict';
  const SPEC = {
    // src MainWindow.tileWidth 780 (71223dc: the three columns' minimums, the folders beside the list); height src l.87 520
    win: { w: 780, h: 520 },
    // Inter's weights standing in for SF's at these sizes: the ink of the same strings summed over the picture's crops and
    // the page's (tools/inkcmp: row 1 line 1, the open text, «0:02», «Whisper», the search prompt, «STT») made equal.
    weight: { body: 550, caption: 600, prompt: 660, title: 700 },
    radius: 16,                        // rec §1: circle fit, residual < 1 px; pic agrees (edge 30-32 px of arc)
    // rig 780 (folders beside): folders x 0..199 with a 0.5 pt line (rgb 63) at 199, the list 199.5..439.5 with a 1 pt
    // line at 439.5, the open recording 440.5..780; rec §1 (Fill, 134.0): the same 199.5 / 1 pt shapes.
    cols: { side: 199, sideLine: 0.5, list: 240 },
    bar: 52,                           // rig: the list's title area ends with a 0.5 pt line at y 52.0 (px 104, value 44)
    colors: {
      bg: 'rgb(28,28,28)',             // pic: list and detail 28 (windowBackgroundColor 30 in ak; the picture wins)
      barList: 'rgb(36,36,36)',        // pic: the list's title area 35-36
      barLine: 'rgba(255,255,255,.035)',   // rig: 44 over 36 at y 52, 0.5 pt
      sepLine: 'rgba(255,255,255,.12)',     // ak separatorColor; pic: 56 over 28 for the row lines, 55 for the column line
      sel: 'rgb(70,70,70)',            // pic: the selected row (list not focused) 69-71; ak unemphasizedSelectedContentBackground 70
      selFocus: 'rgb(0,87,207)',       // rec §1 (13.058, 14.142): the focused list's selection; ak 0,89,209
      capOnBlue: 'rgb(197,217,255)',   // rec §1: time and length on the blue selection
      label: 'rgba(255,255,255,.847)', // ak labelColor; pic 220 over 28, 227 over 70
      secondary: 'rgba(255,255,255,.549)',  // ak secondaryLabelColor; pic 153 over 28
      tertiary: 'rgba(255,255,255,.247)',   // ak tertiaryLabelColor (the ring, the stopped wave)
      title: 'rgb(233,233,233)',       // pic: «STT» in the title area
      red: 'rgb(255,66,70)',           // pic (sRGB): the record disc; rec 254,65,67; ak systemRed 255,66,69
      wave: 'rgb(253,65,79)',          // rec §2 (179.300): the running wave
      waveStopped: 'rgb(85,84,84)',    // rec §2 (179.342): the stopped wave, the ring's grey
      ring: 'rgb(84,84,84)',           // pic: the ring, 3 pt (tertiaryLabelColor over 28)
      ringOff: 'rgb(50,50,50)',        // rig transcribing: the disabled ring
      spoke: 'rgba(255,255,255,.5)',   // rig transcribing: spinner spokes
      track: 'rgb(50,50,50)',          // pic: slider track 50, 4 pt tall
      trackFill: 'rgb(79,79,79)',      // pic: the played part 79 while the window is not key (Settings was, in the picture)
      trackFillKey: 'rgb(11,126,255)', // rec §1: the played part in the key window
      glass: 'rgb(46,46,46)',          // pic: toolbar capsules 44-47 over 28
      glassDown: 'rgb(62,62,62)',      // unmeasured: a pressed toolbar capsule
      placeholder: 'rgb(150,150,150)', // pic: «Search Recordings» 150-161
      side: 'rgb(36,36,36)',           // rec §1 (134.0): sidebar 36; rig overlay 36
      sideSel: 'rgb(70,70,70)',        // unmeasured: the chosen folder while the sidebar is not focused (rec: «grey»); the list's grey
      sideLine: 'rgb(63,63,63)',       // rec §1 / rig: the folders' 0.5 pt line
      sideSelFocus: 'rgb(0,122,255)',  // rec §1 (134.0): the chosen folder, focused: accent, white text
      count: 'rgb(122,122,122)',       // rec §1: the folders' counts
      alertBg: 'rgb(38,38,38)',        // unmeasured: the alert's glass (AppKit draws its views off screen without it)
      accent: 'rgb(0,122,255)',        // ak controlAccentColor: the alert's default button (rig frames are inactive)
    },
    // The close button, pic (px 37..65 square at the window's 37..65): 14 pt, its centre 26 / 26; a lit top and bottom
    // pixel row and a body from 232,112,97 at the top through 227,93,79 to 222,113,103 at the bottom.
    close: { x: 26, y: 26, d: 14 },
    title: { dx: 20.5, capTop: 20.5, size: 15 },   // rig 780: «STT» ink 220..247.5 x 20.5..31.5, 20.5 into the list column
    // rig 780 without Share (Share is cut; STT shows the same toolbar when no single row is open): trash 402.5..439.5,
    // 7 left of the search field; ink 453..469 x 16..34.5 at 820 (the same button)
    trashButton: { right: 7, d: 37, glyph: [8, 8.5, 16, 18.5] },
    search: { right: 8, w: 325.5, h: 37, top: 7.5, glass: [11.5, 19.5, 12.5, 14], textX: 33, size: 13 },  // rig 780: 446.5..772.5; 820: the same width
    rows: {
      top: 62,                         // rig: first row's top (pill of row 2 at 124..186, pitch 62)
      line: 16, size: 13,              // ak body 13; rig: lines 16 apart (cap tops 72, 88)
      capTop: 10,                      // rig: first line's cap top 10 below the row's top
      capSize: 10, capLine: 13,        // ak caption 10
      capCapTop: 44.5,                 // rig: caption digits' top 44.5 below the row's top (2 lines)
      oneLine: 46,                     // a row of one line: 62 - 16 (src l.385 VStack: text, then the caption row)
      x: 16, right: 16,                // rig: text ink from 16.5, the length ends 16 from the column's line
      pill: { x: 10, right: 10, r: 7 },// rig/pic: pill x 10..249 of 259; corner fitted to px rows 248..260
      sepInset: 16,                    // rig: row lines x 16..243
      ls: -0.16,                       // Inter 550 for SF 13 pt: row 1's first line as wide as in pic (242 pt)
    },
    record: { d: 44, bottom: 10, stroke: 3, disc: 34, square: 16, squareR: 4,   // src l.528-536; rig/pic: 107.5..151.5 x 466..510
      // src l.520: .animation(.easeInOut(duration: 0.25), value: shelf.phase): the ring's disc to square, the row of the
      // ✕ and clock and the wave fading in (SwiftUI's default opacity transition) and the list's bottom moving up.
      // rec §2 (160.70, 3 presses): Record turns the disc into the square in ONE frame and the bar grows at once (the
      // source's animation does not show); only the ✕ and the clock (and the wave with them) fade in, 233 ms:
      morphMs: 233, fadeIn: 'linear(0, 0.03 14%, 0.08 21%, 0.23 36%, 0.45 50%, 0.70 64%, 0.85 79%, 0.95 86%, 1)',
      // Stop (179.300): square gone, wave grey, spinner, all in one frame. Spinner: 8 spokes, one turn 0.77 s in 8 steps.
      spinMs: 770,
      // Done (180.975): the red disc fades in, 225 ms; the ✕, clock and wave fade out 250 ms over the list, which has
      // already taken its room back with the new row on top (no animation, rec: «not animated»).
      discIn: 225, discEase: 'linear(0, 0.035 11%, 0.10 22%, 0.17 30%, 0.36 44%, 0.60 59%, 0.78 70%, 0.95 85%, 1)',
      fadeOutMs: 250,
      // rec §2: after a folder switch the first row is selected 0.72 s later (123.025 -> 123.742); taken for a deletion too
      // (the same: STT makes a new list and selects its first row).
      selectAfter: 717,
      // rec §2: the text of the third take was made in 1.65 s (Stop 179.325 -> spinner gone 180.975), the shortest
      // measured; the block waits as long, then shows its alert instead of a row.
      transcribingMs: 1650,
      waveH: 36, pitch: 4, bar: 2, perSecond: 80,   // src l.511, l.560
      rowH: 24, gap: 8, padX: 14,      // rig recording: ✕ ink 15.5..30.5 x 394..412.5, clock 90..169; src l.500 spacing 8, l.518
      clockSize: 20, clockLs: -0.75,   // src l.548: 20 pt light, monospaced digits; rig: «00:04,71» 79 pt wide, cap top 394 + 0.5
    },
    detail: { textX: 19, top: 62, size: 15, line: 20, capTop: 65.5, ls: -0.32,   // rec §1: line pitch 20   // ak title3 15; rig: ink from 279.5 = 260 + 19.5; cap top 65.5; ls: the picture's line 377.5 pt wide at Inter 550
      divider: 83.5,                   // rig: 1 pt line at y 436.5 = H - 83.5
      player: { padX: 18, knobW: 18, knobH: 14, trackH: 4, knobY: 63.5,   // rig: knob 278..296 x 449.5..463.5; pic track 4 pt
        timesCapTop: 48,               // rig: digits 472..480 -> cap top H - 48
        buttonsY: 22, step: 42.5,      // rig: ⟲ 490..505, ▶ 534.5..547, ⟳ 575..590, centres y 498 = H - 22
        back: [15, 16.35], play: [12.5, 14] } },   // ink sizes, rig
    empty: { symbol: 30, gapBelow: 4 + 6, head: 13, callout: 12, calloutLine: 15 },   // src l.590-593; ak headline 13 bold, callout 12
    // rig 780: pill 52..84 x 10..190, labels' cap top 11 below it, waveform ink 21..36 x 60..77, trash 20.5..36 x 91.5..109.5,
    // counts end at 183; rec §1: pitch 32.5, radius ~8
    side: { rowTop: 52, row: 32.5, pillH: 32, pillX: 10, pillR: 8, capTop: 11, countRight: 16, textX: 46, size: 13,
      icons: { 'waveform.side': [21, 8, 15, 17], 'trash.side': [20.5, 7, 15.5, 18] } },
    // tools/alert.swift draws the block's alert with AppKit: 260 x 218, icon 64 at 20 / 20, title (13 bold) cap top 103,
    // the message (13) from 129 in lines 16.5 apart, Cancel and Download side by side 28 tall at 174, x 23..119 and
    // 141..237, Download the default (rightmost). Its corner and glass: unmeasured. Shown in one frame (unmeasured).
    alert: { w: 260, r: 16, icon: [20, 20, 64], titleCap: 103, msgCap: 129, msgLine: 16.5, btnY: 174, btnH: 28, btns: [[23, 96], [141, 96]] },
    // The words (his brief: Apple's alert style, title in Title Case, at most one short sentence; STT's own «Transcription»).
    words: { title: 'STT Works on Your Mac', msg: 'Speech is turned into text on your Mac, never on a server.', ok: 'Download', cancel: 'Cancel' },
    playerTick: 50,                    // src l.454: the player's time every 0.05 s
    webAudioUpTo: 120,                 // s: recordings this short play from memory through Web Audio (see the player)
    start: { row: 1, time: 2.2 },      // pic: the second row open, the player at 2.2 s (app-pictures SOURCES.md step 4)
  };

  // ---------- data
  const BASE = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;   // the block's files beside this script
  const ICON = new URL('a/stt-icon.png', BASE).href;   // ~/.local/share/stt/docs/icon-dark.png
  const MODEL_TITLE = 'Whisper';   // shared/models.swift: the title of whisper-large-v3-turbo, the rows' model
  const DAY = 86400000, TRASH_DAYS = 30;                              // shared/history.swift: trashDays 30
  const fmt = (s) => { s = Math.max(0, s); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };   // src length()
  const locale = navigator.language || 'en-US';
  // src when(): today the time (short), otherwise the medium date, relative («Yesterday») where the language has it.
  const when = (ms) => {
    const d = new Date(ms), now = new Date();
    if (d.toDateString() === now.toDateString()) return new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(d);
    const y = new Date(now); y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) {
      try { const r = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(-1, 'day'); return r.charAt(0).toUpperCase() + r.slice(1); } catch (e) { /* plain date */ }
    }
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(d);
  };
  // src daysLeft(): DateComponentsFormatter, days, full («30 days»).
  const daysLeft = (r) => {
    const n = Math.max(0, Math.ceil((r.removed + TRASH_DAYS * DAY - Date.now()) / DAY));
    try { return new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n); } catch (e) { return n + ' days'; }
  };
  // ---------- small DOM helpers
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); if (text != null) e.textContent = text; return e; };
  const UNITLESS = new Set(['fontWeight', 'opacity', 'zIndex']);
  const px = (e, o) => { for (const k in o) e.style[k] = typeof o[k] === 'number' && !UNITLESS.has(k) ? o[k] + 'px' : o[k]; return e; };
  // Inter's metrics (a/inter-stt.woff2: ascent 1984, descent 494, cap 1490 of 2048): where a line box must start so that
  // the capitals' tops stand at capTop, for the size and line height.
  const lineTop = (capTop, size, lh) => capTop - ((lh - size * 2478 / 2048) / 2 + size * 494 / 2048);
  const text = (parent, cls, s, size, lh, x, capTop, extra) => {
    const t = el('div', 'sl-t ' + (cls || ''), parent, s);
    t.style.setProperty('--fs', size + 'px'); t.style.setProperty('--lh', lh + 'px');
    px(t, { left: x, top: lineTop(capTop, size, lh), ...(extra || {}) });
    return t;
  };
  // A text field drawn at `size` but laid out at 16 px and scaled back by its own transform: Safari on iPhone and iPad
  // zooms the page into a focused field whose font is under 16 px (WebKit: the element's used font size, transforms not
  // counted). Inter's optical size is pinned to the drawn size. Width and height are given by the caller × 16 / size.
  const field16 = (size, lh, ls) => { const z = 16 / size;
    return { fontSize: '16px', lineHeight: lh * z + 'px', letterSpacing: ls * z + 'px', fontVariationSettings: `"opsz" ${size}`, transformOrigin: '0 0', transform: `scale(${1 / z})` }; };
  // An SF Symbol (stt-live-symbols.js) drawn so that its ink fills the box measured in STT's window, keeping its aspect.
  const symbol = (parent, key, box, cls) => {
    const [w, h, tf, d, ink] = window.STT_SYMBOLS[key];
    const k = box[3] / ink[3];
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'sl-sym ' + (cls || '')); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('viewBox', `0 0 ${w * 40} ${h * 40}`);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', tf);
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); g.appendChild(p); s.appendChild(g);
    px(s, { left: box[0] - ink[0] * k + (box[2] - ink[2] * k) / 2, top: box[1] - ink[1] * k, width: w * k, height: h * k });
    parent.appendChild(s); return s;
  };
  const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && !touchOnly;
  // ---------- the block
  class Block {
    constructor(root) {
      this.root = root;
      const o = root.dataset;
      this.W = +o.w || SPEC.win.w; this.H = +o.h || SPEC.win.h;
      // Each recording dated by its real event, the year 2026 (his word 2026-12-02): Houston time (CDT) of Apollo 11,
      // launch 16 July 13:32 UTC, landing 20 July 20:17 UTC, first step 21 July 02:56 UTC, plaque read ~03:30 UTC. Built
      // in the visitor's own zone so the day and month read the same everywhere; the hour only keeps the order.
      const EVENT = { r1: [6, 16, 8, 31], r2: [6, 16, 8, 32], r3: [6, 20, 15, 17], r4: [6, 20, 21, 56], r5: [6, 20, 22, 30] };
      this.items = (window.STT_HISTORY || []).map((r) => ({ ...r, created: EVENT[r.id] ? new Date(2026, ...EVENT[r.id]).getTime() : r.created,
        audio: r.audio ? new URL('a/rec/' + r.audio, BASE).href : null }));
      this.trash = [];
      this.folder = 'all'; this.search = ''; this.sel = null; this.newest = null; this.focus = false;
      this.phase = 'idle'; this.closed = false; this.alert = null;
      this.key = false; this.sideFocus = false;   // the picture's window is main, not key: grey played part until the visitor uses it
      this.audio = new Audio(); this.audio.preload = 'none';
      this.time = 0; this.playing = false;
      if (this.items.length) this.sel = this.items[Math.min(SPEC.start.row, this.items.length - 1)].id;
      const C = SPEC.colors, css = root.style;
      for (const [k, v] of Object.entries({ bg: C.bg, 'sep-line': C.sepLine, sel: C.sel, 'sel-focus': C.selFocus, 'label-c': C.label,
        'label-sel': C.label, secondary: C.secondary, red: C.red, ring: C.ring, 'ring-off': C.ringOff, spoke: C.spoke, track: C.track,
        'track-fill': C.trackFill, 'track-fill-key': C.trackFillKey, 'cap-blue': C.capOnBlue, 'ssel-focus': C.sideSelFocus, count: C.count, glass: C.glass, 'glass-down': C.glassDown, placeholder: C.placeholder, ssel: C.sideSel,
        'pill-r': SPEC.rows.pill.r + 'px', 'spill-r': SPEC.side.pillR + 'px', 'alert-r': SPEC.alert.r + 'px', 'alert-bg': C.alertBg }))
        css.setProperty('--sl-' + k, v);
      if (!onMac && !touchOnly) root.classList.add('sl-foreign');
      this.box = el('div', 'sl-box', root);
      this.win = el('div', 'sl-win', this.box);
      this.win.setAttribute('role', 'application'); this.win.setAttribute('aria-label', 'STT');
      px(this.win, { width: this.W, height: this.H, borderRadius: SPEC.radius, fontWeight: SPEC.weight.body });
      // next frame: fit() changes the block's height, which the observed page would report again in the same frame
      this.fit(); new ResizeObserver(() => { cancelAnimationFrame(this.fitRaf); this.fitRaf = requestAnimationFrame(() => this.fit()); }).observe(document.documentElement);
      // the first press in the window makes it the key window (AppKit: the played part of the slider in the accent)
      this.win.addEventListener('pointerdown', () => { if (!this.key) { this.key = true; this.win.classList.add('sl-key'); } }, true);
      this.bindGlobal();
      this.render();
      if (this.sel && SPEC.start.time) this.time = Math.min(SPEC.start.time, this.cur()?.duration || 0), this.drawPlayer();
    }
    // True size (1 pt = 1 CSS px), centred on the page (his word): the block's own box spans its place in the page's
    // column and the window is moved so that its centre is the page's. A column narrower than the window (a phone): the
    // whole window scaled down as one picture to the column's width, its room on the page with it (departure, his word
    // 2026-12-02: the same block on iPhone and MacBook).
    fit() {
      const col = this.root.clientWidth;
      this.k = col && col < this.W ? col / this.W : 1;
      px(this.box, { height: this.H * this.k });
      if (this.k < 1) { this.win.style.left = '0px'; this.win.style.transform = `scale(${this.k})`; return; }
      this.win.style.transform = '';
      const page = document.documentElement.clientWidth, left = this.root.getBoundingClientRect().left + window.scrollX - document.documentElement.getBoundingClientRect().left;
      this.win.style.left = Math.round((page - this.W) / 2 - left) + 'px';
    }
    shown() {
      const src = this.folder === 'all' ? this.items : this.trash, q = this.search.trim();
      if (!q) return src;
      // localizedStandardContains: case and diacritics ignored
      const n = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(locale);
      const nq = n(q); return src.filter((r) => n(r.text || '').includes(nq));
    }
    cur() { return (this.folder === 'all' ? this.items : this.trash).find((r) => r.id === this.sel) || null; }

    // ---------- drawing (the whole window from the state; instant, as AppKit redraws)
    render() {
      const w = this.win, W = this.W, H = this.H;
      const keepSearchFocus = document.activeElement && document.activeElement === this.searchInput;
      const caret = keepSearchFocus ? [this.searchInput.selectionStart, this.searchInput.selectionEnd] : null;
      const editFocus = document.activeElement && document.activeElement === this.edit ? [this.edit.selectionStart, this.edit.selectionEnd, this.edit.scrollTop] : null;
      w.textContent = '';
      const K = SPEC.cols, sideW = K.side + K.sideLine, LW = K.list + 1;   // LW: the list column with its 1 pt line
      const listX = sideW, detailX = sideW + LW;
      this.g = { sideW, LW, listX, detailX };
      // list column
      const lc = px(el('div', 'sl-col', w), { left: listX, width: LW - 1, background: SPEC.colors.bg });
      px(el('div', 'sl-bar', lc), { height: SPEC.bar, background: SPEC.colors.barList });
      px(el('div', 'sl-line', lc), { left: 0, right: 0, top: SPEC.bar, height: 0.5, background: SPEC.colors.barLine });
      px(el('div', 'sl-line', w), { left: detailX - 1, width: 1, top: 0, bottom: 0 });
      const sc = px(el('div', 'sl-col sl-side', w), { left: 0, width: K.side, background: SPEC.colors.side });
      px(el('div', 'sl-line', w), { left: K.side, width: K.sideLine, top: 0, bottom: 0, background: SPEC.colors.sideLine });
      this.drawFolders(sc);
      this.drawList(lc);
      // detail column
      const dc = px(el('div', 'sl-col', w), { left: detailX, right: 0, background: SPEC.colors.bg });
      this.drawDetail(dc);
      // toolbar
      this.drawToolbar(w);
      if (this.alert) this.drawAlert(w);
      el('div', 'sl-rim', w);
      if (keepSearchFocus) { this.searchInput.focus(); this.searchInput.setSelectionRange(...caret); }
      if (editFocus && this.edit) { this.edit.focus(); this.edit.setSelectionRange(editFocus[0], editFocus[1]); this.edit.scrollTop = editFocus[2]; }
    }

    drawToolbar(w) {
      const C = SPEC.colors, W = this.W, g = this.g;
      // close: the only window button drawn (see the head)
      const c = SPEC.close, cb = px(el('button', 'sl-close', w), { left: c.x - c.d / 2, top: c.y - c.d / 2, width: c.d, height: c.d, borderRadius: '50%',
        // pic (sRGB), a column through its middle: 254,196,185 at the top edge, 250,103,90 / 245,81,71 / 242,94,84 /
        // 238,105,97 down the body, 255,152,144 at the bottom edge
        background: 'linear-gradient(rgb(250,103,90) 0, rgb(247,93,82) 21%, rgb(245,81,71) 32%, rgb(243,85,72) 43%, rgb(242,94,84) 54%, rgb(240,101,95) 64%, rgb(238,105,97) 75%, rgb(238,104,97) 100%)',
        boxShadow: 'inset 0 .5px rgb(254,196,185), inset 0 -.5px rgb(255,152,144)' });
      cb.type = 'button'; cb.setAttribute('aria-label', 'Close');
      this.press(cb, () => { this.stopAll(); this.closed = true; this.root.classList.add('sl-closed'); });
      // no sidebar button (his call: the folders always stand beside the list)
      const tx = g.listX + SPEC.title.dx;
      const t = text(w, '', 'STT', SPEC.title.size, 18, tx, SPEC.title.capTop, { fontWeight: SPEC.weight.title, color: C.title, letterSpacing: '-0.3px' });
      t.setAttribute('aria-hidden', 'true');
      // search field, then the trash button 7 pt left of it
      const s = SPEC.search, sx = W - s.right - s.w;
      const sf = px(el('div', 'sl-glass sl-search sl-ibeam', w), { left: sx, top: s.top, width: s.w, height: s.h, color: C.placeholder });
      symbol(sf, 'magnifyingglass', [s.glass[0], s.glass[1] - s.top, s.glass[2], s.glass[3]]).style.color = 'rgb(161,161,161)';   // pic: 160-161
      const inp = this.searchInput = el('input', 'sl-ibeam', sf);
      inp.type = 'text'; inp.placeholder = 'Search Recordings'; inp.value = this.search; inp.setAttribute('aria-label', 'Search Recordings');
      inp.autocomplete = 'off'; inp.spellcheck = false;
      const iz = 16 / s.size, f16 = field16(s.size, 16, -0.18);   // laid out at 16 px, drawn at s.size (field16)
      inp.style.setProperty('--fs', f16.fontSize); inp.style.setProperty('--lh', f16.lineHeight);
      px(inp, { left: s.textX, top: (s.h - 16) / 2, width: (s.w - s.textX - (this.search ? 30 : 12)) * iz, height: 16 * iz, fontWeight: this.search ? SPEC.weight.body : SPEC.weight.prompt,
        letterSpacing: f16.letterSpacing, transformOrigin: f16.transformOrigin, transform: f16.transform, fontVariationSettings: f16.fontVariationSettings });
      inp.addEventListener('input', () => { this.search = inp.value; this.render(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Escape' && inp.value) { e.preventDefault(); this.search = ''; this.render(); } e.stopPropagation(); });
      sf.addEventListener('pointerdown', (e) => { if (e.target !== inp) { e.preventDefault(); inp.focus(); } });
      if (this.search) {   // the field's clear button (NSSearchField: xmark.circle.fill) while it holds text
        const x = px(el('button', '', sf), { right: 9, top: (s.h - 14) / 2, width: 14, height: 14, color: C.placeholder });
        x.type = 'button'; x.setAttribute('aria-label', 'Clear');
        symbol(x, 'xmark.circle.fill', [0, 0, 14, 14]);
        this.press(x, () => { this.search = ''; this.render(); this.searchInput.focus(); });
      }
      const tb = SPEC.trashButton, trx = sx - tb.right - tb.d;
      const trash = px(el('button', 'sl-glass', w), { left: trx, top: s.top, width: tb.d, height: tb.d, color: 'rgb(223,223,223)' });   // pic: glyph 223
      trash.type = 'button'; trash.setAttribute('aria-label', this.folder === 'deleted' ? 'Delete Forever…' : 'Delete');
      symbol(trash, 'trash', tb.glyph);
      if (!this.sel) { trash.disabled = true; trash.style.color = 'rgba(255,255,255,.25)'; }
      this.press(trash, () => this.remove());
    }

    drawList(lc) {
      const C = SPEC.colors, R = SPEC.rows, LW = this.g.LW, H = this.H;
      const rec = this.folder === 'all' ? this.recordBarHeight() : 0;
      const bottom = this.folder === 'all' ? rec : 52;   // Recover All / Delete All row: 12 + 28 + 12 (src l.258), rig: buttons 480..508
      const list = this.listEl = px(el('div', 'sl-list' + (this.focus ? ' sl-focus' : ''), lc), { top: SPEC.bar + 0.5, bottom });
      list.tabIndex = 0; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', this.folder === 'all' ? 'All Recordings' : 'Recently Deleted');
      const rows = this.shown();
      if (!(this.folder === 'all' ? this.items : this.trash).length) {
        this.drawEmpty(list, this.folder === 'all' ? 'waveform' : 'trash.30', 'No Recordings',
          this.folder === 'all' ? 'Recording: ⌥⌘Space or the record button. Every recording lands here as text.' : '', LW - 1, H - SPEC.bar - bottom);
      } else {
        let y = R.top - SPEC.bar - 0.5;
        const measure = this.measurer || (this.measurer = (() => { const m = el('div', 'sl-t', document.body); px(m, { position: 'absolute', visibility: 'hidden', left: '-9999px', top: 0, whiteSpace: 'normal', fontFamily: '"Inter STT",sans-serif', fontWeight: SPEC.weight.body, fontSize: R.size + 'px', lineHeight: R.line + 'px', letterSpacing: R.ls + 'px' }); return m; })());
        const tw = LW - 1 - R.x - R.right;
        measure.style.width = tw + 'px';
        rows.forEach((r, i) => {
          measure.textContent = r.text || ' ';
          const lines = Math.min(2, Math.max(1, Math.round(measure.offsetHeight / R.line)));
          const h = lines === 2 ? 62 : R.oneLine;
          const row = px(el('div', 'sl-row' + (r.id === this.sel ? ' sl-sel' : ''), list), { top: y, height: h });
          row.setAttribute('role', 'option'); row.setAttribute('aria-selected', r.id === this.sel ? 'true' : 'false'); row.dataset.id = r.id;
          px(el('div', 'sl-pill', row), { left: R.pill.x, right: R.pill.right, top: 0, bottom: 0 });
          const t = text(row, 'sl-text', this.clamp(measure, r.text || '', R.line * 2), R.size, R.line, R.x, R.capTop, { width: tw, letterSpacing: R.ls + 'px' });
          t.style.maxHeight = R.line * 2 + 'px';
          const cy = R.capCapTop - (2 - lines) * R.line;
          text(row, 'sl-cap', this.folder === 'all' ? when(r.created) : daysLeft(r), R.capSize, R.capLine, R.x, cy, { fontWeight: SPEC.weight.caption });
          const len = text(row, 'sl-cap sl-num', fmt(r.duration), R.capSize, R.capLine, 0, cy, { fontWeight: SPEC.weight.caption });
          px(len, { left: 'auto', right: R.right - 1 + 0.5 });
          // a line under the row, unless it or the next is selected, or it is the last
          const next = rows[i + 1];
          if (next && r.id !== this.sel && next.id !== this.sel) px(el('div', 'sl-sep', row), { left: R.sepInset, right: R.right, bottom: 0.5 });
          row.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); this.focus = true; if (this.sideFocus) { this.sideFocus = false; if (this.sel === r.id) this.render(); } this.select(r.id); this.listEl.focus({ preventScroll: true }); });
          y += h;
        });
      }
      list.addEventListener('keydown', (e) => this.listKey(e));
      list.addEventListener('focus', () => { if (!this.focus) { this.focus = true; list.classList.add('sl-focus'); } });
      list.addEventListener('blur', () => { setTimeout(() => { if (document.activeElement !== this.listEl) { this.focus = false; this.listEl?.classList.remove('sl-focus'); } }, 0); });
      if (this.folder === 'all') this.drawRecordBar(lc);
      else this.drawTrashButtons(lc);
    }

    // lineLimit(2): AppKit ends the second line with «…» after the last character that fits (mid-word), not a word.
    clamp(m, s, maxH) {
      m.textContent = s; if (m.offsetHeight <= maxH + 1) return s;
      let lo = 0, hi = s.length;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; m.textContent = s.slice(0, mid).replace(/\s+$/, '') + '…'; if (m.offsetHeight <= maxH + 1) lo = mid; else hi = mid - 1; }
      // a break that falls after a space would wrap the «…» to a third line in AppKit too: it keeps the word part on line 2
      return s.slice(0, lo).replace(/\s+$/, '') + '…';
    }
    drawEmpty(parent, sym, head, msg, w, h) {
      // src Empty(): VStack(spacing 6) of the 30 pt symbol (tertiary, 4 below), the headline, the callout; centred, padding 24.
      // Positions from the rig (empty list: symbol 200.5..231, head cap 246..259 -> «No Recordings», callout from 268).
      const box = el('div', 'sl-empty', parent);
      px(box, { left: 0, top: 0, width: w, height: h });
      const cx = w / 2, lines = msg ? this.wrap(msg, SPEC.empty.callout, w - 55).length : 0;   // rig: the hint's three lines fit in 197..208 pt of Inter
      const blockH = 30.5 + 15 + 13 + (msg ? 6 + lines * SPEC.empty.calloutLine : 0);
      // the headline's cap top: rig, empty list 246 (with the hint), empty detail 301 (without); the symbol's ink above it
      // by its own measure (waveform 45.5 over 30.5 pt of ink; text.alignleft 40.5 over 25.5; trash taken as waveform)
      const headTop = (h - blockH) / 2 + 1 + 45.5 - (msg ? 0 : 1.5);
      const ink = { 'text.alignleft': [29.5, 25.5, 40.5], waveform: [27, 30.5, 45.5], 'trash.30': [28.4, 32.6, 47.5] }[sym];
      const s = symbol(box, sym, [cx - ink[0] / 2, headTop - ink[2], ink[0], ink[1]]);
      s.style.color = SPEC.colors.tertiary;
      const top = headTop - 45.5;
      const ht = text(box, 'sl-head', head, SPEC.empty.head, 16, 0, headTop, { width: w, textAlign: 'center' });
      ht.style.left = '0';
      if (msg) {
        const m = text(box, '', msg, SPEC.empty.callout, SPEC.empty.calloutLine, 27.5, top + 67.5, { width: w - 55, whiteSpace: 'normal', textAlign: 'center', letterSpacing: '-0.15px' });
        m.style.color = SPEC.colors.secondary;
      }
    }
    wrap(s, size, width, weight) {
      const c = this.ctx2 || (this.ctx2 = document.createElement('canvas').getContext('2d'));
      c.font = `${weight || SPEC.weight.body} ${size}px "Inter STT", sans-serif`;
      const out = []; let line = '';
      for (const word of s.split(' ')) { const t = line ? line + ' ' + word : word; if (c.measureText(t).width > width && line) { out.push(line); line = word; } else line = t; }
      if (line) out.push(line); return out;
    }

    recordBarHeight() {
      // src l.500-518: padding 10, the ring 44; while recording the ✕-clock row and the wave above it, 8 apart.
      const R = SPEC.record;
      return this.phase === 'idle' ? R.d + 2 * R.bottom : R.d + 2 * R.bottom + R.rowH + R.gap + R.waveH + R.gap;
    }

    drawRecordBar(lc) {
      const R = SPEC.record, LW = this.g.LW, H = this.H, cx = (LW - 1) / 2;
      const ring = this.ring = px(el('button', 'sl-ring', lc), { left: cx - R.d / 2, top: H - R.bottom - R.d, width: R.d, height: R.d });
      ring.type = 'button';
      ring.setAttribute('aria-label', this.phase === 'recording' ? 'Stop Recording' : 'Record');
      if (this.phase === 'transcribing') {
        ring.disabled = true;
        const sp = el('div', 'sl-spin', ring);
        for (let i = 0; i < 8; i++) { const s = el('i', '', sp); s.style.transform = `rotate(${i * 45}deg)`; s.style.opacity = String(0.25 + 0.75 * ((8 - i) % 8) / 8); }
        sp.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: R.spinMs, iterations: Infinity, easing: 'steps(8, end)' });
      } else {
        const red = this.red = el('div', 'sl-red', ring), on = this.phase === 'recording';
        const s = on ? R.square : R.disc, r = on ? R.squareR : R.disc / 2;
        px(red, { width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2, borderRadius: r });
      }
      this.press(ring, () => this.recordPressed());
      if (this.phase !== 'idle') {
        const top = H - R.bottom - R.d - R.gap - R.waveH - R.gap - R.rowH;
        const x = px(el('button', 'sl-x', lc), { left: R.padX + 1.5 - 1.5, top: top + (R.rowH - 18) / 2 - 1, width: 18, height: 18 });
        x.type = 'button'; x.setAttribute('aria-label', 'Cancel Recording');
        symbol(x, 'xmark.circle.fill', [1.5, 1.25, 15, 15]);
        if (this.phase !== 'recording') x.disabled = true;
        this.press(x, () => this.cancel());
        const clock = this.clockEl = text(lc, 'sl-clock', this.clockText(), R.clockSize, R.rowH, 0, top + 4.5, { width: LW - 1, textAlign: 'center', letterSpacing: R.clockLs + 'px' });
        clock.style.left = '0'; clock.style.pointerEvents = 'none';
        const cv = this.waveCanvas = px(el('canvas', 'sl-wave', lc), { left: R.padX, top: top + R.rowH + R.gap, width: LW - 1 - 2 * R.padX, height: R.waveH });
        cv.setAttribute('aria-hidden', 'true');
        this.drawWave();
        if (this.justStarted) {   // src l.520: the new parts come in with the phase's animation (opacity, 0.25 s easeInOut)
          for (const e of [x, clock, cv]) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: R.morphMs, easing: R.fadeIn });
          this.justStarted = false;
        }
      }
    }

    drawTrashButtons(lc) {
      // src l.251-258: HStack { Recover All, Spacer, Delete All } padding 12, disabled while Recently Deleted is empty.
      const LW = this.g.LW, H = this.H, dis = !this.trash.length;
      const a = this.pushButton(lc, 'Recover All', 12, H - 12 - 28, dis, () => { this.items = [...this.items, ...this.trash.map((r) => ({ ...r, removed: null }))].sort((p, q) => q.created - p.created); this.trash = []; this.sel = null; if (!this.trashEmptied()) this.render(); });
      const b = this.pushButton(lc, 'Delete All', 0, H - 12 - 28, dis, () => this.ask(this.trash.map((r) => r.id)));
      b.style.left = 'auto'; b.style.right = '12px';
      return [a, b];
    }
    pushButton(parent, label, x, y, disabled, fn) {
      const b = px(el('button', 'sl-push', parent, null), { left: x, top: y, height: 28, padding: '0 12px', fontSize: '13px', lineHeight: '28px' });
      b.type = 'button'; b.textContent = label; if (disabled) b.disabled = true;
      this.press(b, fn); return b;
    }

    drawDetail(dc) {
      const D = SPEC.detail, H = this.H, r = this.cur(), trashMode = this.folder === 'deleted';
      const w = this.W - this.g.detailX;
      this.edit = null;
      if (!r) {
        this.drawEmpty(px(el('div', '', dc), { position: 'absolute', left: 0, top: SPEC.bar, right: 0, bottom: 0 }), 'text.alignleft', 'No Recording Selected', '', w, H - SPEC.bar);
        return;
      }
      let top = 0;
      if (trashMode) {   // src l.408-415: «30 days» and Recover above the text, padding 18 / 12
        const d = text(dc, '', daysLeft(r), 12, 15, 18, SPEC.bar + 12 + 6);
        d.style.color = SPEC.colors.secondary;
        const b = this.pushButton(dc, 'Recover', 0, SPEC.bar + 12, false, () => this.recover([r.id]));
        b.style.left = 'auto'; b.style.right = '18px';
        top = 12 + 28;
      }
      // the text, in place (TextEditor, title3)
      const ed = this.edit = el('textarea', 'sl-edit sl-ibeam', dc);
      ed.value = r.text || ''; ed.spellcheck = false; ed.setAttribute('aria-label', 'Text');
      if (trashMode) ed.readOnly = true;
      const lt = lineTop(D.capTop, D.size, D.line) + top;
      const ez = 16 / D.size;   // laid out at 16 px, drawn at D.size (field16)
      px(ed, { left: D.textX, top: lt, width: (w - D.textX - 14 - 5) * ez, height: (H - D.divider - lt - 8) * ez, ...field16(D.size, D.line, D.ls) });
      ed.addEventListener('input', () => { r.text = ed.value; r.edited = Date.now(); this.refreshRowText(r); });
      // ⌫ in the read-only text of Recently Deleted does nothing (as in STT), never the browser's Back
      ed.addEventListener('keydown', (e) => { e.stopPropagation(); if (ed.readOnly && e.key === 'Backspace') e.preventDefault(); });
      ed.addEventListener('pointerdown', () => { this.focus = false; this.listEl?.classList.remove('sl-focus'); });
      px(el('div', 'sl-line', dc), { left: 0, right: 0, top: H - D.divider, height: 1 });
      this.drawPlayerBar(dc, r, w);
    }
    refreshRowText(r) {
      const row = this.listEl && this.listEl.querySelector(`[data-id="${r.id}"] .sl-text`);
      if (row) row.textContent = r.text;
    }

    drawPlayerBar(dc, r, w) {
      const P = SPEC.detail.player, H = this.H, C = SPEC.colors;
      const tx = P.padX, tw = w - 2 * P.padX, ky = H - P.knobY;
      const track = this.track = px(el('div', 'sl-track', dc), { left: tx, top: ky - P.trackH / 2, width: tw, height: P.trackH });
      this.fill = el('div', 'sl-fill', track);
      const knob = this.knob = px(el('div', 'sl-knob', dc), { top: ky - P.knobH / 2, width: P.knobW, height: P.knobH });
      // the slider takes a press anywhere on its height (its knob's), drags, and seeks where it is let go
      const hit = px(el('div', '', dc), { position: 'absolute', left: tx - 4, width: tw + 8, top: ky - 10, height: 20, touchAction: 'none' });
      const seekAt = (e) => { const b = track.getBoundingClientRect(), f = (e.clientX - b.left - P.knobW / 2 * this.k) / (b.width - P.knobW * this.k); this.seek(Math.max(0, Math.min(1, f)) * this.dur(r)); };
      hit.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); hit.setPointerCapture(e.pointerId); seekAt(e); hit.onpointermove = seekAt; });
      hit.addEventListener('pointerup', () => { hit.onpointermove = null; });
      hit.addEventListener('pointercancel', () => { hit.onpointermove = null; });
      const cw = SPEC.weight.caption;
      this.tNow = text(dc, 'sl-num', '', 10, 13, tx, H - P.timesCapTop, { color: C.secondary, fontWeight: cw });
      this.tLeft = text(dc, '', '', 10, 13, 0, H - P.timesCapTop, { color: C.secondary, fontWeight: cw });
      this.tLeft.style.left = 'auto'; this.tLeft.style.right = (P.padX + 1) + 'px';
      text(dc, '', MODEL_TITLE, 10, 13, tx, H - P.buttonsY - 3.75, { color: C.secondary, fontWeight: cw });   // src l.488, caption
      const cx = w / 2, by = H - P.buttonsY;
      const mk = (key, label, x, ink, fn) => {
        const b = px(el('button', '', dc), { left: x - 15, top: by - 15, width: 30, height: 30, color: C.secondary });   // pic: 153, secondary
        b.type = 'button'; b.setAttribute('aria-label', label);
        symbol(b, key, [15 - ink[0] / 2, 15 - ink[1] / 2, ink[0], ink[1]]);
        this.press(b, fn); return b;
      };
      mk('gobackward.15', 'Back 15 Seconds', cx - P.step, P.back, () => this.seek(this.time - 15));
      this.playBtn = mk(this.playing && this.playingId === r.id ? 'pause.fill' : 'play.fill', this.playing ? 'Pause' : 'Play', cx + 0.75, P.play, () => this.toggle());
      mk('goforward.15', 'Forward 15 Seconds', cx + P.step, P.back, () => this.seek(this.time + 15));
      this.drawPlayer();
    }
    dur(r) { return r && (r.buf ? r.buf.duration : this.audio.src && this.playingId === r.id && isFinite(this.audio.duration) ? this.audio.duration : r.duration) || 0.01; }
    drawPlayer() {
      const r = this.cur(); if (!r || !this.track) return;
      const P = SPEC.detail.player, d = this.dur(r), f = Math.max(0, Math.min(1, this.time / d));
      const tw = parseFloat(this.track.style.width), x = P.padX + f * (tw - P.knobW);
      this.knob.style.left = x + 'px';
      this.fill.style.width = (x - P.padX + P.knobW / 2) + 'px';
      this.tNow.textContent = fmt(this.time);
      this.tLeft.innerHTML = '-<span class="sl-num">' + fmt(Math.max(0, d - this.time)) + '</span>';   // the minus outside the tabular digits, as SwiftUI's monospacedDigit
    }

    // ---------- the folders
    drawFolders(parent) {
      // All Recordings always; Recently Deleted only while it holds something (his call, a departure: STT lists it always)
      const S = SPEC.side, C = SPEC.colors;
      const rows = [['all', 'waveform.side', 'All Recordings', this.items.length]];
      if (this.trash.length) rows.push(['deleted', 'trash.side', 'Recently Deleted', this.trash.length]);
      rows.forEach(([f, sym, label, n], i) => {
        const y = S.rowTop + i * S.row, on = this.folder === f;
        const row = px(el('div', 'sl-srow' + (on ? ' sl-sel' + (this.sideFocus ? ' sl-sfocus' : '') : ''), parent), { left: 0, right: 0, top: y, height: S.pillH });
        row.setAttribute('role', 'option'); row.setAttribute('aria-selected', on ? 'true' : 'false'); row.dataset.folder = f;
        px(el('div', 'sl-pill', row), { left: S.pillX, right: S.pillX, top: 0, bottom: 0 });
        const ic = symbol(row, sym, S.icons[sym]);
        ic.style.color = on && this.sideFocus ? '#fff' : C.accent;   // rec §1: icons in the accent
        text(row, '', label, S.size, 16, S.textX, S.capTop, { color: '#fff' });   // rec §1: white, chosen or not
        const c = text(row, 'sl-num', String(n), S.size, 16, 0, S.capTop, { color: on && this.sideFocus ? '#fff' : C.count });
        c.style.left = 'auto'; c.style.right = S.countRight + 'px';
        row.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); this.sideFocus = true; this.focus = false; this.chooseFolder(f); });
      });
    }
    chooseFolder(f) {
      // src: choosing a folder empties the selection and the search; rec §2: the list swaps in one frame, its first row
      // is selected 0.72 s later (All Recordings, src l.317-320)
      if (f === this.folder) { this.render(); return; }
      this.stopAll();
      this.folder = f; this.sel = null; this.search = '';
      this.render();
      if (f === 'all') this.autoSelect();
    }
    // Recently Deleted emptied (Recover, Recover All, Delete Forever, Delete All): its row goes, All Recordings is chosen.
    trashEmptied() {
      if (this.trash.length || this.folder !== 'deleted') return false;
      this.folder = 'all'; this.sel = null; this.sideFocus = false; this.render(); this.autoSelect(); return true;
    }

    // ---------- actions
    press(btn, fn, onDown) {
      // A button acts on release inside it (AppKit), its pressed look while held; a finger the same.
      btn.addEventListener('pointerdown', (e) => {
        if (e.button || btn.disabled) return; e.preventDefault(); e.stopPropagation();
        btn.classList.add('sl-down'); btn.setPointerCapture(e.pointerId);
        const up = (u) => {
          btn.removeEventListener('pointerup', up); btn.removeEventListener('pointercancel', up); btn.classList.remove('sl-down');
          const b = btn.getBoundingClientRect();
          if (u.type === 'pointerup' && u.clientX >= b.left && u.clientX <= b.right && u.clientY >= b.top && u.clientY <= b.bottom) fn();
        };
        btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
      });
      btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn(); } });
      btn.addEventListener('click', (e) => e.preventDefault());
    }
    select(id) {
      if (this.sel === id) { this.listEl?.classList.add('sl-focus'); return; }
      this.stopAll(); this.sel = id; this.time = 0; this.render();
    }
    autoSelect() {   // src l.317-320: with nothing selected and no new recording, the first row is selected, rec §2: 0.72 s later
      clearTimeout(this.selT);
      this.selT = setTimeout(() => {
        if (this.folder === 'all' && !this.sel && this.items.length && this.newest == null) { this.sel = this.items[0].id; this.time = 0; this.render(); }
      }, SPEC.record.selectAfter);
    }
    listKey(e) {
      const rows = this.shown(), i = rows.findIndex((r) => r.id === this.sel);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const j = i < 0 ? (e.key === 'ArrowDown' ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
        if (rows[j]) { this.select(rows[j].id); this.listEl.focus({ preventScroll: true }); }
      } else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); this.remove(); this.listEl?.focus({ preventScroll: true }); }
      else if (e.key === ' ') { e.preventDefault(); this.toggle(); }
    }
    remove() {
      if (!this.sel) return;
      if (this.folder === 'deleted') { this.ask([this.sel]); return; }
      this.stopAll();
      const r = this.items.find((x) => x.id === this.sel); if (!r) return;
      this.items = this.items.filter((x) => x !== r); r.removed = Date.now(); this.trash = [r, ...this.trash].sort((p, q) => q.removed - p.removed || q.created - p.created);
      this.sel = null; this.render(); this.autoSelect();
    }
    recover(ids) {
      this.stopAll();
      const back = this.trash.filter((r) => ids.includes(r.id));
      this.trash = this.trash.filter((r) => !ids.includes(r.id));
      this.items = [...this.items, ...back.map((r) => ({ ...r, removed: null }))].sort((p, q) => q.created - p.created);
      this.sel = null; if (!this.trashEmptied()) this.render();
    }
    ask(ids) {
      if (!ids.length) return;
      // src l.297-305: the question before Delete Forever
      const all = ids.length === this.trash.length && ids.length > 1;
      this.alert = { title: all ? 'Are you sure you want to permanently delete all recordings?' : 'Delete Forever',
        msg: ids.length === 1 ? 'This recording will be deleted. This action cannot be undone.' : 'These recordings will be deleted. This action cannot be undone.',
        buttons: [['Delete Forever', () => { this.trash = this.trash.filter((r) => !ids.includes(r.id)); if (ids.includes(this.sel)) this.sel = null; this.trashEmptied(); }, 'destructive'], ['Cancel', () => {}, 'cancel']] };
      this.render();
    }

    // ---------- the player
    // The site's files answer a Range request with the whole file (200, measured 2026-12-02 on geragaraza.com/assets/ and
    // under wrangler dev), and an <audio> fed so cannot seek in Chromium (measured: it plays on from the start). So the
    // short recordings (all but the hour reel) are fetched and decoded with Web Audio and played from memory, exact to the
    // sample; the hour reel (7.5 MB) is fetched whole into a blob: and played by an <audio> (playElement).
    toggle() {
      const r = this.cur(); if (!r || !r.audio) return;
      if (this.playing) { this.pausePlay(); this.render(); return; }
      this.playing = true; this.render();
      clearInterval(this.tick);
      this.tick = setInterval(() => { const t = this.now(); if (t != null) { this.time = t; this.drawPlayer(); } }, SPEC.playerTick);   // src l.454
      if (r.duration <= SPEC.webAudioUpTo) this.playBuffer(r, this.time); else this.playElement(r, this.time);
    }
    now() {   // where the playing recording is, or null while a seek waits
      if (!this.playing) return null;
      if (this.node) return Math.min(this.node.buffer.duration, this.ac.currentTime - this.node.t0);
      return this.want == null ? this.audio.currentTime : null;
    }
    async playBuffer(r, from) {
      const ac = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)());
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      this.playingId = r.id;
      try { if (!r.buf) r.buf = await ac.decodeAudioData(await (await fetch(r.audio)).arrayBuffer()); }
      catch (e) { if (this.playingId === r.id) { this.playing = false; clearInterval(this.tick); this.render(); } return; }
      if (!this.playing || this.playingId !== r.id) return;
      this.stopNode();
      const n = ac.createBufferSource(); n.buffer = r.buf; n.connect(ac.destination);
      n.t0 = ac.currentTime - from; n.start(0, Math.min(from, r.buf.duration));
      n.onended = () => { if (this.node === n) { this.node = null; this.playing = false; clearInterval(this.tick); this.time = 0; this.render(); } };   // src l.460
      this.node = n;
    }
    stopNode() { if (this.node) { const n = this.node; this.node = null; n.onended = null; try { n.stop(); } catch (e) { /* not started */ } } }
    // The hour reel is fetched whole into a blob: URL (the CSP's media-src 'self' blob:, his word 2026-12-02), since a
    // blob seeks anywhere in every engine while the site's files ignore Range.
    async playElement(r, from) {
      const a = this.audio;
      this.want = from;
      if (this.playingId !== r.id || !a.src) {
        this.playingId = r.id;
        try { if (!r.blob) r.blob = URL.createObjectURL(await (await fetch(r.audio)).blob()); }
        catch (e) { if (this.playingId === r.id) { this.playing = false; this.want = null; clearInterval(this.tick); this.render(); } return; }
        if (!this.playing || this.playingId !== r.id) return;
        a.src = r.blob; a.preload = 'auto';
        a.onloadedmetadata = a.onprogress = a.oncanplay = () => this.applySeek();
        a.onended = () => { this.playing = false; clearInterval(this.tick); this.time = 0; this.want = null; this.render(); };   // src l.460
      }
      this.applySeek();
    }
    applySeek() {
      const a = this.audio; if (this.want == null || !this.playing || this.node) return;
      const t = this.want;
      let ok = Math.abs(a.currentTime - t) < 0.05;
      for (const rs of [a.seekable, a.buffered]) for (let i = 0; !ok && i < rs.length; i++) if (t >= rs.start(i) && t <= rs.end(i)) ok = true;
      if (!ok) return;   // not loaded that far yet: the next progress event tries again
      if (Math.abs(a.currentTime - t) >= 0.05) a.currentTime = t;
      this.want = null;
      const p = a.play();
      if (p && p.catch) p.catch(() => { this.playing = false; clearInterval(this.tick); this.render(); });
    }
    pausePlay() {
      const t = this.now(); if (t != null) this.time = t;
      this.stopNode(); this.audio.pause(); this.want = null; this.playing = false; clearInterval(this.tick);
    }
    seek(t) {
      const r = this.cur(); if (!r) return;
      this.time = Math.max(0, Math.min(this.dur(r), t));
      if (this.playingId === r.id && this.playing) {
        if (this.node) this.playBuffer(r, this.time); else { this.audio.pause(); this.want = this.time; this.applySeek(); }
      }
      this.drawPlayer();
    }
    stopAll() { if (this.playing) this.pausePlay(); this.stopNode(); clearInterval(this.tick); this.playingId = null; this.want = null; this.audio.removeAttribute('src'); this.time = 0; }

    // ---------- recording, on silence (STT: app-menu.swift showRecording, entry.swift finish / cancel; nothing is sent)
    recordPressed() {
      if (this.phase === 'recording') { this.finish(); return; }
      if (this.phase !== 'idle') return;
      this.stopAll();
      // No microphone is asked for: STT's wave fed zero input. entry.swift level() over silence: mean square 0 ->
      // max(…, 1e-10) -> -100 dB -> below -55 -> 0, appended 20 times a second (app-menu.swift), drawn as 2 pt dots.
      this.wave = []; this.started = performance.now(); this.stopped = null; this.phase = 'recording';
      this.levelT = setInterval(() => this.wave.push(this.level(0)), 50);
      this.justStarted = true;
      this.render();   // rec §2: the square and the grown bar in one frame
      this.loop();
    }
    level(meanSquare) { const db = 10 * Math.log10(Math.max(meanSquare, 1e-10)); return Math.max(0, Math.min(1, (db + 55) / 50)); }   // entry.swift level()
    // The ✕, the clock and the wave leaving (rec §2, 181.000): drawn copies over the list fade out while the list has
    // already taken the room back; the red disc fades in when the text was being made.
    leave(discIn) {
      const R = SPEC.record, parts = [this.win.querySelector('.sl-x'), this.clockEl, this.waveCanvas].filter(Boolean);
      const ghosts = parts.map((e) => { const g = e.cloneNode(true); if (e.tagName === 'CANVAS' && e.width && e.height) { g.width = e.width; g.height = e.height; g.getContext('2d').drawImage(e, 0, 0); } return g; });
      const listX = this.g.listX;
      return () => {
        const layer = px(el('div', '', this.win), { position: 'absolute', left: listX, top: 0, width: this.g.LW - 1, height: this.H, pointerEvents: 'none', zIndex: 4 });
        ghosts.forEach((g) => layer.appendChild(g));
        layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: R.fadeOutMs, easing: R.fadeIn, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
        if (discIn && this.red) this.red.animate([{ opacity: 0 }, { opacity: 1 }], { duration: R.discIn, easing: R.discEase });
      };
    }
    loop() {
      cancelAnimationFrame(this.raf);
      const step = () => {
        if (this.phase !== 'recording') return;
        if (this.clockEl) this.clockEl.textContent = this.clockText();
        this.drawWave();
        this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
    clockText() {   // src Clock: mm:ss<decimal separator>hh in hundredths
      const end = this.stopped ?? performance.now(), cs = Math.floor(Math.max(0, (end - (this.started || end)) / 10));
      const sep = (1.5).toLocaleString(locale).charAt(1) || '.';
      return `${String(Math.floor(cs / 6000)).padStart(2, '0')}:${String(Math.floor(cs / 100) % 60).padStart(2, '0')}${sep}${String(cs % 100).padStart(2, '0')}`;
    }
    drawWave() {   // src Wave: newest at the right edge, 50 ms a bar, 4 pt pitch, 2 pt bars, red while recording, grey after
      const cv = this.waveCanvas; if (!cv) return;
      const R = SPEC.record, wpt = parseFloat(cv.style.width), dpr = window.devicePixelRatio || 1;
      const W = Math.round(wpt * dpr), H = Math.round(R.waveH * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, wpt, R.waveH);
      const elapsed = ((this.stopped ?? performance.now()) - this.started) / 1000;
      c.fillStyle = this.stopped == null ? SPEC.colors.wave : SPEC.colors.waveStopped;
      const lv = this.wave || [], first = Math.max(0, lv.length - Math.floor(wpt / R.pitch) - 2);
      for (let i = first; i < lv.length; i++) {
        const x = wpt - (elapsed - i * 0.05) * R.perSecond; if (x <= -R.bar) continue;
        const h = Math.max(R.bar, lv[i] * R.waveH);
        c.beginPath(); c.roundRect ? c.roundRect(x, (R.waveH - h) / 2, R.bar, h, 1) : c.rect(x, (R.waveH - h) / 2, R.bar, h); c.fill();
      }
    }
    cancel() {   // src cancel(): nothing kept
      if (this.phase !== 'recording') return;
      const after = this.leave(false);
      clearInterval(this.levelT); cancelAnimationFrame(this.raf);
      this.phase = 'idle'; this.render(); after();
    }
    finish() {
      // rec §2 (179.300): the square goes, the wave greys, the spinner turns, in one frame; STT's time of making the text,
      // then (instead of a row) the alert. Nothing was recorded and nothing is kept.
      if (this.phase !== 'recording') return;
      this.stopped = performance.now(); this.phase = 'transcribing'; clearInterval(this.levelT); cancelAnimationFrame(this.raf);
      this.render(); this.drawWave();
      clearTimeout(this.doneT);
      this.doneT = setTimeout(() => {
        if (this.phase !== 'transcribing') return;
        const after = this.leave(true);
        this.phase = 'idle'; this.stopped = null;
        const W = SPEC.words;
        this.alert = { title: W.title, msg: W.msg, buttons: [[W.ok, () => this.download(), 'default'], [W.cancel, () => {}, 'cancel']] };
        this.render(); after();
      }, SPEC.record.transcribingMs);
    }
    // Download: exactly what the page's own «Download for Mac» link does (its href, the browser's own download).
    download() {
      const a = [...document.querySelectorAll('a[href]')].find((x) => x.textContent.trim() === 'Download for Mac');
      if (a) a.click();
    }

    // ---------- the alert (NSAlert as tools/alert.swift draws it: 260 pt, the app's icon, bold title, the message, two
    // buttons side by side, the first given the rightmost and the default). Return is the default, Esc the cancel.
    drawAlert(w) {
      const A = this.alert, S = SPEC.alert, aw = S.w;
      const box = px(el('div', 'sl-alert', w), { width: aw, left: (this.W - aw) / 2 });
      box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-label', A.title);
      const icon = px(el('div', '', box), { position: 'absolute', left: S.icon[0], top: S.icon[1], width: S.icon[2], height: S.icon[2] });
      icon.setAttribute('aria-hidden', 'true');
      const img = el('img', '', icon); img.src = ICON; img.alt = ''; px(img, { width: S.icon[2], height: S.icon[2], display: 'block' });   // the app's icon (Dark), as NSAlert shows it
      const tl = this.wrap(A.title, 13, aw - 44, 700).length;
      text(box, 'sl-head', A.title, 13, 17, 22, S.titleCap, { width: aw - 44, whiteSpace: 'normal' });
      const shift = (tl - 1) * 17;
      const ml = A.msg ? this.wrap(A.msg, 13, aw - 44).length : 0;
      if (A.msg) text(box, '', A.msg, 13, S.msgLine, 22, S.msgCap + shift, { width: aw - 44, whiteSpace: 'normal', color: 'rgba(255,255,255,.847)' });
      const y = S.btnY + shift + (ml - 2) * S.msgLine;
      const order = [...A.buttons].reverse();   // the first button stands at the right
      order.forEach(([label, fn, kind], i) => {
        const [x, bw] = S.btns[i];
        const b = this.pushButton(box, label, x, y, false, () => { this.alert = null; this.render(); fn(); });
        px(b, { width: bw, height: S.btnH, borderRadius: S.btnH / 2 + 'px', lineHeight: S.btnH + 'px', padding: 0 });
        if (kind === 'default') b.classList.add('sl-default');
        if (kind === 'destructive') b.style.color = 'rgb(255,69,58)';   // ak systemRed (destructive role). unmeasured
      });
      const h = y + S.btnH + 16;
      px(box, { height: h, top: Math.round((this.H - h) / 3) });   // unmeasured: where it stands (NSAlert: above the middle)
      // the keys go to the alert (Return, Esc) without a focus ring on a button: AppKit marks the default by its colour
      box.tabIndex = -1; setTimeout(() => box.focus({ preventScroll: true }), 0);
      box.addEventListener('keydown', (e) => {
        e.stopPropagation();
        const pick = e.key === 'Escape' ? A.buttons.find((b) => b[2] === 'cancel') : e.key === 'Enter' ? A.buttons.find((b) => b[2] === 'default') || A.buttons[0] : null;
        if (pick) { e.preventDefault(); this.alert = null; this.render(); pick[1](); }
      });
    }

    // ---------- page-wide keys while the window is in use; the browser's own menu never opens over it
    bindGlobal() {
      this.root.addEventListener('contextmenu', (e) => e.preventDefault());
      // Something dropped on the window stays in it: the browser never opens a dropped text or file in place of the page
      // (STT transcribes dropped audio files, a chain the block does not draw; text dragged inside the editor still moves).
      for (const t of ['dragover', 'drop']) this.root.addEventListener(t, (e) => { if (!(e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement)) e.preventDefault(); });
      document.addEventListener('keydown', (e) => {
        if (this.closed || e.defaultPrevented) return;
        const a = document.activeElement;
        // the alert is modal: Return and Esc are its own wherever the focus is in the window or on the bare page
        if (this.alert && (e.key === 'Escape' || e.key === 'Enter') && (!a || a === document.body || this.win.contains(a))) {
          const A = this.alert, pick = e.key === 'Escape' ? A.buttons.find((b) => b[2] === 'cancel') : A.buttons.find((b) => b[2] === 'default') || A.buttons[0];
          if (pick) { e.preventDefault(); this.alert = null; this.render(); pick[1](); }
          return;
        }
        if (!a || !this.win.contains(a) || a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') return;
        if (e.key === ' ' && a !== this.listEl && !(a.tagName === 'BUTTON')) { e.preventDefault(); this.toggle(); }   // src l.482
      });
    }
  }

  const start = () => {
    window.sttLive = [...document.querySelectorAll('[data-stt-live]')].map((r) => new Block(r));
  };
  if (document.fonts && document.fonts.load) document.fonts.load('13px "Inter STT"').then(start, start); else start();
})();

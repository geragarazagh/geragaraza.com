// TTS live block, round 2 (Gemini, 2026-12-05; round 1 Opus 5.5, 2026-12-04). One engine, three variants by data-tts-live="1|2|3".
// Sources: spec = ../../rec-2026-12-04/spec.json, review = ../../review-2026-12-05/analysis.md, w = window.swift,
// v = voices.swift, s = speech.swift, p = player.swift in ~/.local/share/tts-app. Audio: a/au/*.m4a spoken on his Mac by
// TTS's own `tts` at 1.0 (tools/render.py); speed is the browser's pitch-kept playbackRate (NOTES.md, departures).
(() => {
  'use strict';
  const SP = { min: 0.6, max: 3.5, step: 0.1, def: 1.0, rest: 350,              // s:45, w:709-710 (0.35 s rest, 0 on release)
    popOpen: 365, popClose: 165, back: 1750,                                      // review: open ~365 ms (peak 1.027x @ 208 ms), close ~165 ms; return 1.5-2 s
    gapSent: 0.25, gapPar: 0.6,                                                   // s:60 «~0.6 s at every paragraph join»; sentence gap unmeasured
    blink: { hold: 650, period: 1000, out: 133, off: 233, in: 133 } };            // the caret: retyper/rec-2026-12-03/spec.md §5
  // The speed knob as AppKit draws it (review 2026-12-05b): TTS 0.8's own NSSlider filmed in the clean macOS 27 test machine over a
  // black wallpaper (his), pressed and released on the knob at 0.6, 2.0 and 3.5; a/knob-{min,mid,max}.png hold every real 60 Hz
  // frame, 36 x 34 pt around the knob, the plain slider keyed out (tts/review-2026-12-05b/knob/: NOTES.md, sprite.py, knob.json).
  const KNOB = {   // knob.json: frames per strip, [first, last] press and release frames, the knob's whiteness per frame
    min: { frames: 20, press: [1, 10], release: [11, 19], white: [255.0, 255.0, 240.4, 204.6, 164.7, 129.3, 102.6, 83.7, 70.7, 62.6, 58.3, 67.6, 92.9, 126.3, 161.4, 192.6, 217.1, 235.8, 247.9, 255.0] },
    mid: { frames: 22, press: [1, 10], release: [11, 21], white: [255.0, 255.0, 242.7, 212.3, 178.6, 148.8, 126.5, 111.0, 100.2, 93.7, 90.2, 89.8, 88.8, 96.0, 117.1, 145.4, 175.3, 201.9, 222.8, 238.7, 249.0, 255.0] },
    max: { frames: 22, press: [1, 10], release: [11, 21], white: [255.0, 255.0, 245.3, 220.9, 194.4, 171.2, 154.1, 142.4, 134.3, 129.4, 126.9, 126.0, 124.0, 128.7, 145.0, 167.3, 191.2, 212.5, 229.2, 242.0, 250.4, 255.0] },
  };
  const CLIPS = window.TTS_CLIPS || {};
  const LANG = { en: 'English', ru: 'Russian', uk: 'Ukrainian' };
  const G = ['Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.',
    'Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure.',
    'We are met on a great battle-field of that war.',
    'We have come to dedicate a portion of that field, as a final resting place for those who here gave their lives that that nation might live.',
    'It is altogether fitting and proper that we should do this.',
    'But, in a larger sense, we can not dedicate—we can not consecrate—we can not hallow—this ground.',
    'The brave men, living and dead, who struggled here, have consecrated it, far above our poor power to add or detract.',
    'The world will little note, nor long remember what we say here, but it can never forget what they did here.',
    'It is for us the living, rather, to be dedicated here to the unfinished work which they who fought here have thus far so nobly advanced.',
    'It is rather for us to be here dedicated to the great task remaining before us—that from these honored dead we take increased devotion to that cause for which they gave the last full measure of devotion—that we here highly resolve that these dead shall not have died in vain—that this nation, under God, shall have a new birth of freedom—and that government of the people, by the people, for the people, shall not perish from the earth.'];
  const SAMP = { en: ['All the world’s a stage,\nAnd all the men and women merely players:\nThey have their exits and their entrances;\nAnd one man in his time plays many parts,\nHis acts being seven ages.'],
    ru: ['Никогда и ничего не просите!', 'Никогда и ничего, и в особенности у тех, кто сильнее вас.', 'Сами предложат и сами всё дадут!'],
    uk: ['Еней був парубок моторний\nІ хлопець хоть куди козак,\nУдавсь на всеє зле проворний,\nЗавзятіший од всіх бурлак.'] };
  // voices: titles as TTS lists them on this Mac (tts -L): en-US Siri by Apple's number; ru Siri; uk Lesya (no Siri, v.swift)
  const VO = { en: ['Voice 1', 'Voice 2', 'Voice 4'], ru: ['Voice 1', 'Voice 2'], uk: ['Lesya'] };
  const BASE = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  const asset = (p) => new URL(p, BASE).href;
  const BL = {}; const blob = (name) => (BL[name] ||= fetch(asset('a/au/' + name + '.m4a')).then((r) => r.blob()).then((b) => URL.createObjectURL(b)));
  const el = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; if (p) p.appendChild(e); return e; };
  const fmt = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  let popSeq = 0;
  // unified popover outline (body + top arrow as one continuous closed path, no seam across arrow base)
  const popPath = (W, H, AH, R, ax, i = 0) => {
    const y0 = AH + i, r = R - i;
    return `M ${R} ${y0} L ${ax - 11} ${y0} C ${ax - 6} ${y0} ${ax - 3.5} ${i} ${ax} ${i} C ${ax + 3.5} ${i} ${ax + 6} ${y0} ${ax + 11} ${y0} L ${W - R} ${y0} A ${r} ${r} 0 0 1 ${W - i} ${AH + R} L ${W - i} ${H - R} A ${r} ${r} 0 0 1 ${W - R} ${H - i} L ${R} ${H - i} A ${r} ${r} 0 0 1 ${i} ${H - R} L ${i} ${AH + R} A ${r} ${r} 0 0 1 ${R} ${y0} Z`;
  };
  const SVG = {  // SF Symbols drawn as paths at their measured ink boxes (spec: play 16 x 18, ±15 17 x 18.5)
    play: '<svg width="16" height="18" viewBox="0 0 16 18"><path d="M1 1.6C1 .5 2.1-.1 3 .5l12 7.3c.9.6.9 1.8 0 2.4L3 17.5c-.9.6-2-.1-2-1.1z"/></svg>',
    pause: '<svg width="14" height="18" viewBox="0 0 14 18"><rect x="0" y="0" width="4.6" height="18" rx="1.4"/><rect x="9.4" y="0" width="4.6" height="18" rx="1.4"/></svg>',
    back: '<svg width="17" height="18.5" viewBox="0 0 17 18.5"><path d="M8.5 2.3V0L4.6 3l3.9 3V3.8a6.9 6.9 0 1 1-6.9 6.9H0a8.5 8.5 0 1 0 8.5-8.4z"/><text x="8.5" y="13.4" font-size="6.4" font-weight="700" text-anchor="middle" font-family="Inter,system-ui">15</text></svg>',
    fwd: '<svg width="17" height="18.5" viewBox="0 0 17 18.5"><path d="M8.5 2.3V0L12.4 3 8.5 6V3.8a6.9 6.9 0 1 0 6.9 6.9H17a8.5 8.5 0 1 1-8.5-8.4z"/><text x="8.5" y="13.4" font-size="6.4" font-weight="700" text-anchor="middle" font-family="Inter,system-ui">15</text></svg>',
    wave: '<svg width="13" height="12" viewBox="0 0 13 12"><rect x="0" y="4" width="1.8" height="4" rx=".9"/><rect x="2.8" y="1.5" width="1.8" height="9" rx=".9"/><rect x="5.6" y="0" width="1.8" height="12" rx=".9"/><rect x="8.4" y="2.5" width="1.8" height="7" rx=".9"/><rect x="11.2" y="4.5" width="1.8" height="3" rx=".9"/></svg>',
    chev: '<svg class="vbc" width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="rgba(255,255,255,.78)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 4.2 4 1.7l2.5 2.5M1.5 7.8 4 10.3l2.5-2.5"/></svg>',
  };

  class Block {
    constructor(host, n) {
      this.host = host; this.n = n; this.k = 1; this.speed = SP.def; this.playing = false; this.hidden = false; this.edited = false;
      this.voice = { en: 0, ru: 0, uk: 0 };
      // the document: sentences [{t, lang, par}]
      if (n === 3) this.doc = [...SAMP.en.map((t) => ({ t, lang: 'en' })), ...SAMP.ru.map((t) => ({ t, lang: 'ru' })), ...SAMP.uk.map((t) => ({ t, lang: 'uk' }))]
        .map((s, i, a) => ({ ...s, par: i === a.length - 1 || a[i + 1].lang !== s.lang, ci: s.lang === 'en' ? i : s.lang === 'ru' ? i - 1 : 0, kind: 's' }));
      else this.doc = G.map((t, i) => ({ t, lang: 'en', par: i === 1 || i === 5 || i === 9, ci: i, kind: 'g' }));
      this.listLang = 'en'; this.cur = 0; this.off = 0;   // place: sentence + seconds into its clip (p: place = sentence + frame)
      this.W = n === 2 ? 481 : 552; this.H = n === 2 ? 260 : 420;                         // spec minimum 481 x 260; v1/v3 552 wide (spec initial) x 420
      this.build(); this.layout(); this.render();
      addEventListener('resize', () => this.layout()); if (window.ResizeObserver) new ResizeObserver(() => this.layout()).observe(host);   // the column settles after fonts and the scrollbar
    }
    clip(i, v) { const s = this.doc[i]; return `${s.lang}${v ?? this.voice[s.lang]}-${s.kind}${s.ci}`; }
    dur(i) { return (CLIPS[this.clip(i)] || 3) / this.speed; }
    gap(i) { return i >= this.doc.length - 1 ? 0 : (this.doc[i].par ? SP.gapPar : SP.gapSent) / this.speed; }
    total() { let t = 0; for (let i = 0; i < this.doc.length; i++) t += this.dur(i) + this.gap(i); return t; }
    now() { let t = 0; for (let i = 0; i < this.cur; i++) t += this.dur(i) + this.gap(i); return t + this.off / this.speed; }
    clearSel() { const sel = window.getSelection && window.getSelection(); if (sel && !sel.isCollapsed) sel.removeAllRanges(); }

    build() {
      const room = this.room = el('div', 'tl-room v' + this.n, this.host);
      const w = this.win = el('div', 'tw', room);
      const tb = this.tb = el('div', 'tb', w); el('div', 'tt', tb, 'TTS');
      this.lights = window.MacTrafficLights.create(tb, { close: () => this.close(), minimize: false, zoom: false, active: true });
      const top = this.top = el('div', 'top', w); el('div', 'sep', w).style.top = '83.5px';
      this.vb = el('div', 'vb', top); this.vb.setAttribute('role', 'button');
      this.vbl = el('span', 'vbl', this.vb); this.vb.insertAdjacentHTML('beforeend', SVG.chev);
      this.spl = el('div', 'spl', top, 'Speed'); this.sl = el('div', 'sl', top); el('div', 'tr', this.sl); this.fi = el('div', 'fi', this.sl); this.kn = el('div', 'kn', this.sl); this.kl = el('div', 'kl', this.sl);
      this.spv = el('div', 'spv', top);
      this.tx = el('div', 'tx', w); const col = this.col = el('div', 'col', this.tx);
      this.spans = []; let p = el('p', '', col);
      this.doc.forEach((s, i) => { const sp = el('s', '', p); sp.textContent = s.t; sp.dataset.i = i; this.spans.push(sp); p.appendChild(document.createTextNode(' ')); if (s.par && i < this.doc.length - 1) p = el('p', '', col); });
      if (this.n === 3) this.spans.forEach((sp) => { sp.style.whiteSpace = 'pre-line'; });
      if (this.n === 1) {
        col.contentEditable = 'true'; col.spellcheck = false;
        this.initialText = col.textContent.replace(/\s+/g, ' ').trim();
        col.addEventListener('input', () => {
          this.edited = col.textContent.replace(/\s+/g, ' ').trim() !== this.initialText;
          if (this.edited && this.playing) this.stopPlayback();
          else this.render();
        });
        // The caret (review 2026-12-05b: the browser's own caret blinked white). NSTextView's insertion point drawn by the page,
        // as Retyper draws TextEdit's: 2 pt wide, the 16 pt line tall, centred on the insertion point, textInsertionPointColor
        // = the accent rgb(0,122,255) (test machine, shared/alert/tools: tp's dump_base.txt; its film 2.0 x 16.0 pt,
        // rgb(0,121.5,254) over 29). Hidden while text is selected, while the field is not focused and while a sheet is up
        // (the test machine's log: the insertion indicator hidden for the whole sheet).
        this.caret = el('i', 'tc', this.tx);
        const place = () => this.placeCaret();
        document.addEventListener('selectionchange', place);
        ['focus', 'blur', 'input', 'keyup', 'pointerup'].forEach((t) => col.addEventListener(t, place));
      }
      this.sepB = el('div', 'sep', w);
      const bot = this.bot = el('div', 'bot', w);
      this.tm = el('div', 'tm', bot);
      this.bk = el('div', 'bt bk', bot, SVG.back); this.pl = el('div', 'bt pl', bot, SVG.play); this.fw = el('div', 'bt fw', bot, SVG.fwd);
      if (this.n === 1 || this.n === 3) {
        this.sv = el('div', 'sv', bot, 'Save MP3…');
        this.sv.addEventListener('click', () => (this.n === 1 && this.edited ? this.showDownloadAlert() : this.save()));
      }
      this.audio = new Audio(); this.audio.preload = 'auto'; this.audio.preservesPitch = true; this.audio.webkitPreservesPitch = true;
      this.audio.addEventListener('ended', () => this.clipEnded());
      this.pl.addEventListener('click', () => this.toggle());
      this.bk.addEventListener('click', () => this.jump(-15)); this.fw.addEventListener('click', () => this.jump(15));
      this.vb.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.pop ? this.closePop() : this.openPop(); });
      this.sl.addEventListener('pointerdown', (e) => this.slide(e));
      this.tx.addEventListener('pointerdown', (e) => { const sp = e.target.closest('s'); if (sp && this.n === 3) this.setListLang(this.doc[+sp.dataset.i].lang); });
      this.tx.addEventListener('mousedown', (e) => { if (e.detail >= 2 && !this.edited) { e.preventDefault(); this.clearSel(); } });
      this.tx.addEventListener('dblclick', (e) => {
        if (this.edited) return;
        this.clearSel();
        const sp = e.target.closest('s');
        if (sp) this.seekTo(+sp.dataset.i, 0, true);
      });
      document.addEventListener('pointerdown', (e) => { if (this.pop && !this.pop.contains(e.target)) this.closePop(); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.pop) { this.closePop(); return; }
        if (this.hidden || !this.inView()) return;
        const ae = document.activeElement;
        if (ae && (/INPUT|TEXTAREA/.test(ae.tagName) || ae.isContentEditable)) return;
        if (e.key === ' ') { e.preventDefault(); this.toggle(); }   // w:14-21 Space
        else if (e.key === 'ArrowLeft' && this.started && !this.edited) { e.preventDefault(); this.jump(-15); }
        else if (e.key === 'ArrowRight' && this.started && !this.edited) { e.preventDefault(); this.jump(15); }
      });
      if (window.MacAlert && window.MacAlert.preload) window.MacAlert.preload(asset('a/tts-icon.png'));   // decoded before the first alert (review 2026-12-05b, 0:48)
      Promise.all(['min', 'mid', 'max'].map((k) => { const im = new Image(); im.src = asset('a/knob-' + k + '.png'); return im.decode ? im.decode() : Promise.resolve(); }))
        .then(() => this.sl.classList.add('kready'), () => {});
      if (this.n === 2) this.mover();
      this.tick = this.tick.bind(this); requestAnimationFrame(this.tick);
    }
    // Where the insertion point stands, in the text area's own pt (it scrolls with the text): a collapsed range's rect, or
    // for a place that has none (an empty line) the neighbouring character's edge or the line's element.
    placeCaret() {
      const c = this.caret; if (!c) return;
      const sel = window.getSelection(), k = this.k || 1;
      const on = !this.hidden && document.activeElement === this.col && sel && sel.rangeCount && sel.isCollapsed &&
        this.col.contains(sel.anchorNode) && !(window.MacAlert && window.MacAlert.isOpen());
      if (!on) { c.style.visibility = 'hidden'; if (this.blinkA) { this.blinkA.cancel(); this.blinkA = null; } this.caretAt = ''; return; }
      const r = sel.getRangeAt(0); let b = null; const rs = r.getClientRects();
      if (rs.length) { const q = rs[0]; b = { x: q.left, y: q.top, h: q.height }; }
      else {
        const n = r.startContainer, o = r.startOffset, q = document.createRange();
        if (n.nodeType === 3 && o > 0) { q.setStart(n, o - 1); q.setEnd(n, o); const t = q.getBoundingClientRect(); b = { x: t.right, y: t.top, h: t.height }; }
        else if (n.nodeType === 3 && o < n.length) { q.setStart(n, o); q.setEnd(n, o + 1); const t = q.getBoundingClientRect(); b = { x: t.left, y: t.top, h: t.height }; }
        else { const e = n.nodeType === 1 ? (n.childNodes[o] && n.childNodes[o].nodeType === 1 ? n.childNodes[o] : n) : n.parentElement; const t = e.getBoundingClientRect();
          b = { x: t.left + parseFloat(getComputedStyle(e).paddingLeft || 0) * k, y: t.top, h: 16 * k }; }
      }
      const tr = this.tx.getBoundingClientRect();
      const x = (b.x - tr.left) / k + this.tx.scrollLeft, y = (b.y + b.h / 2 - tr.top) / k + this.tx.scrollTop - 8;   // the 16 pt line around the glyphs' box
      c.style.left = (x - 1).toFixed(2) + 'px'; c.style.top = y.toFixed(2) + 'px'; c.style.visibility = 'visible';
      const at = c.style.left + c.style.top + this.col.textContent.length;
      if (at !== this.caretAt || !this.blinkA) { this.caretAt = at; this.blink(); }
    }
    // The blink (Retyper's rec-2026-12-03 §5, his Mac's TextEdit; the same 1.000 s period in the test machine's NSTextView):
    // solid 0.65 s after any key or move, then every 1.000 s a linear fade out 0.133 s, off 0.233 s, fade in 0.133 s.
    // One WAAPI animation, restarted by every move, so it can be seeked frame by frame (reference.md §3.1).
    blink() {
      if (this.blinkA) this.blinkA.cancel();
      const B = SP.blink, P = B.period;
      this.blinkA = this.caret.animate([{ opacity: 1, offset: 0 }, { opacity: 0, offset: B.out / P }, { opacity: 0, offset: (B.out + B.off) / P },
        { opacity: 1, offset: (B.out + B.off + B.in) / P }, { opacity: 1, offset: 1 }], { duration: P, delay: B.hold, iterations: Infinity, easing: 'linear' });
    }
    inView() { const r = this.win.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
    layout() {
      const vw = document.documentElement.clientWidth, w = this.win, col = this.host.getBoundingClientRect().width || vw - 32;
      if (this.n === 2) {
        if (vw < 900) { this.room.style.position = 'relative'; this.room.style.height = ''; this.k = Math.min(1, (col) / this.W); this.room.style.height = this.H * this.k + 'px'; if (!this.moved) this.pos = { x: 0, y: 0 }; w.style.position = 'absolute'; }
        else { this.k = 1; this.room.style.height = '0px'; if (!this.moved) { const hr = this.host.getBoundingClientRect(); this.pos = { x: vw - 48 - this.W - hr.left, y: 8 }; } }   // at the right over the page (Merum's place)
        w.style.left = this.pos.x + 'px'; w.style.top = this.pos.y + 'px';
      } else {
        this.k = Math.min(1, col / this.W); this.room.style.height = this.H * this.k + 'px';
        w.style.left = Math.max(0, (col - this.W * this.k) / 2) + 'px';
      }
      w.style.width = this.W + 'px'; w.style.height = this.H + 'px'; w.style.transform = `scale(${this.k})`;
      this.tx.style.height = this.H - 84.5 - 53.5 + 'px'; this.sepB.style.top = this.H - 53.5 + 'px';
      // top bar: Voice button left 20; value right 20 (30 wide), 8 gap, slider 140, 8 gap, «Speed» (w:323-343)
      this.sl.style.left = this.W - 20 - 30 - 8 - 140 + 'px'; this.spl.style.left = this.W - 20 - 30 - 8 - 140 - 8 - 40 + 'px';
      const cx = this.W / 2; this.pl.style.left = cx - 18 + 'px'; this.bk.style.left = cx - 18 - 14 - 30 + 'px'; this.fw.style.left = cx + 18 + 14 + 'px';
      if (this.pop) this.placePop();
    }
    render() {
      const vbText = VO[this.listLang][this.voice[this.listLang]];
      if (this._vbText !== vbText) { this.vbl.textContent = vbText; this._vbText = vbText; }
      const f = (this.speed - SP.min) / (SP.max - SP.min);
      this.fi.style.width = f * 140 + 'px'; this.kn.style.left = 10 + f * 120 + 'px'; this.kl.style.left = 10 + f * 120 - 18 + 'px';
      this.knobSetFor(f);
      const spvText = this.speed.toFixed(1) + '×';
      if (this._spvText !== spvText) { this.spv.textContent = spvText; this._spvText = spvText; }
      // Only update Play/Pause SVG when state changes — rebuilding innerHTML in rAF tick() detaches click targets in Safari!
      if (this._plPlaying !== this.playing) { this.pl.innerHTML = this.playing ? SVG.pause : SVG.play; this._plPlaying = this.playing; }
      const navOff = !this.started || this.edited;
      this.bk.classList.toggle('off', navOff); this.fw.classList.toggle('off', navOff);   // w:859-860 disabled until speech
      const tmText = (this.started && !this.edited) ? fmt(this.now()) + ' / ' + fmt(this.total()) : '0:00 / 0:00';  // spec «0:00 / 0:00» idle
      if (this._tmText !== tmText) { this.tm.textContent = tmText; this._tmText = tmText; }
      const hlIdx = (this.started && !this.edited) ? this.cur : -1;
      if (this._hlIdx !== hlIdx) {
        this.spans.forEach((s, i) => s.classList.toggle('hl', i === hlIdx));
        this._hlIdx = hlIdx;
      }
    }
    tick() { if (this.playing && !this.inGap && !this.loading && !this.audio.paused) { this.off = this.audio.currentTime; this.render(); } requestAnimationFrame(this.tick); }

    // ── playback (p: place = sentence + offset; ±15 s; highlight follows) ──
    startClip() {
      // clips come as blobs: the site's Worker answers no Range requests, and a browser seeks only in what it can range
      // (or in a blob), so ±15 s and the restart at a new speed need the whole clip in hand (CSP media-src blob:)
      clearTimeout(this.gapT); this.inGap = false; this.loading = true;
      const a = this.audio, name = this.clip(this.cur), tok = this.tok = (this.tok || 0) + 1;
      blob(name).then((u) => {
        if (this.tok !== tok) return;
        const go = () => { if (this.tok !== tok) return; try { a.currentTime = this.off; } catch (e) { } this.loading = false; a.playbackRate = this.speed;
          if (this.playing) { const pr = a.play(); if (pr) pr.catch(() => { }); } };
        if (a.src !== u) { a.src = u; a.defaultPlaybackRate = this.speed; a.addEventListener('loadedmetadata', go, { once: true }); } else go();
        this.audio.dataset.clip = name;
      });
      if (this.cur + 1 < this.doc.length) blob(this.clip(this.cur + 1));
      this.follow();
    }
    clipEnded() {
      if (!this.playing) return;
      if (this.cur >= this.doc.length - 1) { this.playing = false; this.cur = 0; this.off = 0; this.started = false; this.render(); return; }
      this.inGap = true; this.off = CLIPS[this.clip(this.cur)] || 0; this.render();
      this.gapT = setTimeout(() => { if (!this.playing) return; this.cur++; this.off = 0; this.render(); this.startClip(); }, this.gap(this.cur) * 1000);
    }
    stopPlayback() {
      this.playing = false; this.tok = (this.tok || 0) + 1; this.loading = false;
      this.audio.pause(); clearTimeout(this.gapT);
      if (this.inGap) { this.inGap = false; this.cur = Math.min(this.cur + 1, this.doc.length - 1); this.off = 0; }
      this.render();
    }
    toggle() {
      if (this.hidden) return; this.stopSample();
      if (this.edited) { this.showDownloadAlert(); return; }
      this.clearSel();
      if (this.playing) this.stopPlayback();
      else { this.playing = true; this.started = true; this.startClip(); this.render(); }
    }
    seekTo(i, off, play) {
      if (this.edited) return;
      this.clearSel();
      this.cur = i; this.off = off; this.started = true;
      if (play) this.playing = true;
      if (this.playing) this.startClip();
      else { this.tok = (this.tok || 0) + 1; this.loading = false; clearTimeout(this.gapT); this.inGap = false; this.audio.pause(); }
      this.follow(); this.render();
    }
    jump(d) {
      if (!this.started || this.edited) return;
      let t = Math.max(0, Math.min(this.total() - 0.05, this.now() + d)), i = 0;
      while (i < this.doc.length - 1 && t >= this.dur(i) + this.gap(i)) { t -= this.dur(i) + this.gap(i); i++; }
      this.seekTo(i, Math.min(t, this.dur(i)) * this.speed);
    }
    follow() {
      const sp = this.spans[this.cur], tx = this.tx; if (!sp || this.edited) return;
      const tr = tx.getBoundingClientRect(), sr = sp.getBoundingClientRect(), k = this.k || 1;
      const a = tx.scrollTop + (sr.top - tr.top) / k, b = a + sr.height / k;
      if (a < tx.scrollTop) tx.scrollTo({ top: Math.max(0, a - 12), behavior: 'smooth' });
      else if (b > tx.scrollTop + tx.clientHeight && a > tx.scrollTop + 16) tx.scrollTo({ top: Math.max(0, a - 12), behavior: 'smooth' });
    }
    restartSentence() { if (this.started && !this.edited) { this.off = 0; if (this.playing) this.startClip(); this.render(); } }   // w:515-531 the sentence starts again

    // ── speed slider (w:339, 709-710; spec glass knob) ──
    slide(e) {
      e.preventDefault(); e.stopPropagation(); this.stopSample();
      const r = this.sl.getBoundingClientRect(), id = e.pointerId; this.sl.classList.add('press'); this.sliding = true; this.knobPress(true);
      const set = (x) => { const f = Math.max(0, Math.min(1, (x - r.left - 10 * this.k) / (120 * this.k))); const v = Math.round((SP.min + f * (SP.max - SP.min)) / SP.step) * SP.step;
        const nv = Math.round(v * 10) / 10; if (nv !== this.speed) { this.speed = nv; clearTimeout(this.restT); this.restT = setTimeout(() => this.applySpeed(), SP.rest); this.render(); } };
      if (!e.target.classList.contains('kn')) set(e.clientX);
      const mv = (ev) => { if (ev.pointerId === id) set(ev.clientX); };
      const up = (ev) => { if (ev.pointerId !== id) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        this.sl.classList.remove('press'); this.sliding = false; this.knobPress(false); clearTimeout(this.restT); this.applySpeed(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    }
    // ── the knob: AppKit's own frames (KNOB, review 2026-12-05b) played at their 60 Hz; a press plays the white pill into the
    //    lens, a release the lens back; a reversal mid-way starts from the frame of the same whiteness on the other side ──
    knobSetFor(f) {
      const set = f <= 0 ? 'min' : f >= 1 ? 'max' : 'mid';
      if (set === this.kset) return;
      const old = this.kset ? KNOB[this.kset].white[this.knobFrame()] : null; this.kset = set;
      if (old == null) { this.knobRun(0, 0); return; }
      const m = KNOB[set], r = this.sliding ? m.press : m.release, i = this.knobNear(r, old);
      this.knobRun(i, this.sliding ? m.press[1] : (i === 0 ? 0 : m.release[1]));
    }
    knobNear(range, w) {   // the frame in range [a, b] whose whiteness is nearest w (0 when the idle frame is nearer)
      const m = KNOB[this.kset]; let best = range[0];
      for (let i = range[0]; i <= range[1]; i++) if (Math.abs(m.white[i] - w) < Math.abs(m.white[best] - w)) best = i;
      return !this.sliding && Math.abs(m.white[0] - w) <= Math.abs(m.white[best] - w) ? 0 : best;
    }
    knobFrame() {
      const a = this.kA;
      if (a && a.playState !== 'finished' && a.playState !== 'idle') return Math.min(this.kTo, this.kFrom + Math.floor((a.currentTime || 0) / (1000 / 60)));
      return this.kfi || 0;
    }
    knobShow(i) {
      const k = this.kl, set = this.kset, m = KNOB[set];
      if (k.dataset.set !== set) { k.dataset.set = set; k.style.backgroundImage = `url(${asset('a/knob-' + set + '.png')})`; k.style.backgroundSize = `${m.frames * 36}px 34px`; }
      k.style.backgroundPosition = `${-i * 36}px 0`; this.kfi = i;
    }
    knobRun(from, to) {
      if (this.kA) { this.kA.cancel(); this.kA = null; }
      this.knobShow(from); this.kFrom = from; this.kTo = to; const n = to - from; if (n <= 0) return;
      const kf = []; for (let j = 0; j <= n; j++) kf.push({ backgroundPosition: `${-(from + j) * 36}px 0`, offset: j / n, easing: 'step-end' });
      const a = this.kA = this.kl.animate(kf, { duration: n * 1000 / 60 });
      a.onfinish = () => { if (this.kA !== a) return; this.kA = null; this.knobShow(to === KNOB[this.kset].release[1] ? 0 : to); };
    }
    knobPress(down) {
      const m = KNOB[this.kset], cur = this.knobFrame(), w = m.white[cur];
      if (down) { const from = cur >= m.release[0] ? this.knobNear(m.press, w) : cur; this.knobRun(from, m.press[1]); }
      else { const from = cur === 0 ? 0 : this.knobNear(m.release, w); this.knobRun(from, from === 0 ? 0 : m.release[1]); }
    }
    applySpeed() { if (this.appliedSpeed === this.speed) return; this.appliedSpeed = this.speed; this.audio.playbackRate = this.speed; this.restartSentence(); }

    // ── the Voice popover (v:75-266; review: unified contour, pure neutral glass, Safari-safe rAF spring) ──
    dropClosingPop() {
      const c = this._closingPop;
      if (!c) return;
      this._closingPop = null;
      if (c._ui && c._ui.raf) cancelAnimationFrame(c._ui.raf);
      c.remove();
    }
    openPop() {
      if (this.hidden) return;
      if (!this.edited) this.clearSel();
      this.dropClosingPop();
      if (this.pop) { const old = this.pop; this.pop = null; if (old._ui && old._ui.raf) cancelAnimationFrame(old._ui.raf); old.remove(); }
      const id = 'tp-rim-' + (++popSeq);
      const p = this.pop = el('div', 'tp', document.body);
      p.insertAdjacentHTML('beforeend', `<svg class="tp-sh"><path fill="rgba(0,0,0,.45)"/></svg>`);
      const bg = el('div', 'tp-bg', p);
      p.insertAdjacentHTML('beforeend', `<svg class="tp-bd"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(255,255,255,.28)"/><stop offset="22%" stop-color="rgba(255,255,255,.12)"/><stop offset="85%" stop-color="rgba(255,255,255,.12)"/><stop offset="100%" stop-color="rgba(255,255,255,.20)"/></linearGradient></defs><path fill="none" stroke="url(#${id})" stroke-width="1"/></svg>`);
      const sh = p.querySelector('.tp-sh'), bd = p.querySelector('.tp-bd');
      const g = el('div', 'gl', p);
      el('div', 'hd', g, LANG[this.listLang]);
      this.rows = VO[this.listLang].map((name, i) => {
        const r = el('div', 'rw', g); const ck = el('span', 'ck', r, i === this.voice[this.listLang] ? '✓' : ''); el('span', 'nm', r).textContent = name;
        const ls = el('div', 'ls', r, SVG.wave);
        r.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') r.classList.add('hov'); });
        r.addEventListener('pointerleave', () => r.classList.remove('hov'));
        ls.addEventListener('click', (e) => { e.stopPropagation(); this.sample(i); });
        r.addEventListener('click', () => this.pick(i));
        return { r, ck, ls };
      });
      const ui = p._ui = { bg, gl: g, bd, sh, raf: 0, scale: 0.16, ax: 120 };
      this.placePop();
      // Open spring (~365 ms): 0.16x -> overshoot 1.027x @ 208 ms -> settle 1.000x @ 365 ms
      // Drive via rAF without animating opacity on .tp or .tp-bg so Safari keeps backdrop-filter active on every frame.
      const t0 = performance.now();
      const apply = (sc, al) => {
        ui.scale = sc;
        p.style.transform = `scale(${this.k * sc})`;
        bg.style.backgroundColor = `rgba(44,44,44,${(0.88 * al).toFixed(3)})`;
        g.style.opacity = al; bd.style.opacity = al; sh.style.opacity = al;
      };
      apply(0.16, 0);
      const step = (now) => {
        const dt = now - t0;
        if (dt >= SP.popOpen) { apply(1, 1); ui.raf = 0; return; }
        const sec = dt / 1000;
        const sc = 1 - 0.84 * Math.exp(-16.51 * sec) * (Math.cos(15.10 * sec) + 1.093 * Math.sin(15.10 * sec));
        const al = Math.min(1, dt / 100);
        apply(sc, al);
        ui.raf = requestAnimationFrame(step);
      };
      ui.raf = requestAnimationFrame(step);
    }
    placePop() {
      const p = this.pop, ui = p._ui, b = this.vb.getBoundingClientRect(), k = this.k, W = 240, AH = 10.5, R = 16;
      const bodyH = ui.gl.offsetHeight, H = bodyH + AH;
      const desiredLeft = scrollX + b.left + b.width / 2 - (W / 2) * k;
      const minLeft = scrollX + 8, maxLeft = scrollX + document.documentElement.clientWidth - W * k - 8;
      const left = Math.max(minLeft, Math.min(maxLeft, desiredLeft));
      const ax = ui.ax = Math.max(R + 12, Math.min(W - R - 12, (scrollX + b.left + b.width / 2 - left) / k));
      p.style.left = left + 'px';
      p.style.top = scrollY + b.bottom + 2.5 * k + 'px';
      p.style.height = H + 'px';
      p.style.transformOrigin = ax + 'px 0px';
      p.style.transform = `scale(${k * ui.scale})`;
      const d0 = popPath(W, H, AH, R, ax, 0), d1 = popPath(W, H, AH, R, ax, 0.5);
      ui.bg.style.clipPath = `path('${d0}')`; ui.bg.style.webkitClipPath = `path('${d0}')`;
      ui.sh.setAttribute('viewBox', `0 0 ${W} ${H}`); ui.sh.setAttribute('width', W); ui.sh.setAttribute('height', H);
      ui.sh.querySelector('path').setAttribute('d', d0);
      ui.bd.setAttribute('viewBox', `0 0 ${W} ${H}`); ui.bd.setAttribute('width', W); ui.bd.setAttribute('height', H);
      ui.bd.querySelector('path').setAttribute('d', d1);
    }
    closePop() {
      const p = this.pop; if (!p) return; this.pop = null; this.stopSample();
      this.dropClosingPop();
      this._closingPop = p;
      const ui = p._ui; if (ui.raf) cancelAnimationFrame(ui.raf);
      p.style.pointerEvents = 'none';
      const s0 = ui.scale, k = this.k, t0 = performance.now();
      const step = (now) => {
        const u = Math.min(1, (now - t0) / SP.popClose);
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const sc = s0 + (0.18 - s0) * e, al = 1 - e;
        p.style.transform = `scale(${k * sc})`;
        ui.bg.style.backgroundColor = `rgba(44,44,44,${(0.88 * al).toFixed(3)})`;
        ui.gl.style.opacity = al; ui.bd.style.opacity = al; ui.sh.style.opacity = al;
        if (u >= 1) { if (this._closingPop === p) this._closingPop = null; p.remove(); }
        else ui.raf = requestAnimationFrame(step);
      };
      ui.raf = requestAnimationFrame(step);
    }
    pick(i) {
      const L = this.listLang; this.voice[L] = i; this.rows.forEach((r, j) => { r.ck.textContent = j === i ? '✓' : ''; });
      this.closePop(); this.render();
      if (this.started && !this.edited && this.doc[this.cur].lang === L) { this.restartSentence(); }   // switch mid-sentence: it starts again in the new voice
    }
    sample(i) {   // v: ListenButton — loading spinner, then the blue circle while the sample plays at the current speed
      const was = this.sampling; this.stopSample(); if (was === i) return;
      if (this.playing) this.stopPlayback();
      const r = this.rows[i], L = this.listLang; this.sampling = i; let k = 0;
      r.ls.className = 'ls'; r.ls.innerHTML = '<div class="sp"></div>';
      const a = this.sa = new Audio(); a.preservesPitch = true; a.webkitPreservesPitch = true;
      const next = () => { if (k >= SAMP[L].length) { this.stopSample(); return; } blob(`${L}${i}-s${k++}`).then((u) => { if (this.sa !== a) return; a.src = u; a.defaultPlaybackRate = this.speed; a.playbackRate = this.speed; const pr = a.play(); if (pr) pr.catch(() => { }); }); };
      a.addEventListener('playing', () => { if (this.sampling === i) { r.ls.className = 'ls play'; r.ls.innerHTML = SVG.wave; } });
      a.addEventListener('ended', () => setTimeout(() => { if (this.sa === a) next(); }, 250 / this.speed));
      next();
    }
    stopSample() { if (this.sa) { this.sa.pause(); this.sa.removeAttribute('src'); this.sa.load(); this.sa = null; } if (this.rows && this.sampling != null && this.rows[this.sampling]) { const ls = this.rows[this.sampling].ls; ls.className = 'ls'; ls.innerHTML = SVG.wave; } this.sampling = null; }
    setListLang(L) { if (L === this.listLang) return; this.listLang = L; if (this.pop) { this.closePop(); } this.render(); }   // w:453-462 listLanguage

    // ── Download alert hook (v1 Save MP3… & edited text Play; connects to shared macOS 27 NSAlert module) ──
    showDownloadAlert() {
      this.closePop();
      if (this.playing) this.stopPlayback();
      this.alertCount = (this.alertCount || 0) + 1;
      if (window.MacAlert && typeof window.MacAlert.show === 'function') {
        window.MacAlert.show({
          host: this.win,
          icon: asset('a/tts-icon.png'),
          title: 'TTS Works on Your Mac',
          body: 'Speech is generated on your Mac, never on a server.',
          cancelLabel: 'Cancel',
          actionLabel: 'Download',
          onAction: () => {
            const a = [...document.querySelectorAll('a[href]')].find((x) => x.textContent.trim() === 'Download for Mac');
            if (a) a.click();
          },
        });
      }
      this.win.dispatchEvent(new CustomEvent('tts:download-alert', { bubbles: true, detail: { block: this } }));
    }

    // ── close: one frame; back by itself (his rule for every block) ──
    close() {
      if (window.MacAlert) window.MacAlert.close();
      this.closePop(); if (this.playing) this.stopPlayback(); this.audio.pause();
      this.hidden = true; this.win.classList.add('hid');
      clearTimeout(this.backT); this.backT = setTimeout(() => { this.hidden = false; this.win.classList.remove('hid'); }, SP.back);
    }

    // ── Save MP3… (v1 unmodified: real Gettysburg MP3 for chosen voice; v3: «Saving MP3…» sheet + real .mp3) ──
    save() {
      if (this.saving || this.hidden) return;
      this.closePop();
      if (this.n === 1) {
        const vnum = [1, 2, 4][this.voice.en] || 1;
        const rel = `a/mp3/gettysburg-v${vnum}.mp3`;
        const a = el('a', '', document.body); a.href = asset(rel); a.download = 'TTS.mp3'; a.click(); a.remove();
        this.lastSave = rel;
        return;
      }
      this.saving = true;
      const sh = el('div', 'sh', this.win, 'Saving MP3…'); const bar = el('i', '', el('div', 'pb', sh));
      bar.animate([{ width: '0%' }, { width: '100%' }], { duration: 900, fill: 'forwards' });
      const name = `a/mp3/tts-en${this.voice.en}-ru${this.voice.ru}.mp3`;
      setTimeout(() => { sh.remove(); this.saving = false; const a = el('a', '', document.body); a.href = asset(name); a.download = 'TTS.mp3'; a.click(); a.remove(); this.lastSave = name; }, 950);
    }

    // ── v2: dragged by the title bar, resized by the edges down to 481 x 260 (spec minimum) ──
    mover() {
      ['e', 's', 'w', 'se'].forEach((d) => { const z = el('div', 'rz ' + d, this.win); z.addEventListener('pointerdown', (e) => this.drag(e, d)); });
      this.tb.addEventListener('pointerdown', (e) => { if (!e.target.closest('.tl-b, [class*="tl-"]') || e.target === this.tb) this.drag(e, 'm'); });
    }
    drag(e, d) {
      if (this.k !== 1 && d !== 'm') return; e.preventDefault(); e.stopPropagation(); this.closePop();
      const x0 = e.clientX, y0 = e.clientY, p0 = { ...this.pos }, W0 = this.W, H0 = this.H, id = e.pointerId;
      const mv = (ev) => { if (ev.pointerId !== id) return; const dx = (ev.clientX - x0) / this.k, dy = (ev.clientY - y0) / this.k; this.moved = true;
        if (d === 'm') { this.pos = { x: p0.x + dx * this.k, y: p0.y + dy * this.k }; }
        if (d.includes('e')) this.W = Math.max(481, W0 + dx);
        if (d.includes('s')) this.H = Math.max(260, H0 + dy);
        if (d === 'w') { this.W = Math.max(481, W0 - dx); this.pos = { x: p0.x + (W0 - this.W), y: p0.y }; }
        this.layout(); };
      const up = (ev) => { if (ev.pointerId !== id) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    }
  }
  const start = () => { window.ttsLive = [...document.querySelectorAll('[data-tts-live]')].map((h) => new Block(h, +h.dataset.ttsLive || 1)); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

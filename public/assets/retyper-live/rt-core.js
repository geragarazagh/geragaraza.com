// rt-core.js: Retyper's detector and its session, ported line by line from the app's source at e445a17+ (0.4:
// ~/.local/share/retyper/detect.swift, core.swift), so the page decides every word as the app would. Not ported: the
// spell checker (off in the app), terminals and Secure Input (no such thing on a page), the Retype key (⌥⌥ is a shortcut
// a visitor is never asked for), selection conversion. The word lists are the app's own, cut to the most frequent
// 40 000 per language for the page (tools/export-data.py; the app has 100 000), the character models whole.
// Opus 5.5, 2026-12-02 (drafts of the Retyper block).
(function (root) {
  'use strict';
  const isL = (c) => /\p{L}/u.test(c), isUp = (c) => /\p{Lu}/u.test(c), isLow = (c) => /\p{Ll}/u.test(c), isNum = (c) => /\p{N}/u.test(c);
  const chars = (s) => Array.from(s);

  // ---- Layout (detect.swift Layout): a table of key code * 4 + shift + caps*2 ----
  class Layout {
    constructor(d) {
      this.id = d.id; this.lang = d.lang; this.script = d.lang === 'en' ? 'latin' : (d.lang ? 'cyrillic' : 'other');
      this.table = [];
      for (let code = 0; code < 51; code++) {
        this.table[code * 4] = d.plain[code]; this.table[code * 4 + 1] = d.shift[code];
        this.table[code * 4 + 2] = d.caps[code]; this.table[code * 4 + 3] = d.shift[code];   // the dump has no caps+shift: shift
      }
      this.reverse = null;
    }
    static index(k) { return k.code * 4 + (k.shift ? 1 : 0) + (k.caps ? 2 : 0); }
    readKey(k) { return this.table[Layout.index(k)] || ''; }
    read(keys) { return keys.map((k) => this.readKey(k)).join(''); }
    key(c) {   // the key that gives this character here (no Caps Lock)
      if (!this.reverse) {
        this.reverse = new Map();
        this.table.forEach((s, i) => {
          if ((i & 2) || !s || chars(s).length !== 1) return;
          const k = { code: i >> 2, shift: !!(i & 1), caps: false }, old = this.reverse.get(s);
          if (old && (!old.shift || k.shift)) return;
          this.reverse.set(s, k);
        });
      }
      return this.reverse.get(c) || null;
    }
  }

  // ---- LangModel ----
  const ALPHA = { en: 'abcdefghijklmnopqrstuvwxyz', ru: 'абвгдежзийклмнопрстуфхцчшщъыьэюяё', uk: 'абвгґдеєжзиіїйклмнопрстуфхцчшщьюя' };
  class LangModel {
    constructor(lang, text) {
      this.lang = lang; this.letters = new Set(chars(ALPHA[lang])); this.floorLP = -Math.log10(chars(ALPHA[lang]).length + 2);
      this.words = new Map(); this.ng = new Map(); this.gamma = new Map(); this.order = 4;
      const cut = text.indexOf('\n\f\n');
      for (const line of text.slice(0, cut).split('\n')) { const t = line.indexOf('\t'); if (t > 0) this.words.set(line.slice(0, t), parseFloat(line.slice(t + 1))); }
      for (const line of text.slice(cut + 3).split('\n')) {
        if (!line) continue;
        const p = line.split('\t'); if (p.length !== 3) continue;
        const v = parseFloat(p[2]); if (isNaN(v)) continue;
        if (p[1] === '') this.gamma.set(p[0], v); else { this.ng.set(p[0] + '\t' + p[1], v); this.order = Math.max(this.order, chars(p[0]).length + 1); }
      }
    }
    charLP(h, c) {
      for (;;) {
        const v = this.ng.get(h.join('') + '\t' + c); if (v !== undefined) return v;
        if (!h.length) return this.floorLP;
        // gamma of h + the shorter history (detect.swift charLP's recursion, unrolled)
        return (this.gamma.get(h.join('')) || 0) + this.charLP(h.slice(1), c);
      }
    }
    charModel(w) {
      const a = chars('^'.repeat(this.order - 1) + w + '$'); let lp = 0;
      for (let i = this.order - 1; i < a.length; i++) lp += this.charLP(a.slice(i - this.order + 1, i), a[i]);
      return lp;
    }
    isApostrophe(c) { return this.lang === 'uk' ? (c === 'ʼ' || c === "'") : c === "'"; }
    key(w) { let k = w.toLowerCase(); if (this.lang === 'ru') k = k.replace(/ё/g, 'е'); if (this.lang === 'uk') k = k.replace(/'/g, 'ʼ'); return k; }
  }

  const OPT = { lambda: 0.9, priorStart: -1, priorRun: -2.5, fixThreshold: 1, minLetters: 2, shortLen: 2, shortExtra: 1, gateSpace: 0,
    gateTouch: 3, altOOV: 1, plausFloor: -1.8, capsExtra: 2, capsShort: 4, cyrTie: 0.5, backMax: 3, backFix: true,
    otherPunct: -3, innerJunk: -6, cyrCamel: -3 };
  const TAIL = { '.': -1.3, ',': -1.2, '!': -2, '?': -2, ':': -2, ';': -2.5, ')': -2, '"': -2, "'": -2.5, '»': -2, '…': -2.5 };
  const LEAD = { '"': -2, '(': -2, '«': -2, "'": -2.5 };

  class Detector {
    constructor(layouts, models) { this.layouts = layouts; this.models = models; this.opt = OPT; }
    score(text, m) {
      const a = chars(text), o = this.opt;
      const L = (c) => m.letters.has(c.toLowerCase());
      const first = a.findIndex(L); let last = -1; for (let i = a.length - 1; i >= 0; i--) if (L(a[i])) { last = i; break; }
      if (first < 0) return [o.innerJunk * Math.max(a.length, 1), false, false, -9];
      let s = 0, odd = false;
      for (const c of a.slice(0, first)) { if (c in LEAD) s += LEAD[c]; else { s += o.otherPunct; odd = true; } }
      for (const c of a.slice(last + 1)) { if (c in TAIL) s += TAIL[c]; else { s += o.otherPunct; odd = true; } }
      const core = a.slice(first, last + 1);
      const parts = []; let cur = '', junk = 0;
      core.forEach((c, i) => {
        if (L(c)) { cur += c; return; }
        if ((c === '-' || m.isApostrophe(c)) && i > 0 && i < core.length - 1 && L(core[i - 1]) && L(core[i + 1])) {
          if (c === '-') { parts.push(cur); cur = ''; } else cur += m.lang === 'uk' ? 'ʼ' : "'";
        } else { junk++; parts.push(cur); cur = ''; }
      });
      parts.push(cur);
      if (junk > 0) s += o.innerJunk * junk;
      const up = core.filter(isUp).length;
      if (m.lang !== 'en' && up > 0 && up < core.filter(L).length && core.slice(1).some(isUp)) s += o.cyrCamel;
      let isWord = junk === 0, charSum = 0, charN = 0;
      for (const p of parts) {
        if (!p) continue;
        const k = m.key(p), wlp = m.words.get(k);
        if (wlp === undefined) isWord = false;
        const clp = m.charModel(k);
        charSum += clp; charN += chars(k).length + 1;
        if (wlp !== undefined) s += Math.log10(o.lambda * Math.pow(10, wlp) + (1 - o.lambda) * Math.pow(10, clp));
        else s += Math.log10(1 - o.lambda) + clp;
      }
      return [s, isWord, junk === 0 && !odd, charN > 0 ? charSum / charN : -9];
    }
    readings(keys, asTyped) {
      return this.layouts.map((l, i) => {
        const t = l.read(keys), m = l.lang && this.models[l.lang];
        if (!m) return { layout: i, text: t, score: -99, isWord: false, clean: false, shape: -9, lang: '' };
        let [s, w, c, sh] = this.score(t, m), lg = l.lang;
        if (i === asTyped) for (const ol in this.models) {
          if (ol === l.lang || (ol === 'en' ? 'latin' : 'cyrillic') !== l.script) continue;
          const [s2, w2, c2, sh2] = this.score(t, this.models[ol]); if (s2 > s) { s = s2; w = w2; c = c2; sh = sh2; lg = ol; }
        }
        return { layout: i, text: t, score: s, isWord: w, clean: c, shape: sh, lang: lg };
      });
    }
    static showsCyrillic(s) { return !!s && /[іїєґІЇЄҐыэъёЫЭЪЁ]/.test(s); }
    structural(t, l) {
      if (t.includes('://') || t.startsWith('$') || t.startsWith('#')) return 'hard';
      const at = t.indexOf('@'); if (at > 0 && chars(t.slice(at + 1)).some(isL)) return 'hard';
      if (t.startsWith('-') && chars(t).length > 1) return 'hard';
      const ta = chars(t);
      for (let i = 1; i < ta.length; i++) if (ta[i] === '-' && !isL(ta[i - 1]) && !isNum(ta[i - 1])) return 'hard';
      if (ta.some(isNum) && ta.some(isL)) return 'hard';
      if (l.script !== 'latin') return 'none';
      if (t.includes('_') || t.includes('=')) return 'hard';
      const lo = ta.filter(isL);
      if (lo.length >= 2 && lo.slice(1).some(isUp) && lo.some(isLow)) return 'hard';
      if (t.startsWith('/') || t.startsWith('./') || t.startsWith('../') || t.startsWith('~') || t.includes('@') || t.includes('\\')) return 'soft';
      for (let i = 1; i < ta.length - 1; i++) if ((ta[i] === '.' || ta[i] === '/') && isL(ta[i - 1]) && isL(ta[i + 1])) return 'soft';
      return 'none';
    }
    scriptOf(s) {
      if (s == null) return null;
      for (const c of s) { const u = c.codePointAt(0); if (u >= 0x400 && u <= 0x4ff) return 'cyrillic'; if ((u >= 0x41 && u <= 0x5a) || (u >= 0x61 && u <= 0x7a)) return 'latin'; }
      return null;
    }
    best(rs, t, pair, lastCyr) {
      const tl = this.layouts[t], tr = rs[t]; const cands = []; let pairBest = -Infinity;
      for (const r of rs) {
        if (r.layout === t) continue;
        const l = this.layouts[r.layout]; if (!l.lang || l.lang === tl.lang || r.text === tr.text) continue;
        if (l.script === tl.script && !pair) { pairBest = Math.max(pairBest, r.score - tr.score); continue; }
        if (l.script !== tl.script && pair) continue;
        cands.push([r.layout, r.score - tr.score]);
      }
      if (!cands.length) return null;
      let b = cands.reduce((x, y) => (y[1] > x[1] ? y : x));
      if (pairBest > b[1]) return null;
      const lf = (s) => chars(s).filter(isL).join('');
      if (lastCyr != null && b[0] !== lastCyr) {
        const o = cands.find((c) => c[0] === lastCyr);
        if (o && (b[1] - o[1] < this.opt.cyrTie || lf(rs[o[0]].text) === lf(rs[b[0]].text))) b = o;
      }
      return b;
    }
    coreLen(s) { return chars(s).filter(isL).length; }
    decide(keys, t, ctx, pair) {
      const o = this.opt, rs = this.readings(keys, t), shape = this.structural(rs[t].text, this.layouts[t]);
      if (shape === 'hard' || this.coreLen(rs[t].text) === 0) return { v: 'right' };
      const bb = this.best(rs, t, !!pair, ctx.lastCyrillic); if (!bb) return { v: 'right' };
      const [a, d] = bb;
      if (shape === 'soft' && !(rs[a].isWord && !(rs[t].isWord && rs[t].clean))) return { v: 'right' };
      const n = Math.min(this.coreLen(rs[t].text), this.coreLen(rs[a].text));
      const same = this.scriptOf(ctx.prevScreen) === this.layouts[t].script;
      if (!rs[a].clean || (!rs[a].isWord && rs[a].shape < o.plausFloor)) return { v: d < -o.gateSpace ? 'right' : 'unsure' };
      const letters = chars(rs[t].text).filter(isL);
      const caps = letters.length >= 2 && letters.every(isUp);
      const short = n <= o.shortLen || (caps && n <= o.capsShort);
      const p = ctx.prevScreen;
      if (n <= 3 && p != null && chars(p).some(isNum) && !chars(p).some(isL)) return { v: 'unsure' };
      const need = o.fixThreshold + (short ? o.shortExtra : 0) + (caps && n <= o.capsShort ? o.capsExtra : 0) + (rs[a].isWord ? 0 : o.altOOV);
      let prior = same ? o.priorRun : o.priorStart;
      if (pair && same && !Detector.showsCyrillic(ctx.prevScreen)) prior = o.priorStart;
      let odds = d + prior, back = 0;
      if (o.backFix && d > 0) {
        let sum = d, k = 0;
        for (const pk of ctx.prevRun.slice().reverse().slice(0, o.backMax)) {
          k++;
          const prs = this.readings(pk, t);
          if (this.structural(prs[t].text, this.layouts[t]) !== 'none') break;
          if (prs[a].text === prs[t].text) continue;
          const pd = prs[a].score - prs[t].score;
          if (!(pd > -0.5 && prs[a].clean && this.coreLen(prs[t].text) > 0 && (prs[a].isWord || prs[a].shape >= o.plausFloor))) break;
          sum += pd;
          const joint = sum + o.priorStart;
          if (joint > odds) { odds = joint; back = k; }
        }
      }
      if (odds > need && (n >= o.minLetters || back > 0)) return { v: 'wrong', target: a, back };
      if (d < -o.gateSpace) return { v: 'right' };
      return { v: 'unsure' };
    }
    manualRetype(keys, t, to, touching) {
      const o = this.opt, rs = this.readings(keys, t);
      if (rs[to].text === rs[t].text) return false;
      const d = rs[to].score - rs[t].score;
      if (!this.layouts[t].lang || !this.layouts[to].lang) return true;
      if (touching && this.coreLen(rs[t].text) <= 1) return true;
      if (!touching && (!rs[to].clean || (!rs[to].isWord && rs[to].shape < o.plausFloor))) return false;
      return d > -(touching ? o.gateTouch : o.gateSpace);
    }
  }

  // ---- Core (core.swift): the last 80 keys, the fix at a word end, the switch, ⌘Z ----
  // Every change to the text is returned as an edit for the view: delete `del` characters before the caret, then insert
  // `ins` (the app posts Backspaces and the new text the same way). `layout` is the layout selected after it.
  const UNDO_BY_SWITCH_MARGIN = 4.5;   // core.swift undoBySwitchMargin
  class Core {
    constructor(det, cur) {
      this.d = det; this.cur = cur; this.items = []; this.runStart = 0; this.pending = null; this.settled = false;
      this.lastCyr = det.layouts.findIndex((l) => l.script === 'cyrillic');
      if (det.layouts[cur].script === 'cyrillic') this.lastCyr = cur;
      this.exceptions = new Set();
    }
    reset() { this.items = []; this.runStart = 0; this.pending = null; this.settled = false; }
    screen(its) { return its.map((x) => (x.boundary != null ? x.boundary : this.d.layouts[x.layout].readKey(x.key))).join(''); }
    wordStart(end) { let i = end; while (i > 0 && this.items[i - 1].boundary == null) i--; return i; }
    trim() {
      const cut = this.items.length - 80; if (cut <= 0) return;
      this.items.splice(0, cut); this.runStart = Math.max(0, this.runStart - cut);
      if (this.pending) { if (this.pending.start >= cut) this.pending.start -= cut; else this.pending = null; }
    }
    select(layout) { this.cur = layout; if (this.d.layouts[layout].script === 'cyrillic') this.lastCyr = layout; }
    replace(start, neu) {
      const old = chars(this.screen(this.items.slice(start))), now = chars(this.screen(neu));
      let same = 0; while (same < old.length && same < now.length && old[same] === now[same]) same++;
      this.items.splice(start, this.items.length - start, ...neu);
      return { del: old.length - same, ins: now.slice(same).join('') };
    }
    // A letter key (code 0-50 but Space/Return/Tab/Delete): typed in the current layout, passes on.
    letter(key) {
      this.pending = null; this.settled = false;
      this.items.push({ key, layout: this.cur, boundary: null }); this.trim();
      return { del: 0, ins: this.d.layouts[this.cur].readKey(key), layout: this.cur };
    }
    backspace() {
      if (this.items.length) this.items.pop();
      if (this.items.length < this.runStart) this.runStart = this.items.length;
      this.pending = null; this.settled = false;
      return { del: 1, ins: '', layout: this.cur };
    }
    // Space, Return or Tab: the automatic fix happens before the key reaches the text.
    boundary(ch) {
      this.settled = false; this.pending = null;
      const d = this.d, cur = this.cur, items = this.items;
      const plain = () => { items.push({ key: { code: ch === ' ' ? 49 : ch === '\t' ? 48 : 36, shift: false, caps: false }, layout: cur, boundary: ch }); this.trim(); if (ch !== ' ') this.runStart = items.length; return { del: 0, ins: ch, layout: cur, fix: null }; };
      const ws = this.wordStart(items.length), word = items.slice(ws);
      if (!word.length || !word.every((x) => x.layout === cur)) return plain();
      const keys = word.map((x) => x.key), typed = d.layouts[cur].read(keys);
      if (this.exceptions.has(typed.toLowerCase().trim())) return plain();
      const prevRun = [], starts = []; let prevScreen = null;
      let e = ws; while (e > 0 && items[e - 1].boundary != null) e--;
      if (e > 0) prevScreen = this.screen(items.slice(this.wordStart(e), e));
      let i = e;
      while (i > this.runStart) {
        const s = Math.max(this.runStart, this.wordStart(i));
        if (items.slice(s, i).every((x) => x.layout === cur && x.boundary == null)) { prevRun.unshift(items.slice(s, i).map((x) => x.key)); starts.unshift(s); } else break;
        i = s; while (i > this.runStart && items[i - 1].boundary != null) i--;
      }
      const ctx = { prevScreen, prevRun, lastCyrillic: this.lastCyr };
      let v = d.decide(keys, cur, ctx, false);
      if (v.v !== 'wrong') v = d.decide(keys, cur, ctx, true);
      if (v.v !== 'wrong') return plain();
      const start = v.back > 0 && v.back <= starts.length ? starts[starts.length - v.back] : ws;
      const orig = items.slice(start);
      const fixed = orig.map((x) => (x.boundary == null ? { ...x, layout: v.target } : x));
      this.select(v.target);
      const ed = this.replace(start, fixed);
      items.push({ key: { code: ch === ' ' ? 49 : ch === '\t' ? 48 : 36, shift: false, caps: false }, layout: v.target, boundary: ch });
      ed.ins += ch;
      if (ch === ' ') {
        const rs = d.readings(keys, cur);
        this.pending = { start, count: orig.length, orig, origLayout: cur, auto: true, typed, margin: rs[v.target].score - rs[cur].score };
      }
      this.runStart = items.length; this.trim();
      return { ...ed, layout: v.target, fix: { from: typed, to: this.screen(fixed), back: v.back } };
    }
    // ⌘Z right after an automatic fix: the word back as typed, with its layout, remembered.
    undo() {
      const p = this.pending; if (!p || !p.auto || p.start + p.count > this.items.length) return null;
      const tail = this.items.slice(p.start + p.count).map((x) => ({ ...x, layout: p.origLayout }));
      this.select(p.origLayout);
      const ed = this.replace(p.start, p.orig.concat(tail));
      this.exceptions.add(p.typed.toLowerCase().trim());
      this.pending = null; this.settled = true; this.runStart = this.items.length;
      return { ...ed, layout: p.origLayout, remembered: p.typed };
    }
    // The person switched the layout (the input menu): core.swift switched() + follow().
    switched(neu) {
      const d = this.d, old = this.cur; this.cur = neu;
      if (d.layouts[neu].script === 'cyrillic') this.lastCyr = neu;
      const done = (ed) => { this.runStart = this.items.length; return ed ? { ...ed, layout: neu } : { del: 0, ins: '', layout: neu }; };
      if (this.settled) { this.settled = false; return done(null); }
      const p = this.pending;
      if (p && p.start + p.count <= this.items.length) {
        const tail = this.items.slice(p.start + p.count);
        if (neu === p.origLayout && p.auto && p.margin > UNDO_BY_SWITCH_MARGIN) { this.pending = null; return done(null); }
        if (neu === p.origLayout) {
          const ed = this.replace(p.start, p.orig.concat(tail));
          let remembered = null; if (p.auto) { this.exceptions.add(p.typed.toLowerCase().trim()); remembered = p.typed; }
          this.pending = null; this.settled = true;
          return { ...done(ed), remembered };
        }
        const span = p.orig.map((x) => (x.boundary == null ? { ...x, layout: neu } : x));
        return done(this.replace(p.start, span.concat(tail)));
      }
      let end = this.items.length, touching = true;
      if (end > 0 && this.items[end - 1].boundary === ' ') { end--; touching = false; }
      if (end > 0 && this.items[end - 1].boundary == null) {
        const ws = this.wordStart(end), word = this.items.slice(ws, end), from = word[0].layout;
        if (!word.every((x) => x.layout === from) || from === neu) return done(null);
        const keys = word.map((x) => x.key), last = keys[keys.length - 1];
        if (d.layouts[from].readKey(last) === d.layouts[neu].readKey(last)) return done(null);
        if (!d.manualRetype(keys, from, neu, touching)) return done(null);
        const tail = this.items.slice(end), span = word.map((x) => ({ ...x, layout: neu }));
        const ed = this.replace(ws, span.concat(tail));
        this.pending = { start: ws, count: word.length, orig: word, origLayout: from, auto: false, typed: d.layouts[from].read(keys) };
        this.runStart = this.items.length;
        return { ...ed, layout: neu, manual: true };
      }
      return done(null);
    }
  }

  // DOM KeyboardEvent.code -> macOS virtual key code (Carbon Events.h kVK_ANSI_*: the physical key, any visitor layout).
  const CODE = { KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, KeyH: 4, KeyG: 5, KeyZ: 6, KeyX: 7, KeyC: 8, KeyV: 9, IntlBackslash: 10, KeyB: 11,
    KeyQ: 12, KeyW: 13, KeyE: 14, KeyR: 15, KeyY: 16, KeyT: 17, Digit1: 18, Digit2: 19, Digit3: 20, Digit4: 21, Digit6: 22, Digit5: 23,
    Equal: 24, Digit9: 25, Digit7: 26, Minus: 27, Digit8: 28, Digit0: 29, BracketRight: 30, KeyO: 31, KeyU: 32, BracketLeft: 33,
    KeyI: 34, KeyP: 35, KeyL: 37, KeyJ: 38, Quote: 39, KeyK: 40, Semicolon: 41, Backslash: 42, Comma: 43, Slash: 44, KeyN: 45,
    KeyM: 46, Period: 47, Backquote: 50 };

  // Load the three models (fetch: the site's CSP allows 'self').
  async function load(base) {
    const layouts = root.RT_LAYOUTS.map((d) => new Layout(d));
    const texts = await Promise.all(['en', 'ru', 'uk'].map((l) => fetch(base + 'rt-' + l + '.txt').then((r) => r.text())));
    const models = { en: new LangModel('en', texts[0]), ru: new LangModel('ru', texts[1]), uk: new LangModel('uk', texts[2]) };
    return new Detector(layouts, models);
  }
  const api = { Layout, LangModel, Detector, Core, CODE, load };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RetyperCore = api;
})(typeof window !== 'undefined' ? window : globalThis);

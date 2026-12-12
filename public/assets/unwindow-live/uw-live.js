// Unwindow live block, round 6 (Sonnet 5.5, 2026-12-06; rounds 3-5 by Opus 5.5, Gemini 4 Neon and Sonnet 5.5).
// One function: Unwindow hides every window at once and leaves the bare desktop. The scene, at 1 CSS px = 1 pt: a messy
// desktop of empty macOS 27 windows of real app sizes (some resized, as people do) heaped at random over the page between the
// description and the Download rows, Unwindow's own window at its real size in front, centred. A new heap on every load.
// Everything of the page lies under the windows: what they cover cannot be clicked until they are gone. The heap crosses
// into the text only by a little (his layout and review 2026-12-06: readable, but the text has no privilege), and nothing
// is put somewhere only to fill black. Shortcut, Minimize Button, lights, instant response and timings unchanged since
// round 3. Numbers: uw-spec.js; loaded after the shared traffic lights (MacTrafficLights).
(() => {
  'use strict';
  const S = window.UW_SPEC, TL = window.MacTrafficLights;
  const mount = document.querySelector('[data-unwindow-live]'); if (!mount || !S || !TL) return;
  const q = new URLSearchParams(location.search);
  const T = S.TIMING, W = S.win, D = S.deal, SC0 = S.scene;

  // ---------- the deal. G is the page as laid out, in pt: { W, panel: [x, y, w, h], text: [every line's rect], lead: [the
  // lead's line rects], get: [the Download rows' rects], floor: the bottom of the block's own place }. First a few windows
  // are set to cross a line of text, here and there, by no more than `allow` (x pt in from a line's end, or y, a share of
  // the line's height, from above or below), so every load shows the text has no privilege and can still be read; then the
  // rest are heaped round Unwindow's window, touching no text; then the whole heap is shuffled back to front (and a few raised if hardly a yellow light shows). No window's
  // top is above the lead's last line (nothing up by the title). Seeded (mulberry32): ?seed=N repeats a load on one screen.
  const rng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function deal(seed, G) {
    const R = rng(seed), rr = (a, b) => a + (b - a) * R(), int = (a, b) => Math.floor(rr(a, b + 1)), one = (l) => l[Math.floor(R() * l.length)];
    const bell = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const { W: WW, panel, text, lead, get, floor } = G, narrow = WW < D.narrow, N = narrow ? D.phone : D.wide;
    const [px0, py0, pw, ph] = panel, pcx = px0 + pw / 2, pcy = py0 + ph / 2;
    const last = lead[lead.length - 1], yMin = last[1] - N.rise, yMax = floor - D.low;
    const ws = [], apps = [], count = {};
    // how far into a line r goes: not at all, or (the windows set to cross) no further than `allow`
    const clean = (r, cross) => text.every(([x, y, w, h]) => {
      const ix = Math.min(r[0] + r[2], x + w) - Math.max(r[0], x), iy = Math.min(r[1] + r[3], y + h) - Math.max(r[1], y);
      return ix <= 0 || iy <= 0 || (cross && (ix <= N.allow.x || iy <= N.allow.y * h));
    });
    // a window's size: an app's default new window, or that window resized by hand; on a phone every one shrunk (its title
    // bar and lights stay 1 : 1, as on any small window)
    const size = () => {
      for (;;) {
        const [app, w, h] = one(S.catalog), fixed = app === 'Calculator';
        if ((count[app] || 0) >= (fixed ? 1 : 2) || (narrow && fixed)) { if (R() < 0.9) continue; if (fixed) continue; }
        if (narrow) { const k = rr(...N.k); return [app, Math.round(clamp(w * k, N.min[0], N.max[0])), Math.round(clamp(h * k * rr(0.85, 1.25), N.min[1], N.max[1]))]; }
        const same = ws.some((o) => o[2] === w && o[3] === h);
        // one window must not be the whole heap: past the page's share of width, or taller than max, it is resized
        const wmax = Math.round(WW * N.max[0]), hmax = N.max[1];
        if (fixed || (!same && R() >= N.resize && w <= wmax && h <= hmax)) return [app, w, h];
        return [app, Math.round(clamp(w * rr(0.4, 0.92), N.min[0], wmax)), Math.round(clamp(h * rr(0.5, 1.05), N.min[1], hmax))];
      }
    };
    // may it lie there: its top in the block's band, mostly on the page, off the text, not on another's title bar
    const fits = (r, cross) => r[1] >= yMin && r[1] <= yMax && r[0] >= -N.off * r[2] && r[0] + r[2] <= WW + N.off * r[2] && clean(r, cross)
      && !ws.some((o) => Math.abs(o[0] - r[0]) < N.apart[0] && Math.abs(o[1] - r[1]) < N.apart[1]);
    const add = (r, app) => { ws.push(r); apps.push(app); count[app] = (count[app] || 0) + 1; };
    const put = (where, cross) => {
      for (let t = 0, s = size(); t < D.tries; t++) {
        if (t % 8 === 7) s = size();
        const r = where(s[1], s[2]);
        if (r && fits(r, cross)) { add(r, s[0]); return true; }
      }
      return false;
    };
    const box = (x, y, w, h) => [Math.round(x), Math.round(y), w, h];
    // a crossing: up into the lead from below, down onto the Download rows from above, or in from the right over a line's end
    const into = {
      under: (w, h) => { const l = R() < 0.65 || lead.length < 2 ? last : lead[lead.length - 2];
        return box(rr(l[0] - w * 0.5, l[0] + l[2] - w * 0.3), l[1] + l[3] - rr(0.35, 1) * N.allow.y * l[3], w, h); },
      above: (w, h) => { const l = get[R() < 0.7 ? 0 : 1]; return box(rr(l[0] - w * 0.5, l[0] + l[2] - w * 0.4), l[1] + rr(0.6, 1) * N.allow.y * l[3] - h, w, h); },
      side: (w, h) => { const l = one([last, ...get.slice(0, 3)]); return box(l[0] + l[2] - rr(0.35, 1) * N.allow.x, rr(Math.max(yMin, l[1] - h * 0.8), l[1]), w, h); },
    };
    for (const k of N.cross) put(into[k], true);
    // the heap: round Unwindow's window, a few anywhere across the page
    const total = int(...(narrow ? N.count : [Math.round(WW / N.per) - 2, Math.round(WW / N.per) + 2].map((n) => Math.max(N.least, n))));
    const heap = (w, h) => {
      const cx = R() < N.spread ? rr(0, WW) : pcx + bell() * WW * N.sx;
      let y = pcy + bell() * N.sy - h / 2;
      if (y < yMin) y = yMin + R() * N.settle;
      return box(cx - w / 2, y, w, h);
    };
    for (let i = 0; ws.length < total && i < total * 2; i++) put(heap);
    // back to front, at random
    let order = ws.map((r, i) => [...r, apps[i]]);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    // a heap still shows traffic lights to click: while fewer than `lit` yellow lights are in sight, the covered window
    // whose raising shows the most comes to the front
    const inSight = (list) => list.filter((o, i) => {
      const x = o[0] + 38, y = o[1] + 16;   // the yellow light's middle
      const under = (r) => x + 9 > r[0] && x - 9 < r[0] + r[2] && y + 9 > r[1] && y - 9 < r[1] + r[3];
      return x > 9 && x < WW - 9 && !under(panel) && !list.slice(i + 1).some(under);
    }).length;
    for (let seen = inSight(order); seen < N.lit;) {
      let best = null, most = seen;
      for (const o of order) { const next = order.filter((q) => q !== o).concat([o]), n = inSight(next); if (n > most || (n === most && best && R() < 0.3)) { most = n; best = next; } }
      if (!best) break;
      order = best; seen = most;
    }
    return { W: WW, H: Math.max(py0 + ph, ...order.map((o) => o[1] + o[3])), panel: [px0, py0], seed, wins: order };
  }
  const seed0 = q.has('seed') ? (+q.get('seed') >>> 0) : ((crypto.getRandomValues(new Uint32Array(1))[0]) >>> 0);
  const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
  const px = (e, o) => { for (const [k, v] of Object.entries(o)) e.style[k] = typeof v === 'number' ? v + 'px' : v; return e; };
  const grey = (v, a) => a == null ? `rgb(${v},${v},${v})` : `rgba(${v},${v},${v},${a})`;
  const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && !touchOnly;
  const now = () => performance.now();

  // ---------- the room: the whole page from its top edge to its bottom (or the window's), the full width of the browser
  // window, clipping what hangs off so nothing scrolls; transparent, over everything the page holds. The block's own place in the
  // page (the mount) holds Unwindow's window; the menu has a layer of its own above the room.
  if (!onMac) mount.classList.add('uw-foreign');
  const room = el('div', 'uw-room', mount);
  const stage = el('div', 'uw-stage uw-font', room), over = el('div', 'uw-over uw-font', mount);
  stage.setAttribute('role', 'group'); room.dataset.seed = seed0;
  let K = 1, L = null, dealtKey = '';
  const main = mount.closest('main') || document.body;
  // the page as laid out, in viewport-document px
  const measure = () => {
    const vw = document.documentElement.clientWidth;
    K = Math.min(1, (vw - 2 * D.gutter) / W.w);
    const FH = Math.round((vw < D.narrow ? SC0.flowNarrow : SC0.flow) * K);
    mount.style.height = FH + 'px';
    const mr = mount.getBoundingClientRect(), top = mr.top + scrollY;
    const HP = Math.ceil(Math.max(main.getBoundingClientRect().bottom + scrollY, innerHeight));
    const r4 = (r) => [r.left + scrollX, r.top + scrollY, r.width, r.height].map((v) => Math.round(v / K));
    const lines = (sel) => {   // one rect per line of text
      const n = main.querySelector(sel); if (!n) return [];
      const range = document.createRange(); range.selectNodeContents(n);
      const out = [];
      for (const r of [...range.getClientRects()].filter((r) => r.width > 1).sort((a, b) => a.top - b.top || a.left - b.left)) {
        const l = out[out.length - 1];
        if (l && r.top < l.top + l.height / 2) { const right = Math.max(l.left + l.width, r.right), left = Math.min(l.left, r.left); l.left = left; l.width = right - left; l.height = Math.max(l.height, r.bottom - l.top); }
        else out.push({ left: r.left, top: r.top, width: r.width, height: r.height });
      }
      return out.map(r4);
    };
    const lead = lines('p.lead');
    const get = [...lines('ul.get li:first-child a'), ...[...main.querySelectorAll('ul.get .cmdline')].map((n) => r4(n.getBoundingClientRect())), ...lines('ul.get li:last-child a')];
    const WW = Math.round(vw / K);
    return {
      vw, FH, HP, mr, top,
      G: { W: WW, panel: [Math.round((WW - W.w) / 2), Math.round((top + FH / 2) / K - W.h / 2), W.w, W.h],
        text: [...lines('p.up'), ...lines('h1'), ...lead, ...get, ...lines('p.small')], lead, get, floor: Math.round((top + FH) / K) },
    };
  };
  // the stage over the page's top left (or centred over what it was dealt for), on whole device pixels (crisp 0.5 and 1 pt lines)
  const place = (m) => {
    px(room, { left: -m.mr.left, top: -m.top, width: m.vw, height: m.HP });
    const d = devicePixelRatio || 1, sn = (v) => Math.round(v * d) / d;
    const sl = sn((m.vw - L.W * K) / 2);
    const st = sn((m.G.panel[1] - L.panel[1]) * K);   // Unwindow's window stays in the middle of its place
    for (const [e, x, y] of [[stage, sl, st], [over, sl - m.mr.left, st - m.top]]) {
      px(e, { left: x, top: y, width: e === stage ? L.W : 0, height: e === stage ? L.H : 0 });   // the menu's layer takes no room
      e.style.transform = K < 1 ? `scale(${K})` : '';
    }
  };
  // ---------- the windows. o = { id, kind, app, el, tl, x, y, w, h, gone: '' | 'closing' | 'closed' | 'minimized' | 'cleared' }
  const wins = [];
  const shadowOf = (o) => el('div', 'uw-sh', o.el);
  const buildStubs = () => {
    for (const o of wins) if (o.kind === 'stub') o.el.remove();
    wins.length = 0;
    L.wins.forEach(([x, y, w, h, app], i) => {
      const o = { id: 's' + (i + 1), kind: 'stub', app, x, y, w, h, gone: '' };
      o.el = px(el('div', 'uw-w uw-stub', stage), { left: x, top: y, width: w, height: h });
      o.el.dataset.id = o.id; o.el.dataset.app = app;
      shadowOf(o);
      const body = el('div', 'uw-body', o.el), bar = el('div', 'uw-bar', body); el('div', 'uw-rim', body);
      o.tl = TL.create(bar, { close: () => closeWin(o), minimize: () => minimize(o), zoom: false, active: false, instant: true });
      // each window a named group and its lights named after it, not 13 identical Close / Minimize / Zoom (audit 2026-12-12, WCAG 2.4.6)
      o.el.setAttribute('role', 'group'); o.el.setAttribute('aria-label', app);
      for (const b of o.el.querySelectorAll('.mtl-b')) b.setAttribute('aria-label', b.getAttribute('aria-label') + ' ' + app);
      wins.push(o);
    });
    stage.setAttribute('aria-label', 'Unwindow on a Mac desktop with ' + L.wins.length + ' windows');
  };
  // Unwindow's own window (src window.swift build(); the rows it keeps: uw-spec.js win)
  const P = { id: 'uw', kind: 'uw', app: 'UW', x: 0, y: 0, w: W.w, h: W.h, gone: '' };
  P.el = px(el('div', 'uw-w uw-panel', stage), { width: W.w, height: W.h });
  P.el.dataset.id = 'uw'; P.el.setAttribute('role', 'dialog'); P.el.setAttribute('aria-label', 'Unwindow');
  shadowOf(P);
  const pb = el('div', 'uw-body', P.el), pbar = el('div', 'uw-bar', pb);

  // text placed by its measured ink: Inter's cap top is 0.24175 em under its line box top with line-height 1.2109 (Inter's
  // ascender 0.96875 - cap 0.727); x is the measured ink's left minus Inter's side bearing (≈ 0.05 em at 13); dy puts
  // Inter's baseline on SF's (measured in WebKit by tools/inkcmp.py against his frames: 13 pt -0.55, the 15 pt name -1.4)
  const text = (parent, s, o) => {
    const e = el('div', 'uw-t', parent); e.textContent = s;
    px(e, { fontSize: o.size, fontWeight: String(o.weight || 400), color: grey(o.colour), top: o.inkTop - 0.24175 * o.size - (o.dy || 0) });
    if (o.center != null) px(e, { left: o.center - 200, width: 400, textAlign: 'center' }); else px(e, { left: o.inkL - 0.05 * o.size });
    if (o.ls != null) e.style.letterSpacing = o.ls + 'px';
    return e;
  };
  px(el('div', 'uw-icon', pb), { left: W.icon.x, top: W.icon.y, width: W.icon.d, height: W.icon.d });
  text(pb, W.name.text, { size: W.name.size, weight: W.name.weight, colour: W.name.colour, inkTop: W.name.inkTop, center: (W.name.inkL + W.name.inkR) / 2, ls: 0.08, dy: -1.4 });
  const SC = W.shortcut, PU = W.popup;
  text(pb, SC.label, { size: 13, colour: 222, inkL: SC.labelInk[0], inkTop: SC.labelInk[1], ls: -0.08, dy: -0.55 });
  text(pb, PU.label, { size: 13, colour: 222, inkL: PU.labelInk[0], inkTop: PU.labelInk[1], ls: -0.08, dy: -0.55 });
  // the Shortcut button (NSButton, rounded, pushOnPushOff): pressed 66, on = the accent blue with «Press a shortcut»
  const scb = px(el('div', 'uw-bez uw-scb', pb), { left: SC.bezel[0], top: SC.bezel[1], width: SC.bezel[2], height: SC.bezel[3], borderRadius: SC.radius });
  scb.setAttribute('role', 'button'); scb.setAttribute('aria-label', 'Shortcut');
  const scT = text(scb, '', { size: 13, colour: SC.colour, inkTop: SC.titleInkTop - SC.bezel[1], center: SC.bezel[2] / 2, ls: -0.08, dy: -0.55 });
  const status = px(el('div', 'uw-t uw-status', pb), { left: W.status.x, top: W.status.y, width: W.status.w, height: W.status.h, lineHeight: W.status.h + 'px', fontSize: W.status.size, color: grey(W.status.colour), textAlign: 'right' });
  // the pop-up (NSPopUpButton): its title from the chosen row, the chevrons from his frames
  const pop = px(el('div', 'uw-bez uw-pop', pb), { left: PU.bezel[0], top: PU.bezel[1], width: PU.bezel[2], height: PU.bezel[3], borderRadius: SC.radius });
  pop.setAttribute('role', 'button'); pop.setAttribute('aria-haspopup', 'menu'); pop.setAttribute('aria-label', 'Minimize Button');
  const popT = text(pop, '', { size: 13, colour: PU.colour, inkL: PU.titleInk[0] - PU.bezel[0], inkTop: PU.titleInk[1] - PU.bezel[1], ls: -0.08, dy: -0.55 });
  px(el('div', 'uw-chev', pop), { left: PU.chev.x - PU.bezel[0], top: PU.chev.y - PU.bezel[1], width: PU.chev.d, height: PU.chev.d });
  el('div', 'uw-rim', pb);
  P.tl = TL.create(pbar, { close: () => closeWin(P), active: true, instant: true });   // src: minimise and zoom hidden

  // ---------- stacking and the key window (AppKit: a press in a window brings it forward and makes it key; a press on its
  // lights does not; a press outside any window leaves none key. Unwindow's panel floats above the stubs so large windows
  // behind the centre can never bury its controls, while still resigning key when a stub is clicked.)
  let order = [], key = P;
  const restack = () => {
    let z = 1;
    for (const o of order) if (o !== P) o.el.style.zIndex = z++;
    P.el.style.zIndex = order.length + 2;
  };
  const setKey = (o) => {
    if (key === P && o !== P) cancelRecording();   // src windowDidResignKey
    key = o;
    for (const w of wins) { const on = w === o; w.el.classList.toggle('uw-key', on); w.tl.setActive(on); }
  };
  const front = (o) => { if (order[order.length - 1] !== o) { order = order.filter((x) => x !== o).concat(o); restack(); } if (key !== o) setKey(o); };
  // the key passes, as AppKit does when the key window goes: to the frontmost shown window of the same app, else none
  const passKey = (o) => { if (key !== o) return; const n = order.slice().reverse().find((w) => w !== o && w.app === o.app && !w.gone); setKey(n || null); };
  const winOf = (node) => wins.find((w) => node && w.el.contains(node));

  // ---------- a window's own lights. Red closes it (vm close: a fade with a slight shrink, from the release), yellow hides it
  // (macOS would minimise it into the Dock: here it goes in one frame at the release). A stub stays gone (his word
  // 2026-12-05); Unwindow's own window comes back after 2 s, in front and key (the app reopening its window).
  const timers = new Set();
  const later = (ms, f) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); return t; };
  const shrink = (tab) => tab.t.map((t, i) => ({ opacity: tab.a[i], transform: `scale(${1 - tab.k * (1 - tab.a[i])})`, offset: t / tab.t[tab.t.length - 1] }));
  const orderIn = (o) => {   // complete opacity at once, scale .98 -> 1 with the measured overshoot (vm return_order_front)
    const O = T.orderIn, d = O.t[O.t.length - 1];
    o.el.animate(O.s.map((s, i) => ({ transform: `scale(${s})`, offset: O.t[i] / d })), { duration: d, easing: 'linear' });
  };
  const hide = (o, why) => {
    for (const a of o.el.getAnimations()) a.cancel();
    o.gone = why; o.tl.reset(); o.el.classList.add('uw-gone'); passKey(o);
    if (o === P) { cancelRecording(); closeMenu(true); if (why !== 'closed') panelBack(); }
  };
  // Unwindow's window back 2 s after it went (closed, Esc, or Unwindow's own press), unless it is already back
  let backT = 0;
  function panelBack() { clearTimeout(backT); backT = later(T.back, () => {
    if (!P.gone) return; P.gone = ''; P.el.classList.remove('uw-gone'); for (const a of P.el.getAnimations()) a.cancel();
    orderIn(P); front(P); }); }
  function closeWin(o) {
    if (o.gone) return;
    const tab = o === P ? T.panelClose : T.stubClose;
    o.gone = 'closing'; o.tl.reset();
    if (o === P) { cancelRecording(); closeMenu(true); panelBack(); }
    passKey(o);
    o.el.animate(shrink(tab), { duration: tab.t[tab.t.length - 1], delay: tab.delay, easing: 'linear', fill: 'forwards' })
      .finished.then(() => { if (o.gone === 'closing') hide(o, 'closed'); }, () => {});
  }
  let upAlt = false;
  document.addEventListener('pointerup', (e) => { upAlt = e.pointerType === 'mouse' && e.altKey; }, true);
  function minimize(o) {   // called by the light on the release, in that handler: the window goes in the frame it paints
    if (o.gone) return;
    // ⌥-click minimises every window of that app (yellow.swift's head); a finger has no ⌥
    const set = upAlt ? wins.filter((w) => w.kind === 'stub' && w.app === o.app && !w.gone) : [o];
    for (const w of set) hide(w, 'minimized');
  }

  // ---------- Unwindow's press: every window hidden (src main.swift press(): its own window ordered out, then every app
  // hidden); each app's windows in one frame, the apps at a measured run's spacing from the press; Unwindow's own window
  // comes back after 2 s, the stubs stay gone
  let clearing = false, clears = 0, clearAt = 0;
  function clear(why) {
    const shown = wins.filter((w) => !w.gone || w.gone === 'closing');
    if (clearing || !shown.length) return false;   // src: nothing left to hide, nothing happens
    clearing = true; clears++; clearAt = now();
    closeMenu(true); cancelRecording();
    const apps = [...new Set(shown.filter((w) => w.kind === 'stub').map((w) => w.app))];
    const run = T.runs[why][Math.floor(Math.random() * T.runs[why].length)], m0 = Math.min(...run);
    const at = Object.fromEntries(apps.map((a, i) => [a, (i < 3 ? run[i] : run[Math.floor(Math.random() * 3)]) - m0]));
    room.dataset.cleared = why;
    const go = (a) => { for (const w of wins) if (w.app === a && (!w.gone || w.gone === 'closing')) hide(w, 'cleared'); };
    go('UW'); for (const a of apps) if (at[a] === 0) go(a);
    const rest = apps.filter((a) => at[a] > 0);
    for (const a of rest) later(at[a], () => go(a));
    const end = () => { clearing = false; delete room.dataset.cleared; };
    if (rest.length) later(Math.max(...rest.map((a) => at[a])), end); else end();
    return true;
  }

  // ---------- the yellow light with the chosen modifiers: Unwindow's event tap takes the mouse-down (yellow.swift), so the
  // light shows no press, nothing comes forward, and the clear starts at the press. A finger holds no keys: a tap is a
  // plain click (his word 2026-12-05).
  const flags = (e) => (e.ctrlKey ? 'c' : '') + (e.altKey ? 'a' : '') + (e.shiftKey ? 's' : '') + (e.metaKey ? 'm' : '');
  const norm = (m) => [...m].sort().join('');
  let clickMods = S.clickDefault, swallowUntil = 0;
  const isUnwindowClick = (e) => {
    const b = e.target.closest && e.target.closest('.mtl-minimize'); const o = b && winOf(b);
    if (!o || o.kind !== 'stub' || o.gone || clearing || e.pointerType !== 'mouse' || !clickMods) return false;
    return (e.button === 0 || (e.button === 2 && e.ctrlKey)) && norm(flags(e)) === norm(clickMods);
  };
  document.addEventListener('pointerdown', (e) => {
    if (menu && menu.box.contains(e.target)) return;
    if (isUnwindowClick(e)) { e.preventDefault(); e.stopImmediatePropagation(); swallowUntil = now() + 1500; clear('click'); return; }
    const o = winOf(e.target);
    if (!o) { setKey(null); return; }                                      // desktop or page outside any window
    if (o.gone) return;
    if (!(e.target.closest && e.target.closest('.mtl-g'))) front(o);
  }, true);
  for (const t of ['pointerup', 'mouseup', 'click', 'contextmenu', 'auxclick']) document.addEventListener(t, (e) => {
    if (now() < swallowUntil) { e.preventDefault(); e.stopImmediatePropagation(); if (t === 'click' || t === 'contextmenu') swallowUntil = 0; }
  }, true);
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- the Shortcut row (src window.swift keyRow, startRecording, record, keyDown). Keys as AppKit's virtual codes.
  const VK = { KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, KeyH: 4, KeyG: 5, KeyZ: 6, KeyX: 7, KeyC: 8, KeyV: 9, IntlBackslash: 10, KeyB: 11, KeyQ: 12, KeyW: 13, KeyE: 14, KeyR: 15, KeyY: 16, KeyT: 17,
    Digit1: 18, Digit2: 19, Digit3: 20, Digit4: 21, Digit6: 22, Digit5: 23, Equal: 24, Digit9: 25, Digit7: 26, Minus: 27, Digit8: 28, Digit0: 29, BracketRight: 30, KeyO: 31, KeyU: 32,
    BracketLeft: 33, KeyI: 34, KeyP: 35, Enter: 36, KeyL: 37, KeyJ: 38, Quote: 39, KeyK: 40, Semicolon: 41, Backslash: 42, Comma: 43, Slash: 44, KeyN: 45, KeyM: 46, Period: 47,
    Tab: 48, Space: 49, Backquote: 50, Backspace: 51, Escape: 53, F17: 64, F18: 79, F19: 80, F20: 90, F5: 96, F6: 97, F7: 98, F3: 99, F8: 100, F9: 101, F11: 103, F13: 105, F16: 106,
    F14: 107, F10: 109, F12: 111, F15: 113, Home: 115, PageUp: 116, Delete: 117, F4: 118, End: 119, F2: 120, PageDown: 121, F1: 122, ArrowLeft: 123, ArrowRight: 124, ArrowDown: 125, ArrowUp: 126 };
  const FK = { 122: 'F1', 120: 'F2', 99: 'F3', 118: 'F4', 96: 'F5', 97: 'F6', 98: 'F7', 100: 'F8', 101: 'F9', 109: 'F10', 103: 'F11', 111: 'F12', 105: 'F13', 107: 'F14', 113: 'F15', 106: 'F16', 64: 'F17', 79: 'F18', 80: 'F19', 90: 'F20' };
  const NK = { 123: '←', 124: '→', 125: '↓', 126: '↑', 115: '↖', 119: '↘', 116: '⇞', 121: '⇟', 117: '⌦', 51: '⌫', 36: '↩', 48: '⇥', 49: 'Space', 53: 'Esc' };
  const US = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', IntlBackslash: '§', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backquote: '`' };
  const CMD = 256, SHIFT = 512, OPT = 2048, CTRL = 4096;
  const carbon = (e) => (e.metaKey ? CMD : 0) | (e.shiftKey ? SHIFT : 0) | (e.altKey ? OPT : 0) | (e.ctrlKey ? CTRL : 0);
  const keyName = (vk) => {
    if (FK[vk] || NK[vk]) return FK[vk] || NK[vk];
    const code = Object.keys(VK).find((c) => VK[c] === vk) || '';
    if (/^Key[A-Z]$/.test(code)) return code[3]; if (/^Digit\d$/.test(code)) return code[5];
    return US[code] || '?';
  };
  const title = (s) => (s.mods & CTRL ? '⌃' : '') + (s.mods & OPT ? '⌥' : '') + (s.mods & SHIFT ? '⇧' : '') + (s.mods & CMD ? '⌘' : '') + keyName(s.key);
  let shortcut = { ...S.shortcutDefault }, recording = false;
  const refresh = () => { scT.textContent = recording ? 'Press a shortcut' : title(shortcut); scb.classList.toggle('uw-on', recording); scb.setAttribute('aria-label', 'Shortcut: ' + scT.textContent); };   // the name holds the text shown (WCAG 2.5.3)
  const startRecording = () => { recording = true; status.textContent = ''; refresh(); };
  function cancelRecording() { if (!recording) return; recording = false; status.textContent = ''; refresh(); }
  const takenByMacOS = (k, m) => S.macKeys.some(([a, b]) => a === k && b === m);
  const record = (k, m) => {
    if ((m & (CMD | OPT | CTRL)) === 0 && !FK[k]) { status.textContent = 'Needs ⌘, ⌥ or ⌃'; return; }
    if (takenByMacOS(k, m)) { status.textContent = 'Conflicts with macOS'; return; }
    shortcut = { key: k, mods: m }; recording = false; status.textContent = ''; refresh();
  };
  // the button: pressed look while the pointer is down inside it, the action on release inside (AppKit's button tracking)
  let scPress = null;
  const inside = (node, e) => { const r = node.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom; };
  scb.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || P.gone) return; e.preventDefault();
    scPress = e.pointerId; try { scb.setPointerCapture(e.pointerId); } catch (_) {}
    scb.classList.add('uw-down');
  });
  scb.addEventListener('pointermove', (e) => { if (scPress === e.pointerId) scb.classList.toggle('uw-down', inside(scb, e)); });
  const scEnd = (e, cancel) => {
    if (scPress !== e.pointerId) return; scPress = null; scb.classList.remove('uw-down');
    if (cancel || !inside(scb, e) || P.gone) return;
    if (recording) cancelRecording(); else startRecording();     // src keyButtonClicked
  };
  scb.addEventListener('pointerup', (e) => scEnd(e, false));
  scb.addEventListener('pointercancel', (e) => scEnd(e, true));
  scb.addEventListener('lostpointercapture', (e) => { if (scPress === e.pointerId) { scPress = null; scb.classList.remove('uw-down'); } });

  // keys: the hot key first (a Carbon hot key fires before any app hears it; while recording it is unregistered), then
  // Unwindow's window when it is key (src keyDown: Esc cancels a recording, else closes the window)
  document.addEventListener('keydown', (e) => {
    const vk = VK[e.code]; if (vk == null || e.repeat && !recording) return;
    const m = carbon(e);
    if (!recording && vk === shortcut.key && m === shortcut.mods) { e.preventDefault(); e.stopImmediatePropagation(); clear('key'); return; }
    if (key !== P || P.gone) return;
    if (recording) { e.preventDefault(); e.stopImmediatePropagation(); if (vk === 53 && m === 0) cancelRecording(); else record(vk, m); return; }
    if (menu) return;
    if (vk === 53 && m === 0) { e.preventDefault(); closeWin(P); }
  }, true);

  // ---------- the Minimize Button pop-up and its menu (his popup_menu; src clickRow: ten pairs, a separator, Off)
  const M = S.menu, items = [...S.clicks.map(([g, m]) => ({ t: g + ' + Click', m })), { sep: true }, { t: 'Off', m: '' }];
  const popTitle = (m) => (m ? S.clicks.find((c) => c[1] === m)[0] + ' + Click' : 'Off');
  const setMods = (m) => { clickMods = m; popT.textContent = popTitle(m); pop.setAttribute('aria-label', 'Minimize Button: ' + popT.textContent); room.dataset.mods = m || 'off'; };   // the name holds the text shown (WCAG 2.5.3)
  setMods(S.clickDefault);
  const veil = M.glass.c / 255;
  mount.style.setProperty('--uw-mglass', `blur(${M.glass.blur}px) saturate(${M.glass.sat}) brightness(${(M.glass.k / (1 - veil)).toFixed(4)})`);
  mount.style.setProperty('--uw-mveil', `rgba(255,255,255,${veil.toFixed(4)})`);
  let menu = null;
  const openMenu = (e) => {
    if (menu) { closeMenu(false); return; }
    const box = el('div', 'uw-menu', over); box.setAttribute('role', 'menu'); box.tabIndex = -1;
    let y = M.pad[0], sel = 0; const rows = [];
    for (const it of items) {
      if (it.sep) { px(el('div', 'uw-msep', box), { top: y + M.sepLine.y, left: M.sepLine.x0, width: M.w - M.sepLine.x0 - M.sepLine.x1 }); y += M.sep; continue; }
      const r = px(el('div', 'uw-mi', box), { top: y, height: M.row }); r.setAttribute('role', 'menuitemradio');
      const hl = px(el('div', 'uw-mhl', r), { left: M.hi.inset, right: M.hi.inset, borderRadius: M.hi.radius });
      const sp = text(r, it.t, { size: 13, colour: M.colour, inkL: M.textX, inkTop: M.textInkTop, ls: -0.08, dy: -1.55 });   // menu rows: his ink +7..+17.5 (inkcmp in Chromium)
      if (it.m === clickMods) { sel = y; r.setAttribute('aria-checked', 'true'); px(el('div', 'uw-mcheck', r), { left: M.check.x, width: M.check.w, height: M.row }); }
      rows.push({ it, r, hl, sp }); y += M.row;
    }
    const h = y + M.pad[1];
    // a menu stays on the screen, as on a Mac: moved up whole where the window's bottom would cut it (the 4 pt: not measured)
    const sr = stage.getBoundingClientRect(), fit = (innerHeight - sr.top) / K - h - 4;
    px(box, { left: P.x + PU.bezel[0] + M.dx, top: Math.max(4 - sr.top / K, Math.min(P.y + PU.frameTop - sel, fit)), width: M.w, height: h, borderRadius: M.radius }); box.style.zIndex = '100';
    const m = menu = { box, rows, hi: -1, t0: now(), moved: false, id: e && e.pointerId };
    m.setHi = (i) => { m.hi = i; rows.forEach((o, j) => o.r.classList.toggle('uw-hi', j === i)); };
    const rowAt = (ev) => { const n = document.elementFromPoint(ev.clientX, ev.clientY), r = n && n.closest && n.closest('.uw-mi'); return r && box.contains(r) ? rows.findIndex((o) => o.r === r) : -1; };
    m.move = (ev) => { if (menu !== m) return; m.setHi(rowAt(ev)); m.moved = true; };
    m.up = (ev) => { if (menu !== m) return; const i = rowAt(ev); if (i >= 0 && (m.moved || now() - m.t0 > 250)) choose(i); };
    box.addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse') m.move(ev); });
    box.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse' && menu === m) m.setHi(-1); });
    box.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); m.t0 = 0; m.setHi(rowAt(ev)); });
    box.addEventListener('pointerup', m.up);
    box.addEventListener('contextmenu', (ev) => ev.preventDefault());
    box.addEventListener('keydown', (ev) => {
      if (menu !== m) return; const n = rows.length;
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); closeMenu(false); }
      else if (ev.key === 'ArrowDown') { ev.preventDefault(); m.setHi((m.hi + 1) % n); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); m.setHi(m.hi < 0 ? n - 1 : (m.hi - 1 + n) % n); }
      else if ((ev.key === 'Enter' || ev.key === ' ') && m.hi >= 0) { ev.preventDefault(); choose(m.hi); }
    });
    m.doc = (ev) => { if (!box.contains(ev.target) && ev.target !== pop && !pop.contains(ev.target)) closeMenu(false); };
    later(0, () => { if (menu === m) { document.addEventListener('pointerdown', m.doc, true); box.focus({ preventScroll: true }); } });
    pop.classList.add('uw-down');
    if (e && e.pointerId != null) { try { pop.setPointerCapture(e.pointerId); } catch (_) {} }
  };
  // chosen: the row blinks (off 58, on 42), then the menu fades (183 ms); its highlight drops 42 ms into the fade (his)
  const choose = (i) => {
    const m = menu; if (!m || !m.rows[i]) return;
    const it = m.rows[i].it, row = m.rows[i], B = M.blink, F = M.fade, dur = F.t[F.t.length - 1], tot = B.off + B.on + dur;
    m.setHi(i); menu = null; detach(m);
    const k = (ms) => ms / tot;
    row.hl.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: k(B.off) }, { opacity: 1, offset: k(B.off) }, { opacity: 1, offset: k(B.off + B.on + B.hiDrop) }, { opacity: 0, offset: k(B.off + B.on + B.hiDrop) }, { opacity: 0, offset: 1 }], { duration: tot, fill: 'forwards' });
    row.sp.animate([{ color: grey(M.colour), offset: 0 }, { color: grey(M.colour), offset: k(B.off) }, { color: '#fff', offset: k(B.off) }, { color: '#fff', offset: k(B.off + B.on + B.hiDrop) }, { color: grey(M.colour), offset: k(B.off + B.on + B.hiDrop) }, { color: grey(M.colour), offset: 1 }], { duration: tot, fill: 'forwards' });
    m.box.animate(F.a.map((a, j) => ({ opacity: a, offset: F.t[j] / dur })), { duration: dur, delay: B.off + B.on, easing: 'linear', fill: 'forwards' }).finished.then(() => m.box.remove(), () => m.box.remove());
    later(B.off + B.on, () => setMods(it.m));
  };
  const detach = (m) => { document.removeEventListener('pointerdown', m.doc, true); pop.classList.remove('uw-down'); m.box.style.pointerEvents = 'none'; };
  function closeMenu(at) {
    const m = menu; if (!m) return; menu = null; detach(m);
    if (at) { m.box.remove(); return; }
    const F = M.fade, dur = F.t[F.t.length - 1];
    m.box.animate(F.a.map((a, j) => ({ opacity: a, offset: F.t[j] / dur })), { duration: dur, easing: 'linear', fill: 'forwards' }).finished.then(() => m.box.remove(), () => m.box.remove());
  }
  pop.addEventListener('pointerdown', (e) => { if (e.button !== 0 || P.gone) return; e.preventDefault(); openMenu(e); });
  pop.addEventListener('pointermove', (e) => { if (menu && e.pointerType === 'mouse' && pop.hasPointerCapture && pop.hasPointerCapture(e.pointerId)) menu.move(e); });
  pop.addEventListener('pointerup', (e) => { if (menu && pop.hasPointerCapture && pop.hasPointerCapture(e.pointerId)) { pop.releasePointerCapture(e.pointerId); menu.up(e); } });

  // ---------- the layout: dealt for the page as it stands. A page nobody has touched yet is dealt again when it is laid out
  // differently (same seed); a touched one keeps its windows, centred.
  const untouched = () => !clears && wins.every((w) => !w.gone);
  function layout() {
    const m = measure(), k = JSON.stringify(m.G);
    if (menu) closeMenu(true);
    if (!L || (k !== dealtKey && untouched())) {
      dealtKey = k; L = deal(seed0, m.G);
      buildStubs();
      P.x = L.panel[0]; P.y = L.panel[1]; px(P.el, { left: P.x, top: P.y });
      wins.push(P); order = wins.slice(); restack(); setKey(P);
    }
    place(m);
  }
  refresh();
  layout();
  addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(() => layout()).observe(main);
  let ready = false;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { ready = true; room.dataset.ready = '1'; });

  // for the checks (tools/check.mjs) and the shots
  window.unwindowLive = {
    get ready() { return ready; }, seed: seed0, deal, get L() { return L; }, wins, P, geometry: () => measure().G, get K() { return K; }, get clearing() { return clearing; }, get clears() { return clears; },
    get sinceClear() { return now() - clearAt; }, get key() { return key ? key.id : null; }, get order() { return order.map((o) => o.id); },
    get clickMods() { return clickMods; }, get shortcut() { return title(shortcut); }, get recording() { return recording; }, get status() { return status.textContent; },
    get menu() { return menu; }, clear, T, D,
  };
})();

// Unwindow live block, round 4 (Gemini 4 Neon, 2026-12-05; from round 3 by Opus 5.5). One function: Unwindow hides every
// window at once and leaves the bare desktop. The scene: a full-width cluttered pile of real app-sized empty macOS 27
// windows dealt anew on every load (deal() below, rules in uw-spec.js), spanning edge to edge and spilling slightly over
// the page margins and adjacent text so it gets in the way like a real desktop, with Unwindow's own window centred in front
// (floating above the stubs so clicking a large stub behind the centre brings it above every other stub and makes it key
// without burying Unwindow's controls). Shortcut and Minimize Button, lights, instant response and timings unchanged from
// round 3. Numbers: uw-spec.js; loaded after the shared traffic lights (MacTrafficLights).
(() => {
  'use strict';
  const S = window.UW_SPEC, TL = window.MacTrafficLights;
  const mount = document.querySelector('[data-unwindow-live]'); if (!mount || !S || !TL) return;
  const q = new URLSearchParams(location.search);
  const T = S.TIMING, W = S.win, D = S.deal, SC0 = S.scene;

  // ---------- the deal: real default macOS 27 app windows (uw-spec.js catalog) thrown across the full width in true macOS
  // pt, then scaled uniformly with Unwindow's 340 x 251 panel by one factor K. Seeded (mulberry32): ?seed=N repeats a load.
  const rng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function deal(seed, widthArg) {
    const R = rng(seed), rr = (a, b) => a + (b - a) * R(), ri = (a, b) => Math.floor(rr(a, b + 1));
    const vw0 = widthArg || document.documentElement.clientWidth || 1440;
    const WW = Math.max(SC0.minW, Math.min(SC0.maxW, Math.round(vw0 / SC0.scale))), HH = SC0.H;
    const px0 = Math.round((WW - W.w) / 2), py0 = Math.round((HH - W.h) / 2);   // Unwindow's window: the exact middle
    const panel = [px0, py0, W.w, W.h];
    const bleedR = D.bleedR;
    const nMin = WW >= 2500 ? 22 : WW >= 2000 ? 20 : WW >= 1500 ? 16 : 13, nMax = nMin + 4;
    const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    const lights = (r) => [r[0] + 9 - D.lightsPad, r[1] + 9 - D.lightsPad, 60 + 2 * D.lightsPad, 14 + 2 * D.lightsPad];
    const clipVis = (r) => {
      const x0 = Math.max(0, r[0]), y0 = Math.max(0, r[1]), x1 = Math.min(WW, r[0] + r[2]), y1 = Math.min(HH, r[1] + r[3]);
      return [x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)];
    };
    const above = (ws, i) => {
      const r = clipVis(ws[i]), out = [];
      for (const o of ws.slice(i + 1).concat([panel])) {
        const x0 = Math.max(r[0], o[0]), y0 = Math.max(r[1], o[1]), x1 = Math.min(r[0] + r[2], o[0] + o[2]), y1 = Math.min(r[1] + r[3], o[1] + o[3]);
        if (x1 > x0 && y1 > y0) out.push([x0, y0, x1, y1]);
      }
      return out;
    };
    const free = (ws, i) => {
      const r = clipVis(ws[i]), cut = above(ws, i);
      const xs = [...new Set([r[0], r[0] + r[2], ...cut.flatMap((c) => [c[0], c[2]])])].sort((a, b) => a - b);
      const ys = [...new Set([r[1], r[1] + r[3], ...cut.flatMap((c) => [c[1], c[3]])])].sort((a, b) => a - b);
      let a = 0;
      for (let u = 0; u < xs.length - 1; u++) for (let v = 0; v < ys.length - 1; v++) {
        const mx = (xs[u] + xs[u + 1]) / 2, my = (ys[v] + ys[v + 1]) / 2;
        if (!cut.some((c) => mx > c[0] && mx < c[2] && my > c[1] && my < c[3])) a += (xs[u + 1] - xs[u]) * (ys[v + 1] - ys[v]);
      }
      return a - 68 * 22;
    };
    const spot = (ws, i) => {
      const r = clipVis(ws[i]), cut = above(ws, i), [sw, sh] = D.spot, L = lights(ws[i]);
      for (let y = r[1]; y + sh <= r[1] + r[3]; y += 14) for (let x = r[0]; x + sw <= r[0] + r[2]; x += 14) {
        const q = [x, y, sw, sh]; if (hit(q, L)) continue;
        if (!cut.some((c) => x < c[2] && c[0] < x + sw && y < c[3] && c[1] < y + sh)) return true;
      }
      return false;
    };
    const okFree = (ws, i) => {
      const v = clipVis(ws[i]), f = free(ws, i);
      return f >= D.freeMin && f >= D.free * v[2] * v[3] && spot(ws, i);
    };
    const elig = S.catalog.filter(([, w]) => w <= WW * D.maxWRatio);
    // fallback pool of medium real apps (never repeat tiny Calculator on fallback)
    const fallbackElig = elig.filter(([app, w]) => app !== 'Calculator' && w <= 780);
    for (let attempt = 0; attempt < 200; attempt++) {
      const n = ri(nMin, nMax), cols = WW >= 1900 ? ri(5, 6) : 4, rows = ri(3, 4);
      const cells = []; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) cells.push([c, r]);
      for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      // Sample n real macOS 27 default app windows (at most 1 Calculator, at most 2 of any other app), loosely ordered
      // back-to-front by area with chaotic jitter
      const deck = [], counts = {};
      for (let k = 0; k < n; k++) {
        let pick = elig[0];
        for (let q = 0; q < 24; q++) {
          pick = elig[Math.floor(R() * elig.length)];
          const lim = pick[0] === 'Calculator' ? 1 : 2;
          if ((counts[pick[0]] || 0) < lim) break;
        }
        counts[pick[0]] = (counts[pick[0]] || 0) + 1;
        deck.push({ app: pick[0], w: pick[1], h: pick[2], score: pick[1] * pick[2] * rr(0.65, 1.45) });
      }
      deck.sort((a, b) => b.score - a.score);
      // Anchor four distinct early windows organically near L/R/T/B so the pile spans every edge without flat walls
      const anchors = {}, sides = ['L', 'R', 'T', 'B'], pool = Array.from({ length: Math.min(8, n) }, (_, i) => i);
      for (let i = sides.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [sides[i], sides[j]] = [sides[j], sides[i]]; }
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      sides.forEach((s, i) => { anchors[pool[i]] = s; });
      const ws = [], apps = [];
      for (let k = 0; k < n; k++) {
        const anc = anchors[k];
        for (let t = 0; t < D.tries; t++) {
          const item = t < D.tries - 20 ? deck[k] : fallbackElig[Math.floor(R() * fallbackElig.length)];
          const app = Array.isArray(item) ? item[0] : item.app;
          const w = Array.isArray(item) ? item[1] : item.w;
          const h = Array.isArray(item) ? item[2] : item.h;
          const xMax = Math.min(WW - 120, WW + bleedR - w), yMax = HH - h;
          if (xMax < 0 || yMax < 0) continue;
          const useCell = k < cells.length && t < Math.floor(D.tries / 2);
          const ux = useCell ? Math.min(1, Math.max(0, (cells[k][0] + rr(0, 1)) / cols)) : R();
          const vy = useCell ? Math.min(1, Math.max(0, (cells[k][1] + rr(0, 1)) / rows)) : R();
          let x = Math.round(ux * xMax), y = Math.round(vy * yMax);
          if (anc === 'L') x = Math.round(rr(0, 28));
          else if (anc === 'R') x = Math.round(Math.min(xMax, Math.max(0, WW - w + rr(-20, bleedR))));
          else if (anc === 'T') y = Math.round(rr(0, 28));
          else if (anc === 'B') y = Math.round(Math.max(0, HH - h - rr(0, 28)));
          const r = [x, y, w, h];
          if (hit(lights(r), panel)) continue;
          if (ws.some((o) => hit(r, lights(o)))) continue;
          const next = ws.concat([r]);
          if (!okFree(next, next.length - 1)) continue;
          let bad = false;
          for (let i = 0; i < ws.length; i++) if (hit(ws[i], r) && !okFree(next, i)) { bad = true; break; }
          if (bad) continue;
          ws.push(r); apps.push(app); break;
        }
      }
      if (ws.length < nMin) continue;
      const all = ws.concat([panel]);
      if (!ws.every((r, i) => all.some((o, j) => j !== i && hit(r, o)))) continue;                 // every stub overlaps another
      const e = D.edge;
      if (Math.min(...ws.map((r) => r[0])) > e || Math.max(...ws.map((r) => r[0] + r[2])) < WW - e
        || Math.min(...ws.map((r) => r[1])) > e || Math.max(...ws.map((r) => r[1] + r[3])) < HH - e) continue;   // spans all four edges
      return { W: WW, H: HH, spill: SC0.spill, nRange: [nMin, nMax], panel: [px0, py0], wins: ws.map((r, i) => [...r, apps[i]]), seed, attempt };
    }
    return null;
  }
  const seed0 = q.has('seed') ? (+q.get('seed') >>> 0) : ((crypto.getRandomValues(new Uint32Array(1))[0]) >>> 0);
  const L = deal(seed0); if (!L) return;
  const el = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
  const px = (e, o) => { for (const [k, v] of Object.entries(o)) e.style[k] = typeof v === 'number' ? v + 'px' : v; return e; };
  const grey = (v, a) => a == null ? `rgb(${v},${v},${v})` : `rgba(${v},${v},${v},${a})`;
  const touchOnly = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const onMac = /Mac/.test(navigator.platform || navigator.userAgent) && !touchOnly;
  const now = () => performance.now();

  // ---------- the room: full viewport width (overflow-x: clip), transparent so vertical spill overlaps lead text cleanly
  const room = el('div', 'uw-room', mount); if (!onMac) room.classList.add('uw-foreign');
  const stage = px(el('div', 'uw-stage', room), { width: L.W, height: L.H });
  stage.setAttribute('role', 'application'); stage.setAttribute('aria-label', 'Unwindow on a Mac desktop with ' + L.wins.length + ' windows'); room.dataset.seed = seed0;
  let K = SC0.scale;
  const layout = () => {
    const vw = document.documentElement.clientWidth;
    K = Math.min(SC0.scale, vw / L.W);
    const mr = mount.getBoundingClientRect();
    const flowH = (L.H - L.spill[0] - L.spill[1]) * K;
    px(room, { height: flowH, width: vw, left: -mr.left });
    const sl = (vw - L.W * K) / 2, st = -L.spill[0] * K;
    stage.style.transform = K < 1 ? `scale(${K})` : '';
    // the stage on whole device pixels (avoids blurring 0.5 and 1 pt lines)
    const d = devicePixelRatio || 1, r = room.getBoundingClientRect(), Y = r.top + scrollY, sn = (v) => Math.round(v * d) / d - v;
    px(stage, { left: sl + sn(r.left + sl), top: st + sn(Y + st) });
    if (menu) closeMenu(true);
  };

  // ---------- the windows. o = { id, kind, app, el, tl, x, y, w, h, gone: '' | 'closing' | 'closed' | 'minimized' | 'cleared' }
  const wins = [];
  const shadowOf = (o) => el('div', 'uw-sh', o.el);
  L.wins.forEach(([x, y, w, h, app], i) => {
    const o = { id: 's' + (i + 1), kind: 'stub', app, x, y, w, h, gone: '' };
    o.el = px(el('div', 'uw-w uw-stub', stage), { left: x, top: y, width: w, height: h });
    o.el.dataset.id = o.id; o.el.dataset.app = app;
    shadowOf(o);
    const body = el('div', 'uw-body', o.el), bar = el('div', 'uw-bar', body); el('div', 'uw-rim', body);
    o.tl = TL.create(bar, { close: () => closeWin(o), minimize: () => minimize(o), zoom: false, active: false, instant: true });
    wins.push(o);
  });
  // Unwindow's own window (src window.swift build(); the rows it keeps: uw-spec.js win)
  const P = { id: 'uw', kind: 'uw', app: 'UW', x: L.panel[0], y: L.panel[1], w: W.w, h: W.h, gone: '' };
  P.el = px(el('div', 'uw-w uw-panel', stage), { left: P.x, top: P.y, width: W.w, height: W.h });
  P.el.dataset.id = 'uw'; P.el.setAttribute('role', 'dialog'); P.el.setAttribute('aria-label', 'Unwindow');
  shadowOf(P);
  const pb = el('div', 'uw-body', P.el), pbar = el('div', 'uw-bar', pb);
  wins.push(P);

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
  let order = wins.slice(), key = P;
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
  restack(); setKey(P);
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
  const refresh = () => { scT.textContent = recording ? 'Press a shortcut' : title(shortcut); scb.classList.toggle('uw-on', recording); };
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
  const setMods = (m) => { clickMods = m; popT.textContent = popTitle(m); room.dataset.mods = m || 'off'; };
  setMods(S.clickDefault);
  const veil = M.glass.c / 255;
  room.style.setProperty('--uw-mglass', `blur(${M.glass.blur}px) saturate(${M.glass.sat}) brightness(${(M.glass.k / (1 - veil)).toFixed(4)})`);
  room.style.setProperty('--uw-mveil', `rgba(255,255,255,${veil.toFixed(4)})`);
  let menu = null;
  const openMenu = (e) => {
    if (menu) { closeMenu(false); return; }
    const box = el('div', 'uw-menu', stage); box.setAttribute('role', 'menu'); box.tabIndex = -1;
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
    px(box, { left: P.x + PU.bezel[0] + M.dx, top: P.y + PU.frameTop - sel, width: M.w, height: h, borderRadius: M.radius }); box.style.zIndex = '100';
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

  refresh();
  addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(() => layout()).observe(document.documentElement);
  layout();
  let ready = false;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { ready = true; room.dataset.ready = '1'; });

  // for the checks (tools/check.mjs) and the shots
  window.unwindowLive = {
    get ready() { return ready; }, seed: seed0, deal, L, wins, P, get K() { return K; }, get clearing() { return clearing; }, get clears() { return clears; },
    get sinceClear() { return now() - clearAt; }, get key() { return key ? key.id : null; }, get order() { return order.map((o) => o.id); },
    get clickMods() { return clickMods; }, get shortcut() { return title(shortcut); }, get recording() { return recording; }, get status() { return status.textContent; },
    get menu() { return menu; }, clear, T, D,
  };
})();

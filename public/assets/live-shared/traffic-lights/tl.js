// macOS 27 traffic lights for every live block (Opus 5.5, 2026-12-03). The source of every number: spec.md beside this
// file (in = AppKit's own layers read live in a clean macOS 27.2 test machine; hw = his recording lights-blue.mp4, 120 Hz,
// 2 px per pt). Pictures: tl.css + tl/*.png. Usage:
//   const tl = MacTrafficLights.create(titleBarEl, { close: () => …, minimize: false, zoom: false, active: true });
//   a function = the button works and calls it on release inside; false = drawn disabled (grey, presses, does nothing);
//   null / absent = not drawn. instant: true = the glyphs come in the frame the pointer enters the group and go in the frame
//   it leaves (no 0.30 s hold, no fade): a block's departure where a visitor sweeps across many windows (Unwindow round 3,
//   his word 2026-12-05 «туда-сюда вожу, а оно с задержкой»); default false = AppKit's measured timing. at: {x, y} = the close button's top-left in the title bar (default 9, 9: a titled window's
//   32 pt bar; a window with a toolbar measures its own, e.g. STT's 19, 19). tl.setActive(bool), tl.setEdited(bool).
// What it does, as AppKit does (spec §3-§6): the pointer over the group's frame (first to last button, 14 pt tall) fades
// every enabled button's glyph in at once; leaving it, they fade out 0.30 s later. A press grows the button to 16/14 on a
// spring, brightens it (color-dodge) while the pointer is inside its 14 pt square, and stretches it a little toward the
// pointer as it is dragged; release springs back; release inside an enabled button calls its function.
(() => {
  'use strict';
  const SPEC = {
    x: { close: 9, minimize: 32, zoom: 55 }, d: 14,                      // in §2: widget frames
    pressed: 16 / 14,                                                    // in §5: transform 1.142857 (frame -1,-1,16,16)
    scale: { w: 18.6, z: 0.40 },     // in §5: press and release, fitted (response 0.338 s, damping 0.40; rms 0.0007-0.0023)
    drag: { w: 17.5, z: 0.354 },     // in §5: the stretch toward the pointer (response 0.36 s, damping 0.354)
    // in §5: settled stretch g(d) (scale along the axis = 1 + g, across = 1 - g) and centre shift h(d) in pt, by the
    // pointer's offset d in pt from the button's centre along each axis; past 90 pt they go on by the last slope.
    g: [[0, 0], [2, 0.0001], [4, 0.0002], [6, 0.0004], [8, 0.0007], [10, 0.0011], [12, 0.0015], [15, 0.0022], [20, 0.0034], [30, 0.0056], [45, 0.0089], [60, 0.0123], [90, 0.0189]],
    h: [[0, 0], [2, 0.002], [4, 0.004], [6, 0.006], [8, 0.010], [10, 0.017], [12, 0.024], [15, 0.035], [20, 0.053], [30, 0.088], [45, 0.142], [60, 0.197], [90, 0.304]],
    // hw §4 (cross-checked with the zoomed review recording): the glyph layer's opacity per real frame, ms
    fadeIn: [100, [0, 0.21, 0.78, 0.87, 0.93, 0.96, 0.99, 1], [0, 0.08, 0.17, 0.33, 0.5, 0.67, 0.83, 1]],
    fadeOut: [117, [1, 0.87, 0.7, 0.32, 0.14, 0.06, 0.02, 0], [0, 0.145, 0.28, 0.43, 0.57, 0.71, 0.855, 1]],
    hideAfter: 300,                  // in §4: glyphs go 0.30 s after the pointer leaves the group (12 runs 301-318 ms)
  };
  const NAMES = ['close', 'minimize', 'zoom'];
  const LABEL = { close: 'Close', minimize: 'Minimize', zoom: 'Zoom' };
  const api = { SPEC, now: () => performance.now() };   // now: replaceable by a test clock

  const lerpT = (tab, d) => {
    const a = Math.abs(d), n = tab.length - 1;
    if (a >= tab[n][0]) { const s = (tab[n][1] - tab[n - 1][1]) / (tab[n][0] - tab[n - 1][0]); return tab[n][1] + s * (Math.min(a, 400) - tab[n][0]); }
    for (let i = 1; i <= n; i++) if (a <= tab[i][0]) { const [x0, y0] = tab[i - 1], [x1, y1] = tab[i]; return y0 + (y1 - y0) * (a - x0) / (x1 - x0); }
    return 0;
  };
  // An underdamped spring, solved in closed form from the moment its target last changed (seekable by the clock).
  class Spring {
    constructor(p, x) { this.w = p.w; this.z = p.z; this.x0 = x; this.v0 = 0; this.T = x; this.t0 = 0; }
    at(t) {
      const { w, z } = this, dt = Math.max(0, t - this.t0) / 1000, wd = w * Math.sqrt(1 - z * z), A = this.x0 - this.T, B = (this.v0 + z * w * A) / wd;
      const e = Math.exp(-z * w * dt), c = Math.cos(wd * dt), s = Math.sin(wd * dt);
      return [this.T + e * (A * c + B * s), e * ((B * wd - z * w * A) * c - (A * wd + z * w * B) * s)];
    }
    set(T, t) { if (T === this.T) return; const [x, v] = this.at(t); this.x0 = x; this.v0 = v; this.T = T; this.t0 = t; }
    done(t) { const [x, v] = this.at(t); return Math.abs(x - this.T) < 5e-4 && Math.abs(v) < 5e-3; }   // in §5: SwiftUI snaps to rest ≈ 0.8 s after a release
  }
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const fade = (node, [ms, vals, offs]) => node.animate(vals.map((o, i) => ({ opacity: o, offset: offs[i] })), { duration: ms, fill: 'forwards' });

  // Every picture decoded before it is needed: a light swapped to a not yet decoded background shows nothing for a frame
  // (seen in WebKit on the first activation).
  const keep = [];
  const preload = () => {
    if (keep.length) return;
    const css = [...document.styleSheets].find((x) => x.href && /\/tl\.css(\?|$)/.test(x.href)); if (!css) return;
    for (const n of ['close', 'minimize', 'zoom', 'inactive', 'close-x', 'minimize-minus', 'zoom-arrows', 'close-dot']) for (const v of ['', '-disc']) {
      if (v && ['close', 'minimize', 'zoom', 'inactive'].includes(n)) continue;
      const im = new Image(); im.src = new URL('tl/' + n + v + '.png', css.href).href; keep.push(im); im.decode?.().catch(() => {});
    }
  };
  api.create = (host, opts = {}) => {
    preload();
    const root = el('div', 'mtl', host), group = el('div', 'mtl-g', root);
    const shown = NAMES.filter((n) => opts[n] !== undefined && opts[n] !== null);
    const at = opts.at || { x: SPEC.x.close, y: 9 }, xs = shown.map((n) => SPEC.x[n] - SPEC.x.close + at.x);
    Object.assign(group.style, { left: Math.min(...xs) + 'px', top: at.y + 'px', width: Math.max(...xs) + SPEC.d - Math.min(...xs) + 'px' });
    const btns = shown.map((name) => {
      const b = el('button', 'mtl-b mtl-' + name, group); b.type = 'button'; b.style.left = SPEC.x[name] - SPEC.x.close + at.x - Math.min(...xs) + 'px';   // inside the group: its hover frame holds them
      b.setAttribute('aria-label', LABEL[name]);
      const on = typeof opts[name] === 'function'; if (!on) { b.classList.add('mtl-off'); b.setAttribute('aria-disabled', 'true'); }
      const s = el('span', 'mtl-s', b), base = el('span', 'mtl-base', s), hov = el('span', 'mtl-hov', s); el('span', 'mtl-dodge', s);
      return { name, b, s, base, hov, on, fn: opts[name], S: new Spring(SPEC.scale, 1), rx: new Spring(SPEC.drag, 0), cx: new Spring(SPEC.drag, 0), cy: new Spring(SPEC.drag, 0), ry: new Spring(SPEC.drag, 0) };
    });
    let hot = false, hideT = 0, raf = 0, press = null;
    const anims = [];
    const glyphs = (show) => {
      if (show === hot) return; hot = show;
      if (opts.instant) {
        for (const a of anims.splice(0)) a.cancel();
        const key = root.classList.contains('mtl-on');
        for (const o of btns) if (o.on) { o.hov.style.opacity = show ? '1' : ''; o.base.style.opacity = show && !key ? '0' : ''; }
        root.classList.toggle('mtl-hot', show); return;
      }
      for (const a of anims.splice(0)) { try { a.commitStyles(); } catch (_) {} a.cancel(); }   // commitStyles throws on a hidden (closed) window: then from the table's start
      const key = root.classList.contains('mtl-on');
      for (const o of btns) if (o.on) {
        const from = +getComputedStyle(o.hov).opacity, tab = show ? SPEC.fadeIn : SPEC.fadeOut;
        if (show ? from >= 1 : from <= 0) continue;
        anims.push(fade(o.hov, tab));
        // a background window: the grey light dissolves into the coloured one (the same swap, the same timing)
        if (!key) anims.push(fade(o.base, [tab[0], tab[1].map((v) => 1 - v), tab[2]]));
      }
      root.classList.toggle('mtl-hot', show);
    };
    const enter = () => { clearTimeout(hideT); glyphs(true); };
    const leave = () => { clearTimeout(hideT); if (opts.instant) { if (!press) glyphs(false); return; } hideT = setTimeout(() => { if (!press) glyphs(false); }, SPEC.hideAfter); };
    group.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') enter(); });
    group.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !press) leave(); });

    const frame = () => {
      raf = 0; const t = api.now(); let busy = false;
      for (const o of btns) {
        const [S] = o.S.at(t), [gx] = o.rx.at(t), [gy] = o.ry.at(t), [cx] = o.cx.at(t), [cy] = o.cy.at(t);
        const sx = S * (1 + gx - gy), sy = S * (1 + gy - gx);
        const still = [o.S, o.rx, o.ry, o.cx, o.cy].every((sp) => sp.done(t));
        // settled at rest: no transform at all (a resampled layer would soften the picture)
        o.s.style.transform = still && o.S.T === 1 ? '' : `translate(${cx.toFixed(4)}px,${cy.toFixed(4)}px) scale(${sx.toFixed(5)},${sy.toFixed(5)})`;
        if (!still) busy = true;
      }
      if (busy) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    // the pointer's offset from the button's centre in pt (the block may be scaled: k = drawn size / 14)
    const offs = (o, e) => { const r = o.b.getBoundingClientRect(), k = r.width / SPEC.d || 1; return [(e.clientX - (r.left + r.width / 2)) / k, (e.clientY - (r.top + r.height / 2)) / k]; };
    const inside = (dx, dy) => Math.abs(dx) <= SPEC.d / 2 && Math.abs(dy) <= SPEC.d / 2;
    const track = (o, e) => {
      const t = api.now(), [dx, dy] = offs(o, e);
      o.rx.set(lerpT(SPEC.g, dx), t); o.ry.set(lerpT(SPEC.g, dy), t);
      o.cx.set(Math.sign(dx) * lerpT(SPEC.h, dx), t); o.cy.set(Math.sign(dy) * lerpT(SPEC.h, dy), t);
      o.b.classList.toggle('mtl-lit', o.on && inside(dx, dy));
      kick(); return inside(dx, dy);
    };
    for (const o of btns) {
      o.b.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || press) return;
        e.preventDefault(); e.stopPropagation();
        try { o.b.setPointerCapture(e.pointerId); } catch (_) {}
        press = { o, id: e.pointerId, touch: e.pointerType !== 'mouse' };
        if (press.touch) enter();                          // a finger has no hover: the press is the hover
        o.S.set(SPEC.pressed, api.now()); track(o, e);
      });
      o.b.addEventListener('pointermove', (e) => { if (press && press.o === o && e.pointerId === press.id) track(o, e); });
      const end = (e, cancel) => {
        if (!press || press.o !== o || e.pointerId !== press.id) return;
        const t = api.now(), [dx, dy] = offs(o, e), hit = !cancel && inside(dx, dy), touch = press.touch; press = null;
        for (const sp of [o.rx, o.ry, o.cx, o.cy]) sp.set(0, t);
        o.S.set(1, t); o.b.classList.remove('mtl-lit'); kick();
        const r = group.getBoundingClientRect();
        if (touch || !(e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom)) leave();
        if (hit && o.on) o.fn();
      };
      o.b.addEventListener('pointerup', (e) => end(e, false));
      o.b.addEventListener('pointercancel', (e) => end(e, true));
      o.b.addEventListener('lostpointercapture', (e) => end(e, true));
      o.b.addEventListener('click', (e) => e.preventDefault());
      o.b.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    const ctl = {
      root, buttons: Object.fromEntries(btns.map((o) => [o.name, o.b])),
      setActive(v) { root.classList.toggle('mtl-on', !!v); for (const o of btns) if (!hot || v) o.base.style.opacity = ''; else if (opts.instant && o.on) o.base.style.opacity = '0'; for (const a of anims) if (a.effect.target.classList.contains('mtl-base')) a.cancel(); },
      setEdited(v) { root.classList.toggle('mtl-edited', !!v); },
      // drop every hover and press state at once (the window closed or went away)
      reset() {
        clearTimeout(hideT); press = null; hot = false; root.classList.remove('mtl-hot');
        for (const a of anims.splice(0)) a.cancel();
        const t = api.now();
        for (const o of btns) { o.hov.style.opacity = ''; o.base.style.opacity = ''; o.b.classList.remove('mtl-lit'); for (const sp of [o.S, o.rx, o.ry, o.cx, o.cy]) { sp.x0 = sp.T = sp === o.S ? 1 : 0; sp.v0 = 0; sp.t0 = t; } o.s.style.transform = ''; }
      },
      destroy() { ctl.reset(); root.remove(); },
    };
    ctl.setActive(opts.active !== false); ctl.setEdited(!!opts.edited);
    return ctl;
  };
  window.MacTrafficLights = api;
})();

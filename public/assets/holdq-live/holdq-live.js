// HoldQ live block, variants (Opus 5.5, night 2026-12-13). HoldQ's one function: ⌘Q quits the frontmost app only when
// held for a second; a shorter press quits nothing. Behaviour ported from ~/.local/share/holdq/main.swift (m): the sign
// shows in the frame of the press (one frame, no fade-in); the ring fills linearly in 1.0 s, counted from the press; at 1.0 s
// the app is told to quit and the sign fades 0.15 s ease-out with a full ring; let go earlier, the ring stays where it was
// drawn and the sign fades 0.3 s ease-in; a press during a fade starts again from an empty ring; nothing shows when the
// frontmost app has no Quit (Finder).
// Checked against macOS 27.2 in a test machine: ~/.local/share/live-blocks/holdq/vm-2026-12-13/spec.md (vm).
// All timing is WAAPI (seekable for frame tests). The keys stand in for the keyboard: a page cannot take ⌘Q.
(() => {
  'use strict';
  const HOLD = 1000, FADE_EARLY = 300, FADE_QUIT = 150;                     // m: holdTime, hide() durations (vm: confirmed)
  // vm: the arc on screen runs 0.016 of the circle ahead of the elapsed time (closed at ~985 ms), and a release at ~0.41 s
  // freezes it at 0.430-0.436, so 0.020-0.026 past the elapsed time; 0.022 here
  const LEAD = 0.016, FREEZE = 0.022;
  const W = 260, H = 168;                                                     // m: the panel
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; if (p) p.appendChild(e); return e; };

  class Sign {
    constructor(glass) {
      const s = this.s = el('div', 'hq-sign' + (glass ? ' glass' + (glass === true ? '' : ' ' + glass) : ''), document.body);
      s.setAttribute('aria-hidden', 'true');
      this.bg = el('div', 'hq-bg', s); this.gl = el('div', 'hq-gl', this.bg); this.rim = el('div', 'hq-rim', s);
      this.ic = el('img', 'hq-ic', s); this.ic.alt = ''; this.ic.decoding = 'sync';
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hq-rg'); svg.setAttribute('viewBox', '0 0 88 88');
      for (const c of ['hq-tr', 'hq-fl']) {
        const ci = document.createElementNS(NS, 'circle');
        ci.setAttribute('class', c); ci.setAttribute('cx', 44); ci.setAttribute('cy', 44); ci.setAttribute('r', 42);
        ci.setAttribute('pathLength', 1); ci.setAttribute('transform', 'rotate(-90 44 44)');   // twelve o'clock, clockwise
        svg.appendChild(ci);
      }
      s.appendChild(svg); this.fl = svg.lastChild;
      this.lb = el('div', 'hq-lb', s);
      // the fade runs on each part, not on the sign or the panel: an ancestor below opacity 1 would cut the glass off from
      // what lies under it (backdrop root, reference.md §3.2); the panel (the glass's clip) fades only when it has no glass.
      this.parts = [glass ? this.gl : this.bg, this.rim, this.ic, svg, this.lb];
    }
    // at: optional () => { cx, cy } in the viewport: the sign's centre where the block's own screen puts it
    place(k, at) {
      const vv = window.visualViewport, vw = document.documentElement.clientWidth, vh = vv ? vv.height : innerHeight;
      const c = at ? at() : { cx: vw / 2, cy: vh * 0.58 };                  // m: centred, centre at 0.42 of the screen from the bottom
      const x = c.cx - W * k / 2, y = c.cy - H * k / 2;
      this.s.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    }
    show(app, k, at) {
      if (this.fade) { this.fades.forEach((a) => a.cancel()); this.fade = null; }
      if (this.ring) { this.ring.cancel(); this.ring = null; }
      this.fl.style.strokeDashoffset = 1 - LEAD;
      if (this.ic.getAttribute('src') !== app.icon) this.ic.src = app.icon;
      this.lb.textContent = `Hold ⌘Q to quit ${app.name}`;
      this.place(k, at);
      this.s.classList.add('on');
      // vm: in the first frame a short dash at twelve o'clock (0-0.05); linear; closed from ~985 ms, the quit at 1000 ms
      this.ring = this.fl.animate([{ strokeDashoffset: 1 - LEAD }, { strokeDashoffset: 0, offset: 1 - LEAD }, { strokeDashoffset: 0 }],
        { duration: HOLD, easing: 'linear', fill: 'forwards' });
      return this.ring;
    }
    hide(quit) {
      const r = this.ring; if (!r) return;
      const p = quit ? 1 : Math.min((r.currentTime || 0) / HOLD + FREEZE, 0.99);
      this.at0 = r.currentTime || 0; r.cancel(); this.ring = null;   // at0: for the checks
      this.fl.style.strokeDashoffset = 1 - p;
      const t = { duration: quit ? FADE_QUIT : FADE_EARLY, easing: quit ? 'ease-out' : 'ease-in', fill: 'forwards' };   // m: easeOut / easeIn
      const fs = this.fades = this.parts.map((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], t)), f = this.fade = fs[0];
      f.onfinish = () => { if (this.fade === f) { this.s.classList.remove('on'); fs.forEach((a) => a.cancel()); this.fade = null; } };
      this.stopped = p;
    }
  }

  function keys(host) {
    const k = el('div', 'hq-keys', host,
      '<div class="hq-k c"><span class="lg s">⌘</span><span class="lg w">command</span></div><div class="hq-k q"><span class="lg">Q</span></div>');
    k.tabIndex = 0; k.setAttribute('role', 'button'); k.setAttribute('aria-label', 'Command Q: hold to quit');
    return k;
  }

  // opts: { host: where the keys go, target(): { name, icon, quit() } or null (no app with a Quit in front), k(): scale, glass }
  function create(o) {
    const sign = new Sign(o.glass), kb = o.keys || keys(o.host);
    const st = { down: false, holding: false, presses: 0, quits: 0, sign, kb, last: null };
    const preload = (o.icons || []).map((u) => { const i = new Image(); i.src = u; return i; });
    const press = () => {
      if (st.holding) return;
      const app = o.target(); st.last = app ? app.name : null; if (!app) return;
      st.holding = true; st.presses++;
      const ring = sign.show(app, o.k ? o.k() : 1, o.at);
      ring.onfinish = () => { if (sign.ring !== ring || !st.holding) return; st.holding = false; sign.hide(true); st.quits++;
        requestAnimationFrame(() => app.quit());   // vm: the app's window goes in one frame, 0-38 ms after the quit
      };
    };
    const release = () => { if (!st.holding) return; st.holding = false; sign.hide(false); };
    const down = () => { if (st.down) return; st.down = true; kb.classList.add('down'); press(); };
    const up = () => { if (!st.down) return; st.down = false; kb.classList.remove('down'); release(); };
    let pid = null;
    kb.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || pid !== null) return;
      e.preventDefault(); e.stopPropagation(); pid = e.pointerId;
      try { kb.setPointerCapture(pid); } catch (_) {}
      down();
    });
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; up(); };
    kb.addEventListener('pointerup', end); kb.addEventListener('pointercancel', end); kb.addEventListener('lostpointercapture', end);
    kb.addEventListener('contextmenu', (e) => e.preventDefault());
    // iOS takes a held finger for its own callout or text loupe unless touchstart is cancelled (reference.md §3.6)
    kb.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    kb.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) down(); } });
    kb.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); up(); } });
    kb.addEventListener('blur', () => { if (pid === null) up(); });
    addEventListener('blur', () => { pid = null; up(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { pid = null; up(); } });
    const replace = () => { if (sign.s.classList.contains('on')) sign.place(o.k ? o.k() : 1, o.at); };
    addEventListener('resize', replace); addEventListener('scroll', replace, { passive: true });
    st.preload = preload;
    return st;
  }
  window.HoldQLive = { create, HOLD, FADE_EARLY, FADE_QUIT };
})();

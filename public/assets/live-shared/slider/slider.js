// macOS 27 slider (NSSlider with the Liquid Glass knob) for every live block (Opus 5.5, 2026-12-05). The source of every number:
// spec.json beside this file (embedded below by tools/sync.py; spec.md says where each number comes from). Pictures: sl/*.png,
// AppKit's own frames of the knob (white pill -> lens), the plain slider keyed out. Usage:
//   const s = MacSlider.create(parentEl, { size: 'regular' | 'small', width: 140, min: 0.6, max: 3.5, value: 1, step: 0.1,
//     onInput: (v) => …, onChange: (v) => …, onPress: () => … });
//   s.el is the slider (position it: left/top in the parent's pt; it is SPEC[size].knob[1] pt tall); s.set(v) moves the knob
//   without motion (not while pressed); s.value; s.pressed; s.state() for tests. step: the value is rounded and the knob stands
//   at the rounded value (TTS's speedChanged sets the rounded doubleValue back, window.swift:703-704); no step = continuous.
// What it does, as AppKit does: a press on the knob grabs it (it follows the pointer, offset kept); a press on the track sends
// the knob to the pointer on a critically damped spring (jump), then it follows; while pressed the knob morphs into the glass
// lens on a critically damped spring (morph) and back on release, from wherever it is; the lens squashes and stretches as it
// speeds up and slows down (jelly). All motion runs in one rAF loop that stops when everything rests (seekable with a faked
// clock). The morph's frames are AppKit's at 60 Hz; between two of them the next one is blended in, so a 120 Hz screen gets the
// in-between steps his Mac shows (his recording 2026-12-05 renders the morph at 120 Hz).
(() => {
  'use strict';
  // SPEC (tools/sync.py from spec.json)
  const SPEC = {"regular":{"knob":[20,16],"track":6,"hit":22,"lens":[26,22],"sprite":{"file":"knob-regular-","w":36,"h":34,"cx":18,"cy":14,"sets":{"min":{"frames":20,"press":[1,10],"release":[11,19],"white":[255.0,255.0,240.4,204.6,164.7,129.3,102.6,83.7,70.7,62.6,58.3,67.6,92.9,126.3,161.4,192.6,217.1,235.8,247.9,255.0]},"mid":{"frames":22,"press":[1,10],"release":[11,21],"white":[255.0,255.0,242.7,212.3,178.6,148.8,126.5,111.0,100.2,93.7,90.2,89.8,88.8,96.0,117.1,145.4,175.3,201.9,222.8,238.7,249.0,255.0]},"max":{"frames":22,"press":[1,10],"release":[11,21],"white":[255.0,255.0,245.3,220.9,194.4,171.2,154.1,142.4,134.3,129.4,126.9,126.0,124.0,128.7,145.0,167.3,191.2,212.5,229.2,242.0,250.4,255.0]}}}},"small":{"knob":[18,14],"track":4,"hit":20,"lens":[23.5,19],"sprite":{"file":"knob-small-","w":34,"h":30,"cx":17,"cy":13,"sets":{"min":{"frames":20,"press":[1,10],"release":[11,19],"white":[255.0,255.0,243.0,211.0,181.0,148.0,133.0,114.0,98.0,96.0,92.0,95.0,124.0,145.0,178.0,200.0,222.0,239.0,249.0,255.0]},"mid":{"frames":20,"press":[1,10],"release":[11,19],"white":[255.0,255.0,247.3,227.0,205.3,186.0,172.0,161.7,155.0,151.0,149.3,153.3,166.7,184.3,203.7,220.3,233.7,244.3,251.0,255.0]},"max":{"frames":20,"press":[1,10],"release":[11,19],"white":[255.0,255.0,247.3,227.0,205.3,186.0,172.0,161.7,155.0,151.0,149.3,153.3,166.7,184.3,203.7,220.3,233.7,244.3,251.0,255.0]}}}},"morph":{"omega":35.5},"jump":{"omega":20.5},"jelly":{"omega":9.67,"zeta":0.294,"gain":2.11,"tau":0.06}};
  // /SPEC
  const BASE = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  const url = (p) => new URL(p, BASE).href;
  const loaded = {};
  const preload = (size) => (loaded[size] ||= Promise.all(['min', 'mid', 'max'].map((k) => {
    const im = new Image(); im.src = url('sl/' + SPEC[size].sprite.file + k + '.png'); return im.decode ? im.decode() : Promise.resolve();
  })));
  const el = (c, p) => { const e = document.createElement('div'); e.className = c; if (p) p.appendChild(e); return e; };

  // per set: the frames of the press (p rising) and of the release (p falling), each with its p from the knob's whiteness
  function tables(set) {
    const w = set.white, g = w[set.press[1]], p = (i) => Math.max(0, Math.min(1, (255 - w[i]) / (255 - g)));
    const up = [[0, 0]], down = [[set.press[1], 1]];
    for (let i = set.press[0]; i <= set.press[1]; i++) if (p(i) > up[up.length - 1][1] + 1e-3) up.push([i, p(i)]);
    up[up.length - 1] = [set.press[1], 1];
    for (let i = set.release[0]; i <= set.release[1]; i++) if (p(i) < down[down.length - 1][1] - 1e-3) down.push([i, p(i)]);
    if (down[down.length - 1][1] > 0) down.push([0, 0]); else down[down.length - 1] = [0, 0];
    return { up, down };
  }

  class Slider {
    constructor(parent, o) {
      this.o = o; this.size = o.size === 'small' ? 'small' : 'regular'; const S = this.S = SPEC[this.size];
      this.W = o.width; this.min = o.min ?? 0; this.max = o.max ?? 1; this.step = o.step || 0;
      this.kw = S.knob[0]; this.kh = S.knob[1];
      this.T = {}; for (const k of ['min', 'mid', 'max']) this.T[k] = tables(S.sprite.sets[k]);
      const e = this.el = el('msl msl-' + this.size, parent); e.style.width = this.W + 'px'; e.style.height = this.kh + 'px';
      e.setAttribute('role', 'slider'); if (o.label) e.setAttribute('aria-label', o.label);
      el('msl-tr', e); this.fi = el('msl-fi', e); this.kn = el('msl-kn', e);
      this.la = el('msl-l', e); this.lb = el('msl-l', e);
      for (const l of [this.la, this.lb]) { l.style.width = S.sprite.w + 'px'; l.style.height = S.sprite.h + 'px'; l.style.top = this.kh / 2 - S.sprite.cy + 'px'; l.style.transformOrigin = `${S.sprite.cx}px ${S.sprite.cy}px`; }
      const hit = el('msl-hit', e); hit.style.height = S.hit + 'px'; hit.style.marginTop = -S.hit / 2 + 'px';
      this.value = this.round(o.value ?? this.min); this.x = this.tx = this.xOf(this.value);
      this.p = 0; this.pv = 0; this.pressed = false; this.mode = 'direct';
      this.sp = 0; this.s = 0; this.sv = 0; this.xv = 0; this.raf = 0; this.last = 0;
      preload(this.size).then(() => { this.ready = true; e.classList.add('msl-ready'); this.draw(); }, () => {});
      e.addEventListener('pointerdown', (ev) => this.down(ev));
      e.addEventListener('contextmenu', (ev) => ev.preventDefault());
      this.draw();
    }
    round(v) {
      v = Math.max(this.min, Math.min(this.max, v));
      if (this.step) v = Math.round((this.min + Math.round((v - this.min) / this.step) * this.step) * 1e6) / 1e6;
      return Math.max(this.min, Math.min(this.max, v));
    }
    f(v) { return this.max > this.min ? (v - this.min) / (this.max - this.min) : 0; }
    xOf(v) { return this.kw / 2 + this.f(v) * (this.W - this.kw); }
    vOf(x) { return this.min + Math.max(0, Math.min(1, (x - this.kw / 2) / (this.W - this.kw))) * (this.max - this.min); }
    // a value from the host (playback moving a scrubber): the knob stands there at once; while it still travels to a track press
    // the travel's end moves instead; ignored while pressed (the visitor holds it)
    set(v) { if (this.pressed) return; this.value = this.round(v); this.tx = this.xOf(this.value); if (this.mode === 'jump') { this.kick(); return; } this.x = this.xl = this.tx; this.draw(); }
    pt(ev) { const r = this.el.getBoundingClientRect(), k = r.width / this.W || 1; return (ev.clientX - r.left) / k; }
    down(ev) {
      if (ev.button) return; ev.preventDefault(); ev.stopPropagation();
      const id = ev.pointerId; try { this.el.setPointerCapture(id); } catch (_) {}
      const x = this.pt(ev); this.pressed = true; this.el.classList.add('msl-press');
      if (Math.abs(x - this.x) <= this.kw / 2) { this.grab = x - this.x; this.mode = 'direct'; }     // on the knob: grabbed where it was hit
      else { this.grab = 0; this.mode = 'jump'; this.xv = this.xv || 0; this.move(x); }                // on the track: the knob travels there
      this.o.onPress && this.o.onPress();
      const mv = (e2) => { if (e2.pointerId === id) this.move(this.pt(e2)); };
      const up = (e2) => {
        if (e2.pointerId !== id) return;
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        this.pressed = false; this.el.classList.remove('msl-press'); this.kick(); this.o.onChange && this.o.onChange(this.value);
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
      this.kick();
    }
    move(x) {
      if (!this.raf) this.xl = this.x;   // the loop rests: this move's speed counts from here
      const v = this.round(this.vOf(x - this.grab)); this.tx = this.xOf(v);
      if (this.mode === 'direct') this.x = this.tx;
      if (v !== this.value) { this.value = v; this.o.onInput && this.o.onInput(v); }
      this.kick();
    }
    kick() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.tick(t)); } }   // the first step counts from now
    tick(ts) {
      this.raf = 0; const dt = Math.min(0.05, Math.max(0, (ts - this.last) / 1000)); this.last = ts;
      const S = SPEC, x0 = this.xl ?? this.x, n = Math.max(1, Math.round(dt / 0.001)), h = dt / n;
      for (let i = 0; i < n; i++) {
        // morph: critically damped toward 1 while pressed, 0 after
        const pt = this.pressed ? 1 : 0, om = S.morph.omega; this.pv += (om * om * (pt - this.p) - 2 * om * this.pv) * h; this.p += this.pv * h;
        // jump: critically damped toward the pointer's place
        if (this.mode === 'jump') { const oj = S.jump.omega; this.xv += (oj * oj * (this.tx - this.x) - 2 * oj * this.xv) * h; this.x += this.xv * h; }
      }
      if (this.mode === 'jump' && Math.abs(this.tx - this.x) < 0.25 && Math.abs(this.xv) < 8) { this.x = this.tx; this.mode = 'direct'; this.xv = 0; }
      if (this.mode !== 'jump') this.x = this.tx;
      // jelly: the knob's speed, smoothed, and its change drive the lens's squash and stretch
      const J = S.jelly, vel = dt > 0 ? Math.abs(this.x - x0) / dt : 0, sp0 = this.sp;
      this.sp += (vel - this.sp) * (1 - Math.exp(-dt / J.tau)); const acc = dt > 0 ? (this.sp - sp0) / dt : 0;
      for (let i = 0; i < n; i++) { this.sv += (J.omega * J.omega * (J.gain * acc / 1e5 - this.s) - 2 * J.zeta * J.omega * this.sv) * h; this.s += this.sv * h; }
      // settled within 0.2 % of the morph (half a grey level of the whiteness): stand still
      if (this.p < 2e-3 && !this.pressed && Math.abs(this.pv) < 0.05) { this.p = 0; this.pv = 0; }
      if (this.p > 1 - 2e-3 && this.pressed && Math.abs(this.pv) < 0.05) { this.p = 1; this.pv = 0; }
      // the jelly shows only through the lens (scale 1 + s p): once the knob is a white pill again it has nothing to move
      const rest = !this.pressed && this.p === 0 && this.mode === 'direct';
      if (rest) { this.s = this.sv = this.sp = 0; }
      this.xl = this.x; this.draw();
      if (!rest && !(this.pressed && this.p === 1 && this.mode === 'direct' && Math.abs(this.s) < 1e-4 && Math.abs(this.sv) < 1e-3 && this.sp < 0.5)) this.kick();
    }
    // which of AppKit's three films: the knob at the track's start, at its end, or anywhere between
    setName() { const f = this.f(this.vOf(this.x)); return f <= 0.0005 ? 'min' : f >= 0.9995 ? 'max' : 'mid'; }
    // the two frames around p and the weight of the second: rising p takes the press's frames, falling p the release's
    frames() {
      const t = this.T[this.setName()], list = this.pv >= 0 && (this.pressed || this.p === 1) ? t.up : t.down, p = this.p;
      if (list === t.up) { for (let i = 1; i < list.length; i++) if (p <= list[i][1]) { const a = list[i - 1], b = list[i]; return [a[0], b[0], (p - a[1]) / (b[1] - a[1] || 1)]; } return [list[list.length - 1][0], list[list.length - 1][0], 0]; }
      for (let i = 1; i < list.length; i++) if (p >= list[i][1]) { const a = list[i - 1], b = list[i]; return [a[0], b[0], (a[1] - p) / (a[1] - b[1] || 1)]; }
      return [0, 0, 0];
    }
    draw() {
      const S = this.S, x = this.x;
      this.fi.style.width = Math.max(0, x) + 'px'; this.kn.style.left = x - this.kw / 2 + 'px';
      this.el.setAttribute('aria-valuenow', String(this.value));
      if (!this.ready) return;
      const name = this.setName(), file = url('sl/' + S.sprite.file + name + '.png'), set = S.sprite.sets[name];
      let [a, b, w] = this.frames(); if (w > 0.999) { a = b; w = 0; } else if (w < 0.001) { b = a; w = 0; }
      const sw = S.sprite.w, sx = 1 + this.s * this.p, tr = `scale(${sx},${1 / sx})`;
      for (const [l, i, op] of [[this.la, a, 1], [this.lb, b, w]]) {
        if (l.dataset.set !== name) { l.dataset.set = name; l.style.backgroundImage = `url("${file}")`; l.style.backgroundSize = `${set.frames * sw}px ${S.sprite.h}px`; }
        l.style.left = x - S.sprite.cx + 'px'; l.style.backgroundPosition = `${-i * sw}px 0`; l.style.opacity = String(op); l.style.transform = tr;
        l.dataset.frame = String(i);
      }
      this.fa = a; this.fb = b; this.fw = w;
    }
    state() { return { value: this.value, x: this.x, p: this.p, pressed: this.pressed, mode: this.mode, s: this.s, set: this.setName(), frame: this.fa, next: this.fb, blend: this.fw, ready: !!this.ready }; }
  }
  window.MacSlider = { SPEC, create: (parent, o) => new Slider(parent, o), preload };
})();

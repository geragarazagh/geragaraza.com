// Variant 3 (his pick 2026-12-13 ~04:30: «окно безымянное как в анвиндоу только тут оно одно а не десять»; the keys «норм»).
// One empty, untitled macOS 27 window drawn exactly as Unwindow's stub windows (uw-spec.js `stub`: title bar 32 fill 49 with a
// 0.5 pt line 56, content 41, 1 pt rim white 0.10, corner 16, the measured key-window shadow), at TTS's real default size
// 552 x 420 (uw-spec.js catalog, measured on clean macOS 27.2), the frontmost app's key window; under it the two keys drawn
// from his photos of his MacBook Pro (holdq-live.css, «variant 3»). The app is nameless, just «Window» (his answer 05:30:
// «HoldQ закрывает окно»): the sign reads HoldQ's «Hold ⌘Q to quit <name>» with name Window, and its icon is the empty dark
// macOS app-icon plate (a/window-icon.png: an .icon with fill automatic and no groups, icon/Window.icon, compiled by actool
// into a stub app and drawn by AppKit in the dark appearance by tools/icon.swift, as the night drew TTS's). The app, like
// TTS (tts-app/app.swift:57), ends with its last window, so the red light ends it as a quit does (the night's TTS logic kept).
// Lights as on Unwindow's stubs: red closes (the stub's measured close), yellow hides the window in one frame at the release
// (Unwindow's departure: no Dock is drawn), green drawn disabled. Hover timing is AppKit's own (Unwindow's `instant` was its
// departure for sweeping across many windows; one window does not need it).
// However the window goes (a quit, red, yellow), it is back by itself 2 s later (Unwindow's T.back), with the measured
// order-in (uw-spec.js TIMING.orderIn). While the app is gone, Finder is in front: a hold shows nothing.
// One Mac, one scale: k = the column's width over the window's (≤ 1); the window, the sign and the keys all at k.
(() => {
  const W = 552, H = 420, BACK = 2000;
  const ORDER_IN = { t: [0, 16.7, 33.3, 50, 66.7, 83.3, 100, 116.7, 166.7], s: [0.980, 0.988, 0.993, 0.995, 0.998, 1.0, 1.002, 1.003, 1.0] };   // uw-spec.js
  const CLOSE = { t: [0, 7, 13, 16, 24, 31, 35, 46, 52, 57, 63, 66, 79, 83, 90, 96, 101, 110],                                            // uw-spec.js stubClose
    a: [1, 0.976, 0.878, 0.805, 0.683, 0.56, 0.513, 0.342, 0.293, 0.244, 0.195, 0.171, 0.098, 0.074, 0.049, 0.026, 0.024, 0], k: 0.029 };
  const KEY = { h: 77.5, under: 36 };   // sizes in holdq-live.css («variant 3»); under: the window's bottom to the keys' top (layout)
  const el = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; if (p) p.appendChild(e); return e; };

  const go = () => {
    const host = document.querySelector('[data-holdq-live="3"]'); if (!host || !window.HoldQLive || !window.MacTrafficLights) return;
    const scene = el('div', 'hq3-scene', host), stage = el('div', 'hq3-stage', scene);   // stage: the Mac at 1 CSS px = 1 pt, scaled by k
    const win = el('div', 'hq3-w', stage); win.setAttribute('aria-label', 'An app window');
    el('div', 'hq3-sh', win);
    const body = el('div', 'hq3-body', win), bar = el('div', 'hq3-bar', body); el('div', 'hq3-rim', body);
    const kb = el('div', 'hq-keys hq3-keys', stage,
      '<div class="hq-k c"><span class="lg s">⌘</span><span class="lg w">command</span></div>' +
      '<div class="hq-k q"><span class="lg l">Q</span></div>');   // Q alone: the block is for everyone, not his layout (his answer 05:30)
    kb.tabIndex = 0; kb.setAttribute('role', 'button'); kb.setAttribute('aria-label', 'Command Q: hold to quit');
    // The one cue that the drawn keys are the control (his word 06:02, «выкладывать»): a real ⌘Q goes to the browser's own menu
    // and quits Safari whole before any page sees it (Windows has no such shortcut). Page text in the site's own small style,
    // under the scene: not a macOS element, so no hover glow and no pointing hand on the keys (skill live-blocks: never
    // cursor: pointer; a physical key has no hover); the keys answer a press with their pressed look.
    const note = el('p', 'small hq3-note', host);
    note.textContent = 'Hold the keys above with the pointer or a finger: a real ⌘Q would quit the browser.';

    const app = { k: 1, win, hidden: false, closing: false, gone: '', quits: 0 };
    let backT = 0;
    const comeBack = () => { clearTimeout(backT); backT = setTimeout(() => {
      app.hidden = false; app.closing = false; app.gone = ''; win.classList.remove('hq3-gone');
      for (const a of win.getAnimations()) a.cancel();
      const d = ORDER_IN.t[ORDER_IN.t.length - 1];
      win.animate(ORDER_IN.s.map((s, i) => ({ transform: `scale(${s})`, offset: ORDER_IN.t[i] / d })), { duration: d, easing: 'linear' });
    }, BACK); };
    // why: 'quit' (HoldQ's full hold), 'closed' (red: TTS ends with its last window), 'minimized' (yellow: TTS stays in front)
    const hide = (why) => {
      for (const a of win.getAnimations()) a.cancel();
      win.classList.add('hq3-gone'); tl.reset(); app.gone = why;
      if (why !== 'minimized') app.hidden = true;
      comeBack();
    };
    app.quit = () => { app.quits++; hide('quit'); };
    app.close = () => {
      if (app.hidden || app.closing || app.gone) return;
      app.closing = true; app.hidden = true;   // TTS terminates after its last window closes: no Quit in front from here
      const d = CLOSE.t[CLOSE.t.length - 1];
      win.animate(CLOSE.t.map((t, i) => ({ opacity: CLOSE.a[i], transform: `scale(${1 - CLOSE.k * (1 - CLOSE.a[i])})`, offset: t / d })), { duration: d, easing: 'linear', fill: 'forwards' })
        .finished.then(() => { if (app.closing) { app.closing = false; hide('closed'); } }, () => {});
    };
    app.minimize = () => { if (app.hidden || app.gone) return; hide('minimized'); };
    const tl = window.MacTrafficLights.create(bar, { close: () => app.close(), minimize: () => app.minimize(), zoom: false, active: true });

    const fit = () => {
      const k = app.k = Math.min(1, (host.clientWidth || W) / W);
      scene.style.width = W * k + 'px'; scene.style.height = (H + KEY.under + KEY.h) * k + 'px';
      stage.style.transform = k < 1 ? `scale(${k})` : '';
    };
    fit(); addEventListener('resize', fit);
    if (window.ResizeObserver) { let raf = 0; new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }).observe(host); }

    const icon = '/assets/holdq-live/a/window-icon.png';
    // his screen (1728 x 1117 pt) with the window centred: the sign's centre 0.42 of 1117 from the bottom = 299.4 pt below the
    // window's top, on its middle line (inside the content, never on the keys)
    const at = () => { const r = win.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + (1117 * 0.58 - (1117 - H) / 2) * app.k }; };
    window.hqWin = app;
    window.hqLive = window.HoldQLive.create({ host, keys: kb, k: () => app.k, at, glass: true, icons: [icon],
      target: () => (app.hidden ? null : { name: 'Window', icon, quit: () => app.quit() }) });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(go)); else setTimeout(go);
})();

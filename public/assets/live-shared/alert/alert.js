// macOS 27 NSAlert as a sheet (Dark Mode, Liquid Glass) for every live block. Gemini, 2026-12-05; the motion, the host's
// dimming and the icon preload by Opus 5.5 the same day, measured in the clean macOS 27 test machine (Herman's review
// 2026-12-05b). Numbers and their sources: ~/.local/share/live-blocks/shared/alert/spec.md («spec §N»); nothing here is restated
// without its section.
// Usage:
//   window.MacAlert.preload(iconURL)        // at the block's start, so the icon is decoded before the first alert
//   window.MacAlert.show({ host, icon, title, body, cancelLabel: 'Cancel', actionLabel: 'Download',
//     destructive: false, stacked: false, onAction: () => {}, onCancel: () => {} });
//   window.MacAlert.close();                // animated dismissal; MacAlert.isOpen() is false from its first frame
(() => {
  'use strict';

  // spec §8 (three opens and three closes filmed in the test machine, pooled; times from the first frame of the opacity):
  // open: the panel's opacity 0 -> 1 linearly in 133.5 ms; its scale by the measured table (the Download pill's centre against
  // the panel's centre): 0.892 (extrapolated from its first two readable frames) -> 1.0225 at 157 ms -> 1 at 240 ms; the host
  // dims 0.25 s «ease» (AppKit's own CABasicAnimation). close: opacity and scale (1 -> 0.892) follow the pooled close table
  // over 297 ms; the host undims 0.25 s «ease».
  const SPEC = {
    fadeIn: 133.5, s0: 0.892, grow: 240,
    growT: [0, 40, 57, 74, 90, 107, 124, 140, 157, 174, 190, 207, 240],
    growS: [0.892, 0.906, 0.912, 0.924, 0.935, 0.953, 0.970, 1.001, 1.0225, 1.015, 1.0085, 1.0055, 1],
    out: 297, outT: [0, 0.122, 0.178, 0.234, 0.29, 0.347, 0.402, 0.458, 0.515, 0.571, 0.627, 0.684, 0.739, 0.795, 0.852, 0.906, 0.963, 1],
    outV: [1, 0.911, 0.868, 0.828, 0.776, 0.725, 0.674, 0.62, 0.565, 0.509, 0.444, 0.385, 0.323, 0.249, 0.186, 0.115, 0.045, 0],
    dim: 250, dimEase: 'ease',
    // the panel's own opacity, solved so that the page's composite (opacity, scale and the host's dimming together) follows
    // AppKit's frame by frame (tools/correct.py on the seeked Chromium frames, one step; (ms, opacity))
    inA: [[0, 0], [16.7, 0.126], [33.3, 0.212], [50, 0.329], [66.7, 0.453], [83.3, 0.586], [100, 0.745], [116.7, 0.906], [133.5, 1]],
    outA: [[0, 1], [36.2, 0.897], [52.9, 0.831], [69.5, 0.776], [86.1, 0.714], [103.1, 0.661], [119.4, 0.605], [136, 0.562], [153, 0.505], [169.6, 0.452],
      [186.2, 0.399], [203.1, 0.337], [219.5, 0.294], [236.1, 0.226], [253, 0.17], [269.1, 0.106], [286, 0.045], [297, 0]],
  };
  const tab = (a, d, from, to) => 'linear(' + a.map(([t, v]) => `${+((v - from) / (to - from)).toFixed(4)} ${+(t / d * 100).toFixed(2)}%`).join(', ') + ')';
  // the measured tables as CSS linear() (reference.md §3.1)
  const growEasing = 'linear(' + SPEC.growS.map((v, i) => `${+((v - SPEC.s0) / (1 - SPEC.s0)).toFixed(4)} ${+(SPEC.growT[i] / SPEC.grow * 100).toFixed(2)}%`).join(', ') + ')';
  const outEasing = 'linear(' + SPEC.outV.map((v, i) => `${+(1 - v).toFixed(3)} ${+(SPEC.outT[i] * 100).toFixed(1)}%`).join(', ') + ')';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;   // reference.md §3.7: keep fades, drop the scale

  let active = null;
  let seq = 0;
  const cache = {};

  const el = (tag, cls, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  };

  // The icon decoded ahead (his review 2026-12-05b, 0:48: the panel came up empty and the icon popped in a beat later).
  function preload(url) {
    if (!url || cache[url]) return cache[url];
    const im = new Image(); im.decoding = 'async'; im.src = url;
    cache[url] = (im.decode ? im.decode() : Promise.resolve()).catch(() => {});
    return cache[url];
  }

  function close(instant) {
    if (!active) return;
    const cur = active;
    active = null;
    document.removeEventListener('keydown', cur.onKey, true);
    if (cur.closeBtn && !cur.closeWasOff) {
      cur.closeBtn.classList.remove('mtl-off');
      cur.closeBtn.removeAttribute('aria-disabled');
    }
    cur.scrim.classList.add('ma-gone');
    const done = () => { cur.scrim.remove(); cur.dim.remove(); if (cur.host && !(active && active.host === cur.host)) cur.host.classList.remove('ma-host'); };
    cur.anims.forEach((a) => a.cancel());
    if (instant || !cur.dim.animate) done();
    else {
      const o = { duration: SPEC.out, easing: outEasing, fill: 'forwards' };
      const a = [
        cur.dim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SPEC.dim, easing: SPEC.dimEase, fill: 'forwards' }),
        cur.panel.animate([{ '--ma-a': 1 }, { '--ma-a': 0 }], { duration: SPEC.out, easing: tab(SPEC.outA, SPEC.out, 1, 0), fill: 'forwards' }),
      ];
      if (!reduce()) a.push(cur.panel.animate([{ '--ma-s': 1 }, { '--ma-s': SPEC.s0 }], o));
      cur.closing = a;
      Promise.all(a.map((x) => x.finished)).then(done, done);
    }
    if (cur.prevFocus && typeof cur.prevFocus.focus === 'function' && document.contains(cur.prevFocus)) {
      try { cur.prevFocus.focus({ preventScroll: true }); } catch (_) {}
    }
  }

  function show(opts = {}) {
    close(true);

    const host = opts.host || document.body;
    const isFixed = host === document.body || host === document.documentElement;
    const id = ++seq;

    const dim = el('div', 'ma-dim' + (isFixed ? ' ma-fixed' : ''), host);
    const scrim = el('div', 'ma-scrim' + (isFixed ? ' ma-fixed' : ''), host);
    if (!isFixed) host.classList.add('ma-host');
    scrim.addEventListener('pointerdown', (e) => {
      if (e.target === scrim) { e.preventDefault(); e.stopPropagation(); }
    });
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim) { e.preventDefault(); e.stopPropagation(); }
    });

    const panel = el('div', 'ma-panel', scrim);
    panel.setAttribute('role', 'alertdialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'ma-title-' + id);
    panel.setAttribute('aria-describedby', 'ma-body-' + id);
    panel.tabIndex = -1;
    const sh = el('div', 'ma-sh', panel);
    const glass = el('div', 'ma-glass', panel);
    const inner = el('div', 'ma-in', panel);

    let ready = Promise.resolve();
    if (opts.icon) {
      ready = preload(opts.icon);
      const img = el('img', 'ma-icon', inner);
      img.src = opts.icon;
      img.alt = '';
      img.width = 64;
      img.height = 64;
      img.draggable = false;
    }

    const titleEl = el('div', 'ma-title', inner);
    titleEl.id = 'ma-title-' + id;
    titleEl.textContent = opts.title || '';

    const bodyEl = el('div', 'ma-body', inner);
    bodyEl.id = 'ma-body-' + id;
    bodyEl.textContent = opts.body || opts.message || '';

    const cancelText = opts.cancelLabel || opts.cancelText || 'Cancel';
    const actionText = opts.actionLabel || opts.confirmText || 'Download';
    const stacked = opts.stacked != null ? !!opts.stacked : (cancelText.length > 13 || actionText.length > 13);

    const btns = el('div', 'ma-btns' + (stacked ? ' ma-stacked' : ''), inner);

    const cancelBtn = el('button', 'ma-btn ma-btn-cancel', btns);
    cancelBtn.type = 'button';
    cancelBtn.textContent = cancelText;

    const actionCls = opts.destructive ? 'ma-btn ma-btn-destructive' : 'ma-btn ma-btn-action';
    const actionBtn = el('button', actionCls, btns);
    actionBtn.type = 'button';
    actionBtn.textContent = actionText;

    const triggerCancel = () => {
      close();
      if (typeof opts.onCancel === 'function') opts.onCancel();
    };

    const triggerAction = () => {
      close();
      if (typeof opts.onAction === 'function') opts.onAction();
    };

    cancelBtn.addEventListener('click', (e) => { e.stopPropagation(); if (active && active.scrim === scrim) triggerCancel(); });
    actionBtn.addEventListener('click', (e) => { e.stopPropagation(); if (active && active.scrim === scrim) triggerAction(); });

    // The host window's Close light is disabled while the sheet is up (spec §1.4)
    const closeBtn = !isFixed ? host.querySelector('.mtl-close') : null;
    const closeWasOff = closeBtn ? closeBtn.classList.contains('mtl-off') : true;
    if (closeBtn && !closeWasOff) {
      closeBtn.classList.add('mtl-off');
      closeBtn.classList.remove('mtl-lit');
      closeBtn.setAttribute('aria-disabled', 'true');
    }

    const onKey = (e) => {
      if (!active || active.scrim !== scrim) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        triggerCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        triggerAction();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        const curFocus = document.activeElement;
        if (e.shiftKey) {
          (curFocus === cancelBtn ? actionBtn : cancelBtn).focus();
        } else {
          (curFocus === actionBtn ? cancelBtn : actionBtn).focus();
        }
      } else if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (e.key === ' ' && (document.activeElement === cancelBtn || document.activeElement === actionBtn)) {
          e.preventDefault();
          e.stopPropagation();
          if (document.activeElement === cancelBtn) triggerCancel();
          else triggerAction();
        } else {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    // Nothing shows until the icon is decoded (a cached icon resolves at once); then every part starts in the same frame.
    const anims = [];
    if (dim.animate) {
      dim.style.opacity = '0'; panel.style.setProperty('--ma-a', '0');
      ready.then(() => {
        if (!active || active.scrim !== scrim) return;
        dim.style.opacity = ''; panel.style.removeProperty('--ma-a');
        anims.push(dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SPEC.dim, easing: SPEC.dimEase, fill: 'backwards' }));
        anims.push(panel.animate([{ '--ma-a': 0 }, { '--ma-a': 1 }], { duration: SPEC.fadeIn, easing: tab(SPEC.inA, SPEC.fadeIn, 0, 1), fill: 'backwards' }));
        if (!reduce()) anims.push(panel.animate([{ '--ma-s': SPEC.s0 }, { '--ma-s': 1 }], { duration: SPEC.grow, easing: growEasing, fill: 'backwards' }));
      });
    }

    const prevFocus = document.activeElement;
    active = { host: isFixed ? null : host, dim, scrim, panel, cancelBtn, actionBtn, closeBtn, closeWasOff, onKey, prevFocus, anims };
    document.addEventListener('keydown', onKey, true);
    panel.focus({ preventScroll: true });

    return { close, scrim, panel, cancelBtn, actionBtn };
  }

  // A block that redraws its window keeps the alert's layers and calls this: the open alert stays as it is (no second appear)
  // and the redrawn Close light is disabled again. False when no alert of this host is open.
  function reattach(host) {
    if (!active || active.host !== host || !host.contains(active.scrim)) return false;
    host.classList.add('ma-host');
    const cb = host.querySelector('.mtl-close');
    if (cb && cb !== active.closeBtn) {
      active.closeWasOff = cb.classList.contains('mtl-off');
      if (!active.closeWasOff) { cb.classList.add('mtl-off'); cb.classList.remove('mtl-lit'); cb.setAttribute('aria-disabled', 'true'); }
      active.closeBtn = cb;
    }
    return true;
  }

  window.MacAlert = {
    reattach,
    show,
    close: () => close(false),
    preload,
    isOpen: () => !!active,
    SPEC,
  };
})();

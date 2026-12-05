// macOS 27 NSAlert (Dark Mode, Liquid Glass) for every live block (Gemini, 2026-12-05).
// Numbers and their sources: spec.md and spec.json beside this file.
// Usage:
//   window.MacAlert.show({
//     host, icon, title, body,
//     cancelLabel: 'Cancel', actionLabel: 'Download',
//     destructive: false, stacked: false,
//     onAction: () => {}, onCancel: () => {}
//   });
//   window.MacAlert.close();
(() => {
  'use strict';

  let active = null;
  let seq = 0;

  const el = (tag, cls, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  };

  function close() {
    if (!active) return;
    const cur = active;
    active = null;
    document.removeEventListener('keydown', cur.onKey, true);
    if (cur.closeBtn && !cur.closeWasOff) {
      cur.closeBtn.classList.remove('mtl-off');
      cur.closeBtn.removeAttribute('aria-disabled');
    }
    cur.scrim.remove();
    if (cur.prevFocus && typeof cur.prevFocus.focus === 'function' && document.contains(cur.prevFocus)) {
      try { cur.prevFocus.focus({ preventScroll: true }); } catch (_) {}
    }
  }

  function show(opts = {}) {
    close();

    const host = opts.host || document.body;
    const isFixed = host === document.body || host === document.documentElement;
    const id = ++seq;

    const scrim = el('div', 'ma-scrim' + (isFixed ? ' ma-fixed' : ''), host);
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

    if (opts.icon) {
      const img = el('img', 'ma-icon', panel);
      img.src = opts.icon;
      img.alt = '';
      img.width = 64;
      img.height = 64;
      img.draggable = false;
    }

    const titleEl = el('div', 'ma-title', panel);
    titleEl.id = 'ma-title-' + id;
    titleEl.textContent = opts.title || '';

    const bodyEl = el('div', 'ma-body', panel);
    bodyEl.id = 'ma-body-' + id;
    bodyEl.textContent = opts.body || opts.message || '';

    const cancelText = opts.cancelLabel || opts.cancelText || 'Cancel';
    const actionText = opts.actionLabel || opts.confirmText || 'Download';
    const stacked = opts.stacked != null ? !!opts.stacked : (cancelText.length > 13 || actionText.length > 13);

    const btns = el('div', 'ma-btns' + (stacked ? ' ma-stacked' : ''), panel);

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

    cancelBtn.addEventListener('click', (e) => { e.stopPropagation(); triggerCancel(); });
    actionBtn.addEventListener('click', (e) => { e.stopPropagation(); triggerAction(); });

    // Disable host window's Close traffic light while sheet is modal (spec.json: host_close_traffic_light_disabled)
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

    const prevFocus = document.activeElement;
    active = { scrim, panel, cancelBtn, actionBtn, closeBtn, closeWasOff, onKey, prevFocus };
    document.addEventListener('keydown', onKey, true);
    panel.focus({ preventScroll: true });

    return { close, scrim, panel, cancelBtn, actionBtn };
  }

  window.MacAlert = {
    show,
    close,
    isOpen: () => !!active,
  };
})();

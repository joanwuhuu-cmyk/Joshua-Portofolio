// Scrollbar khusus

// ===== custom scrollbar thumb (invisible track, no arrow buttons) =====
(() => {
  const lens = document.getElementById('scroll-lens');
  if (!lens) return;
  const root = document.documentElement,
    body = document.body;
  let drag = null,
    raf = 0,
    lastY = 0;
  let sizeDirty = true,
    lastH = -1,
    lastInactive = null,
    ariaY = 0,
    ariaMax = 0,
    ariaT = 0;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let shCache = 0;
  const metrics = (fresh) => {
    const vh = Math.max(1, window.innerHeight || root.clientHeight || 1);
    if (fresh || !shCache) shCache = Math.max(root.scrollHeight, body.scrollHeight, vh);
    const sh = Math.max(shCache, vh);
    const max = Math.max(0, sh - vh);
    const height = max === 0 ? vh : clamp((vh * vh) / sh, 40, vh);
    return { vh, sh, max, height, travel: Math.max(0, vh - height) };
  };
  function sync() {
    raf = 0;
    const m = metrics(sizeDirty),
      y = clamp(window.scrollY || root.scrollTop || 0, 0, m.max);
    sizeDirty = false;
    const top = m.max > 0 ? (y / m.max) * m.travel : 0;
    if (m.height !== lastH) {
      lastH = m.height; // height only changes on resize / content change: writing it every frame invalidated layout
      lens.style.height = `${m.height}px`;
    }
    lens.style.transform = `translate3d(0,${top.toFixed(2)}px,0)`;
    const inactive = m.max <= 0 || m.height >= m.vh - 1;
    if (inactive !== lastInactive) {
      lastInactive = inactive;
      lens.classList.toggle('is-inactive', inactive);
    }
    ariaY = y;
    ariaMax = m.max;
    clearTimeout(ariaT); // screen-reader values are only refreshed once scrolling pauses
    ariaT = setTimeout(syncAria, 120);
  }
  function syncAria() {
    lens.setAttribute('aria-valuemax', String(Math.round(ariaMax)));
    lens.setAttribute('aria-valuenow', String(Math.round(ariaY)));
    lens.setAttribute(
      'aria-valuetext',
      ariaMax ? `${Math.round((ariaY / ariaMax) * 100)}% of page` : 'Not scrollable',
    );
  }
  function queue() {
    if (!raf) raf = requestAnimationFrame(sync);
  }
  function queueFresh() {
    sizeDirty = true;
    queue();
  }
  function scrollFromPointer(clientY) {
    const m = metrics(true),
      r = lens.getBoundingClientRect();
    if (m.max <= 0 || m.travel <= 0) return;
    const top = clamp(clientY - (drag?.offset ?? r.height / 2), 0, m.travel);
    window.scrollTo({ top: (top / m.travel) * m.max, behavior: 'instant' });
    queue();
  }
  lens.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType !== 'touch') return;
    e.preventDefault();
    const r = lens.getBoundingClientRect();
    drag = { id: e.pointerId, offset: e.clientY - r.top };
    lens.classList.add('is-dragging');
    try {
      lens.setPointerCapture(e.pointerId);
    } catch {}
    lens.focus({ preventScroll: true });
  });
  lens.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    scrollFromPointer(e.clientY);
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    lens.classList.remove('is-dragging');
    queue();
  };
  lens.addEventListener('pointerup', endDrag);
  lens.addEventListener('pointercancel', endDrag);
  lens.addEventListener('lostpointercapture', () => {
    drag = null;
    lens.classList.remove('is-dragging');
  });
  lens.addEventListener('keydown', (e) => {
    const m = metrics(),
      y = window.scrollY || 0;
    let next = null;
    if (e.key === 'ArrowDown') next = y + 48;
    else if (e.key === 'ArrowUp') next = y - 48;
    else if (e.key === 'PageDown') next = y + m.vh * 0.85;
    else if (e.key === 'PageUp') next = y - m.vh * 0.85;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = m.max;
    if (next !== null) {
      e.preventDefault();
      window.scrollTo({ top: clamp(next, 0, m.max), behavior: 'instant' });
      queue();
    }
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queueFresh, { passive: true });
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(queueFresh);
    ro.observe(body);
    ro.observe(root);
  }
  queue();
})();

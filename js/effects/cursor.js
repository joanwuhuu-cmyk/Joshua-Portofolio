// Cahaya, cincin, dan jejak kursor

// tombol magnet dan pemicu judul teracak di dekat kursor
let pointerRaf = 0,
  lastPX = 0,
  lastPY = 0;
let lastPT = 'mouse';
const renderPointer = () => {
  pointerRaf = 0;
  if (isScrolling) return;
  const sr = scr.getBoundingClientRect(),
    mags = lastPT === 'touch' ? [] : $$('.mag').map((b) => [b, b.getBoundingClientRect()]); // all reads first
  mags.forEach(([b, r]) => {
    const dx = lastPX - (r.left + r.width / 2),
      dy = lastPY - (r.top + r.height / 2);
    b.style.transform = Math.hypot(dx, dy) < 90 ? `translate(${dx * 0.25}px,${dy * 0.3}px)` : '';
  });
  if (lastPT !== 'touch') {
    const n =
      lastPX >= sr.left - ZONE &&
      lastPX <= sr.right + ZONE &&
      lastPY >= sr.top - ZONE &&
      lastPY <= sr.bottom + ZONE;
    if (n && !near) toggle();
    near = n;
  } // scramble trigger
};
addEventListener(
  'pointermove',
  (e) => {
    lastPX = e.clientX;
    lastPY = e.clientY;
    lastPT = e.pointerType;
    if (!pointerRaf) pointerRaf = requestAnimationFrame(renderPointer);
  },
  { passive: true },
);

// ===== cursor glow =====
const glow = $('#glow');
let gx = -999,
  gy = -999,
  tx = -999,
  ty = -999,
  glowRaf = 0;
const nglow = $('#nglow');
function glowFrame() {
  glowRaf = 0;
  if (!glow.classList.contains('on')) return;
  gx += (tx - gx) * 0.18;
  gy += (ty - gy) * 0.18;
  glow.style.transform = `translate3d(${gx}px,${gy}px,0)`;
  nglow.style.transform = `translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0)`;
  nglow.style.setProperty('--ng-o', '0.55');
  if (Math.abs(tx - gx) > 0.4 || Math.abs(ty - gy) > 0.4)
    glowRaf = requestAnimationFrame(glowFrame);
} // stops when idle
function wakeGlow() {
  if (!glowRaf && !reduce) glowRaf = requestAnimationFrame(glowFrame);
}
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    tx = e.clientX;
    ty = e.clientY;
    if (gx < -900) {
      gx = tx;
      gy = ty;
    }
    glow.classList.add('on');
    wakeGlow();
  },
  { passive: true },
);
document.addEventListener('mouseleave', () => {
  glow.classList.remove('on');
  nglow.style.setProperty('--ng-o', '0');
  if (glowRaf) {
    cancelAnimationFrame(glowRaf);
    glowRaf = 0;
  }
});

// ===== efek kursor: cahaya, cincin, jejak, riak klik (bentuk kursornya sendiri diatur di CSS) =====
{
  const cur = $('#cur'),
    trail = $('.cur-trail'),
    rip = $('#curRip'),
    rings = $$('#curRip i');
  const KINDS = [
    ['no', ':disabled'],
    ['text', 'input,textarea,.fld,#aboutDesc p'],
    ['mag', '.mag'],
    ['btn', 'button:not(.exp-tab),.social,#cmds li'],
    ['link', 'a[href]'],
    ['card', '.pj,.exp-tab,.exp-lens,.exp-deck,.skill-card,.about-photo,#scroll-lens'],
  ];
  let x = 0,
    y = 0,
    px = null,
    py = 0,
    vx = 0,
    vy = 0,
    raf = 0,
    held = false;
  const frame = () => {
    raf = 0;
    cur.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (reduce) return;
    if (px === null) {
      px = x;
      py = y;
    }
    vx += (x - px - vx) * 0.3;
    vy += (y - py - vy) * 0.3;
    px = x;
    py = y;
    const v = Math.hypot(vx, vy),
      k = Math.min(1, Math.max(0, v - 3) / (held ? 14 : 34));
    trail.style.opacity = (k * (held ? 1 : 0.7)).toFixed(3);
    if (k > 0)
      trail.style.transform = `translate(8px,9px) rotate(${Math.atan2(-vy, -vx).toFixed(3)}rad) scaleX(${(0.35 + 0.65 * k).toFixed(3)})`;
    if (v > 0.3) raf = requestAnimationFrame(frame);
    else vx = vy = 0;
  }; // berhenti sendiri saat kursor diam
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const release = () => {
    held = false;
    cur.classList.remove('down');
  };
  const leave = () => {
    release();
    cur.classList.remove('on');
    px = null;
    vx = vy = 0;
  };
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      cur.classList.add('on');
      wake();
    },
    { passive: true },
  );
  addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'mouse' || held) return;
      const kind = KINDS.find((k) => e.target.closest?.(k[1]));
      cur.dataset.s = kind ? kind[0] : '';
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      held = true;
      cur.classList.add('down');
      if (reduce || cur.dataset.s === 'text' || cur.dataset.s === 'no') return;
      rip.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      rings.forEach((r, i) =>
        r.animate(
          [
            { opacity: 0.9, transform: 'scale(.35)' },
            { opacity: 0, transform: `scale(${1 + i * 0.35})` },
          ],
          { duration: 520, delay: i * 90, easing: 'cubic-bezier(.22,1,.36,1)' },
        ),
      );
    },
    { passive: true, capture: true },
  );
  addEventListener('pointerup', release, { passive: true, capture: true });
  addEventListener('pointercancel', leave, { passive: true, capture: true });
  addEventListener('blur', leave);
  document.addEventListener('mouseleave', leave);
}

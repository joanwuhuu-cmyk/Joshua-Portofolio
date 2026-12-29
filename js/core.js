// Dipakai semua file lain, jadi harus dimuat paling dulu

const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const scrollToEl = (t) =>
  window.SmoothScroll
    ? SmoothScroll.to(t)
    : typeof t === 'number'
      ? scrollTo({ top: t, behavior: 'smooth' })
      : t.scrollIntoView({ behavior: 'smooth' }); // eased scroll via js/smooth-scroll.js (native fallback)
const EMAIL = 'joan86652@gmail.com';

const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => t * t * (3 - 2 * t);
const expo = (t) => 1 - Math.pow(1 - t, 3);

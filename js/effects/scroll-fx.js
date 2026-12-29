// Pengatur scroll: bar progres, hero, navbar, lalu memanggil About dan Education

let scrollStopTimer = 0,
  isScrolling = false;
let lastScrollY = window.scrollY || 0,
  scrollDir = 'down',
  scrollFxRaf = 0;
const topBar = document.querySelector('header.top'),
  heroWrap = document.querySelector('.hero .wrap');
const barEl = $('#bar'),
  fxScr = $('#scr'),
  fxName = $('.name'),
  fxCta = $('.cta'),
  fxStatus = $('.status'),
  cue = $('#cue'),
  fxGlow = $('#nglow');
const ctaGlassEls = fxCta ? $$('.btn,.social', fxCta) : [];

// perf: layout metrics are measured only when the layout changes (resize / fonts / content size), never inside the scroll frame
// (reading offsetHeight / getBoundingClientRect right after style writes forced a layout on every scroll frame)
const fxHeroEl = document.querySelector('.hero'),
  fxProjEl = document.querySelector('#proyek');
let mHeroH = 1,
  mProjTop = 1,
  mDocMax = 1;
function refreshFxMetrics() {
  mHeroH = Math.max(1, fxHeroEl?.offsetHeight || window.innerHeight);
  mProjTop = Math.max(1, fxProjEl?.offsetTop || mHeroH);
  mDocMax = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  measureAbout(); // js/sections/about.js
  measureEdu(); // js/sections/education.js
}
refreshFxMetrics();
{
  let fxMT = 0;
  const later = () => {
    clearTimeout(fxMT);
    fxMT = setTimeout(() => {
      refreshFxMetrics();
      if (!scrollFxRaf) scrollFxRaf = requestAnimationFrame(updateScrollFX);
    }, 60);
  };
  addEventListener('resize', later, { passive: true });
  addEventListener('load', later);
  document.fonts?.ready.then(later);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(later);
    ro.observe(document.body);
    if (abDesc) ro.observe(abDesc);
  }
}
const updateScrollFX = () => {
  scrollFxRaf = 0;
  const y = Math.max(0, window.scrollY || 0);
  barEl.style.transform = `scaleX(${Math.min(1, y / mDocMax).toFixed(4)})`;
  const heroH = mHeroH;
  const projectTop = mProjTop;
  const projectP = clamp01(
    (y - Math.max(0, heroH * 0.46)) / Math.max(1, projectTop - heroH * 0.46),
  );
  const expo = (t) => 1 - Math.pow(1 - t, 3);

  // Hero depth: transform + opacity only (no blur), written straight to each element
  const heroP = clamp01(y / (heroH * 0.68)),
    E = (a, b) => smooth(clamp01((heroP - a) / b));
  const put = (el, dy, sc, op, t) => {
    if (el) {
      el.style.transform = `translate3d(0,${(dy * t).toFixed(1)}px,0) scale(${(1 - sc * t).toFixed(3)})`;
      el.style.opacity = (1 - op * t).toFixed(3);
    }
  };
  // Keep opacity at 1 on ancestors of the hero glass: opacity < 1 creates a backdrop root
  // and prevents the child lenses from sampling what sits behind the hero.
  put(heroWrap, -18, 0.018, 0, E(0.02, 0.94));
  put(fxScr, -10, 0.018, 0.62, expo(clamp01((heroP - 0.02) / 0.42)));
  put(fxName, -34, 0.085, 1, E(0.08, 0.64));
  cue.classList.toggle('done', y > 40); // petunjuk scroll hanya tampil di puncak halaman
  const ctaT = E(0.16, 0.72);
  put(fxCta, -18, 0.035, 0, ctaT);
  const ctaOpacity = (1 - 0.82 * ctaT).toFixed(3);
  ctaGlassEls.forEach((el) => {
    el.style.opacity = ctaOpacity;
  });
  put(fxStatus, -12, 0.02, 0.9, E(0.24, 0.7));
  const gf = 1 - smooth(clamp01((y - heroH * 0.18) / (heroH * 0.8))),
    bl = Math.round((1 - gf) * 10) * 2; // cursor glow softens and fades while leaving the hero
  fxGlow.style.setProperty('--ng-f', gf.toFixed(3));
  fxGlow.style.filter = bl ? `blur(${bl}px)` : '';
  // Navbar: two states animated by CSS transitions (no per-frame width/padding/radius writes)
  if (topBar) {
    const wide = topBar.classList.contains('nav-wide'),
      t = projectTop * 0.55,
      w = wide ? y > t - 60 : y > t;
    if (w !== wide) {
      topBar.classList.toggle('nav-wide', w);
      topBar.classList.toggle('nav-settled', w);
    }
  }
  updateAbout(y);
  updateEdu(y);
};

addEventListener(
  'scroll',
  () => {
    const y = window.scrollY || 0;
    scrollDir = y < lastScrollY ? 'up' : y > lastScrollY ? 'down' : scrollDir;
    lastScrollY = y;

    if (!scrollFxRaf) scrollFxRaf = requestAnimationFrame(updateScrollFX);
    if (!isScrolling) {
      isScrolling = true;
      document.body.classList.add('is-scrolling');
    }
    clearTimeout(scrollStopTimer);
    scrollStopTimer = setTimeout(() => {
      isScrolling = false;
      document.body.classList.remove('is-scrolling');
    }, 140);
  },
  { passive: true },
);
updateScrollFX();
if (matchMedia('(hover:none)').matches) {
  // keep the page resting at 6px, never exactly 0 (the 6px body padding in the CSS cancels it out visually)
  const RW = 6,
    park = () => {
      if (scrollY < RW && !document.hidden) scrollTo({ top: RW, left: 0, behavior: 'instant' });
    };
  addEventListener('load', park);
  addEventListener('pageshow', park);
  let rwT;
  addEventListener(
    'scroll',
    () => {
      clearTimeout(rwT);
      rwT = setTimeout(park, 220);
    },
    { passive: true },
  );
}

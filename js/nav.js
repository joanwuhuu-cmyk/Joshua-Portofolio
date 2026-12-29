// Dock ikon sosial di kiri layar

// ===== dock sosial: muncul di kiri layar begitu ikon di hero tergulir ke balik navbar (gerakannya di CSS) =====
(() => {
  const dock = document.getElementById('dock'),
    src = document.querySelector('.hero .socials');
  if (!dock || !src) return;
  new IntersectionObserver(
    ([e]) => {
      const on = !e.isIntersecting && e.boundingClientRect.top < 80;
      document.documentElement.classList.toggle('dock-on', on);
      dock.inert = !on;
    },
    { rootMargin: '-80px 0px 0px 0px' },
  ).observe(src);
})();

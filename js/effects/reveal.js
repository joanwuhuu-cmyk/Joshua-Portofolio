// Garis merah di bawah judul

// ===== garis merah di bawah judul section: tergambar sekali saat judul masuk layar =====
const lineObs = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('drawn');
      lineObs.unobserve(e.target);
    }),
  { rootMargin: '0px 0px -12% 0px', threshold: 1 },
);
$$('main h2').forEach((h) => lineObs.observe(h));

// Experience: daftar pekerjaan dan tumpukan kartu

/* ===== EXPERIENCE: daftar tab + sorotan kaca + sinkron scroll (dari prototype experience-list.html) ===== */
(() => {
  const track = document.getElementById('exp-track');
  if (!track) return;

  /* ---------- logo: GANTI nilai di sini dengan path file logo asli, mis. 'img/neraz.png' ---------- */
  const LOGOS = {
    neraz: 'img/neraz.webp',
    indomarco: 'img/indomarco.webp',
  };
  track.querySelectorAll('[data-logo]').forEach((img) => (img.src = LOGOS[img.dataset.logo]));

  /* ---------- daftar, lensa, detail ---------- */
  const list = document.getElementById('exp-list');
  const lens = document.getElementById('exp-lens');
  const tabs = [...list.querySelectorAll('.exp-tab')];
  const jobs = [...track.querySelectorAll('.exp-job')];
  const N = tabs.length;
  let active = 0;
  let scrollIdx = 0;
  let auto = null; // posisi scroll tujuan saat halaman digulir otomatis dari pilihan manual
  let autoT;
  track.style.setProperty('--steps', N - 1);

  let dragging = false;
  let busy = false; // animasi lensa sedang berjalan → ketukan baru ditolak
  let busyT;
  let queued = null; // perpindahan dari scroll yang menunggu animasi selesai

  const placeLens = (x, y) => (lens.style.transform = `translate3d(${x}px,${y}px,0)`);
  function moveLens(snap) {
    if (dragging) return;
    const t = tabs[active];
    lens.style.width = t.offsetWidth + 'px';
    lens.style.height = t.offsetHeight + 'px';
    if (snap) lens.style.transition = 'none'; // langsung ke tujuan, tanpa meluncur
    placeLens(t.offsetLeft, t.offsetTop);
    if (snap) {
      void lens.offsetWidth;
      lens.style.transition = '';
    }
  }
  function startBusy() {
    busy = true;
    clearTimeout(busyT);
    busyT = setTimeout(() => {
      busy = false;
      if (queued !== null) {
        const q = queued;
        queued = null;
        goTo(q);
      }
    }, 180); // jendela tolak-ketuk singkat: lensa bisa dialihkan di tengah jalan
  }
  function goTo(i) {
    i = (i + N) % N;
    if (busy) {
      queued = i; // scroll tetap diikuti, tapi setelah animasi selesai
      return;
    }
    if (i === active) return;
    active = i;
    paint();
    startBusy();
  }
  function paint(snap) {
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', i === active);
      t.tabIndex = i === active ? 0 : -1;
    });
    jobs.forEach((j, i) => {
      j.classList.toggle('exp-on', i === active);
      j.inert = i !== active;
    });
    moveLens(snap);
    deck.show(active, snap);
  }

  /* ---------- tumpukan kartu + penggaris bulan ----------
     Tiap kartu punya pegas sendiri (posisi, putaran, skala). Kartu yang pergi terlempar keluar dulu, baru diselipkan ke bawah.
     Penggaris adalah tali yang ikut terguncang oleh percepatan kartunya. Loop berhenti sendiri saat semuanya diam. */
  const deck = (() => {
    const box = track.querySelector('.exp-detail');
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const GAP = 5; // jarak antar garis penggaris (px)
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    const css = getComputedStyle(document.documentElement);
    const LIT = css.getPropertyValue('--accent-text').trim();
    const DIM = 'rgba(247,242,242,.3)';
    const TXT = css.getPropertyValue('--muted').trim();

    const monthNo = (s) => {
      if (s === 'now') {
        const d = new Date();
        return d.getFullYear() * 12 + d.getMonth();
      }
      const m = /^(\d{4})-(\d{2})$/.exec(s || '');
      return m ? m[1] * 12 + (m[2] - 1) : null;
    };

    function makeRuler(el) {
      const host = el.querySelector('.exp-span');
      const cv = host.querySelector('canvas');
      const g = cv.getContext('2d');
      const num = host.querySelector('.exp-num');
      const out = num.firstElementChild;
      const from = monthNo(host.dataset.start);
      const to = monthNo(host.dataset.end);
      const months = from !== null && to !== null && to >= from ? to - from + 1 : 0; // bulan awal dan akhir ikut dihitung
      if (months) {
        num.hidden = false;
        out.textContent = months;
        host.setAttribute('role', 'img');
        host.setAttribute('aria-label', `Worked for ${months} months`);
      } else host.setAttribute('aria-hidden', 'true');

      let w = 0,
        n = 0,
        u = [], // simpangan tiap garis
        v = [],
        lean = 0;
      let p = 1, // kemajuan sapuan 0..1
        t = 0,
        wait = 0,
        run = false;

      function size() {
        w = cv.clientWidth;
        const d = Math.min(2, devicePixelRatio || 1);
        cv.width = Math.round(w * d);
        cv.height = Math.round(cv.clientHeight * d);
        g.setTransform(d, 0, 0, d, 0, 0);
        n = Math.max(3, Math.floor((w - 2) / GAP) + 1);
        u = new Float32Array(n);
        v = new Float32Array(n);
        draw();
      }
      function draw() {
        g.clearRect(0, 0, w, 72);
        const y = 50,
          edge = p * (n - 1);
        const major = new Set();
        for (let m = 0; m < months; m++) major.add(Math.round((m * (n - 1)) / months));
        g.lineWidth = 1.5;
        for (const lit of [false, true]) {
          g.beginPath();
          for (let i = 0; i < n; i++) {
            if ((months > 0 && i <= edge && p > 0) !== lit) continue;
            const len = Math.max(3, (major.has(i) ? 28 : 13) + u[i]);
            const x = 1 + i * GAP;
            g.moveTo(x, y);
            g.lineTo(x + (lean * len) / 28, y - len);
          }
          g.strokeStyle = lit ? LIT : DIM;
          g.stroke();
        }
        if (!months) return;
        g.font = '500 12px "Instrument Sans", system-ui, sans-serif';
        g.fillStyle = TXT;
        const every = Math.ceil((34 * months) / w);
        for (let m = 0; m < months; m += every)
          g.fillText(MON[(from + m) % 12], 1 + Math.round((m * (n - 1)) / months) * GAP, 68);
      }
      function step(dt, dv, vx) {
        if (run) {
          if (wait > 0) wait -= dt;
          else {
            const was = Math.floor(p * (n - 1));
            t = Math.min(1, t + dt / 1.25);
            p = t * t * (3 - 2 * t);
            for (let i = was + 1; i <= Math.floor(p * (n - 1)); i++) v[i] += 330; // ujung sapuan mendorong garis yang dilewati
            const c = Math.min(months, Math.floor(p * months) + 1);
            if (+out.textContent !== c) out.textContent = c;
            if (t === 1) run = false;
          }
        }
        lean += (clamp(-vx * 0.012, 12) - lean) * Math.min(1, dt * 14);
        const k = clamp(dv, 900) * 0.16;
        const steps = Math.ceil(dt / 0.008),
          h = dt / steps;
        for (let i = 1; i < n - 1; i++) v[i] += k * Math.sin((i / (n - 1)) * Math.PI * 5);
        let e = 0;
        for (let s = 0; s < steps; s++) {
          for (let i = 1; i < n - 1; i++)
            v[i] += (6000 * (u[i - 1] + u[i + 1] - 2 * u[i]) - 90 * u[i] - 4.5 * v[i]) * h;
          for (let i = 1; i < n - 1; i++) {
            u[i] = clamp(u[i] + v[i] * h, 20);
            e = Math.max(e, Math.abs(u[i]), Math.abs(v[i]) * 0.05);
          }
        }
        const live = run || e > 0.25 || Math.abs(lean) > 0.1;
        if (!live) {
          u.fill(0);
          v.fill(0);
          lean = 0;
        }
        draw();
        return live;
      }
      return {
        cv,
        size,
        step,
        play(delay) {
          if (!months || reduce) return;
          p = t = 0;
          wait = delay;
          run = true;
          out.textContent = 0;
        },
        poke(x) {
          const c = Math.round(x / GAP);
          for (let i = Math.max(1, c - 3); i <= Math.min(n - 2, c + 3); i++) v[i] += 60 * (1 - Math.abs(i - c) / 4);
        },
      };
    }

    const cards = jobs.map((el) => ({ el, x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0, out: 0, wait: 0, live: false, ruler: makeRuler(el) }));
    let front = 0,
      raf = 0,
      last = 0,
      seen = reduce,
      held = null, // { c, id, x, y, dx, dy, turn, on }
      flick = 0; // arah lemparan tangan; 0 = pergantian dari tab / scroll

    const depth = (i) => (i - front + N) % N;
    const stackZ = (c) => (c.el.style.zIndex = N - depth(cards.indexOf(c)));
    function rest(i) {
      const d = depth(i);
      return d ? { x: 10 * d, y: 9 * d, r: (d % 2 ? 1 : -1) * 2.4, s: 1 - 0.02 * d } : { x: 0, y: 0, r: 0, s: 1 };
    }
    function put(c) {
      const still = !c.x && !c.y && !c.r && c.s === 1;
      c.el.style.transform = still
        ? '' // tanpa transform saat diam: teks tetap tajam
        : `perspective(1400px) translate3d(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px,0) rotateY(${clamp(c.vx * 0.009, 18).toFixed(2)}deg) rotate(${c.r.toFixed(3)}deg) scale(${c.s.toFixed(4)})`;
    }
    function settle() {
      cards.forEach((c, i) => {
        Object.assign(c, rest(i), { vx: 0, vy: 0, vr: 0, vs: 0, out: 0, wait: 0 });
        stackZ(c);
        put(c);
      });
    }
    function wake() {
      if (raf || reduce) return;
      box.classList.add('exp-moving');
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function frame(now) {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      const w = box.clientWidth;
      let any = false;
      cards.forEach((c, i) => {
        const v0 = c.vx;
        let live = false;
        if (held && held.on && held.c === c) {
          const k = Math.min(1, dt * 26),
            x0 = c.x;
          c.x += (held.dx - c.x) * k;
          c.y += (held.dy * 0.4 - c.y) * k;
          c.r += (held.dx * 0.035 * held.turn - c.r) * k;
          c.vx += ((c.x - x0) / dt - c.vx) * Math.min(1, dt * 30);
          live = true;
        } else if (c.wait > 0) {
          c.wait -= dt;
          live = true;
        } else {
          const to = c.out ? { x: c.out * w * 1.25, y: -14, r: c.out * 11, s: 1 } : rest(i);
          const K = c.out ? 120 : 150,
            D = c.out ? 15 : 19;
          for (let s = 0; s < 2; s++) {
            const h = dt / 2;
            for (const q of ['x', 'y', 'r', 's']) {
              c['v' + q] += ((to[q] - c[q]) * K - c['v' + q] * D) * h;
              c[q] += c['v' + q] * h;
            }
          }
          if (c.out && c.x * c.out > w * 1.04) {
            c.out = 0; // sudah lepas dari tumpukan: tukar urutan, lalu kembali
            stackZ(c);
            c.vx *= 0.25;
          }
          live =
            !!c.out ||
            Math.abs(to.x - c.x) + Math.abs(to.y - c.y) > 0.15 ||
            Math.abs(to.r - c.r) > 0.02 ||
            Math.abs(c.vx) + Math.abs(c.vy) > 2;
          if (!live) Object.assign(c, to, { vx: 0, vy: 0, vr: 0, vs: 0 });
        }
        put(c);
        if (c.ruler.step(dt, c.vx - v0, c.vx)) live = true;
        any = any || live;
      });
      if (any) raf = requestAnimationFrame(frame);
      else {
        raf = 0;
        box.classList.remove('exp-moving');
      }
    }

    function show(i, snap) {
      if (i === front) {
        if (snap && !raf && seen) settle();
        return;
      }
      const old = front;
      const throwDir = flick;
      flick = 0;
      front = i;
      if (snap || reduce) {
        settle();
        if (seen) cards[i].ruler.play(0.1);
        wake();
        return;
      }
      if (!seen) return cards.forEach(stackZ);
      // maju: kartu depan dilempar lalu diselipkan ke bawah. Mundur: kartu dari bawah ditarik keluar lalu ditaruh di atas
      const mover = throwDir || i > old ? cards[old] : cards[i];
      cards.forEach((c) => {
        if (c !== mover) {
          c.out = 0;
          stackZ(c);
        }
      });
      if (mover === cards[old]) mover.el.style.zIndex = N + 1;
      else mover.el.style.zIndex = 0;
      mover.out = throwDir || 1;
      cards[i].ruler.play(mover === cards[old] ? 0.15 : 0.45);
      wake();
    }

    if (!reduce && N > 1) {
      box.classList.add('exp-deck');
      box.addEventListener('pointerdown', (e) => {
        if (e.button || held || !seen) return;
        const c = cards[front];
        if (c.out || !c.el.contains(e.target)) return;
        const b = c.el.getBoundingClientRect();
        // dipegang di atas atau di bawah titik tengah menentukan arah putarannya, seperti kartu sungguhan
        held = { c, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, on: false, turn: clamp((b.top + b.height / 2 - e.clientY) / (b.height / 2), 1) };
      });
      box.addEventListener('pointermove', (e) => {
        if (!held) {
          const r = cards[front].ruler;
          if (e.pointerType === 'mouse' && e.target === r.cv) {
            r.poke(e.offsetX);
            wake();
          }
          return;
        }
        if (e.pointerId !== held.id) return;
        held.dx = e.clientX - held.x;
        held.dy = e.clientY - held.y;
        if (!held.on && Math.abs(held.dx) > 5) {
          held.on = true;
          box.setPointerCapture(e.pointerId);
          box.classList.add('exp-held');
          wake();
        }
      });
      const drop = (e) => {
        if (!held || e.pointerId !== held.id) return;
        const { c, on } = held;
        held = null;
        box.classList.remove('exp-held');
        if (!on) return;
        const reach = c.x + c.vx * 0.16;
        if (e.type === 'pointerup' && Math.abs(reach) > box.clientWidth * 0.34) {
          flick = Math.sign(reach);
          pick(active + 1);
          flick = 0;
        }
        onScroll(); // scroll yang terjadi selagi kartu dipegang baru diikuti sekarang
        wake();
      };
      box.addEventListener('pointerup', drop);
      box.addEventListener('pointercancel', drop);
      box.addEventListener('lostpointercapture', (e) => e.target === box && drop(e)); // sentuhan: pindah pegangan dari anak ke box bukan berarti dilepas
    }

    new ResizeObserver(() => cards.forEach((c) => c.ruler.size())).observe(box);
    document.fonts?.ready.then(() => cards.forEach((c) => c.ruler.size()));
    settle();
    if (!seen) {
      // kartu dibagikan satu per satu saat section pertama kali terlihat
      cards.forEach((c) => (c.el.style.visibility = 'hidden'));
      const io = new IntersectionObserver(
        (es) => {
          if (!es.some((x) => x.isIntersecting)) return;
          io.disconnect();
          seen = true;
          cards.forEach((c, i) => {
            const d = depth(i);
            Object.assign(c, { x: box.clientWidth * 1.2, y: 60, r: 16, wait: (N - 1 - d) * 0.16 });
            c.el.style.visibility = '';
            stackZ(c);
            put(c);
          });
          cards[front].ruler.play((N - 1) * 0.16 + 0.35);
          wake();
        },
        { threshold: 0.3 },
      );
      io.observe(box);
    }
    return {
      show,
      get held() {
        return !!(held && held.on);
      },
    };
  })();

  // indeks preview menurut posisi scroll (scrolled = jarak scroll sejak puncak track)
  const idxFor = (scrolled) =>
    tall ? active : scrolled < 0 ? 0 : Math.min(N - 1, Math.floor(scrolled / (innerHeight * 0.7) + 0.3));
  let tall = false; // isi tidak muat di layar: section mengalir biasa, scroll tidak mengganti kartu
  {
    const layout = track.querySelector('.exp-layout');
    let fw = 0,
      fh = 0,
      lh = 0;
    const fit = () => {
      const h = document.documentElement.clientHeight;
      // tinggi layar HP berubah sedikit saat bilah alamat muncul/hilang: abaikan supaya halaman tidak melompat
      if (innerWidth === fw && Math.abs(h - fh) < 120 && layout.offsetHeight === lh) return;
      fw = innerWidth;
      fh = h;
      lh = layout.offsetHeight;
      tall = innerWidth <= 760 || lh > h - 84; // HP: kartu jauh lebih pendek dari layar, dipin hanya menyisakan ruang kosong
      track.parentElement.classList.toggle('exp-tall', tall);
    };
    fit();
    addEventListener('resize', fit, { passive: true });
    new ResizeObserver(fit).observe(layout);
  }
  let trackTop = track.getBoundingClientRect().top + scrollY; // cached document offset: no layout read per scroll event
  const refreshTrackTop = () => (trackTop = track.getBoundingClientRect().top + scrollY);
  {
    let tt = 0;
    const later = () => {
      clearTimeout(tt);
      tt = setTimeout(refreshTrackTop, 80);
    };
    addEventListener('resize', later, { passive: true });
    addEventListener('load', later);
    document.fonts?.ready.then(later);
    if ('ResizeObserver' in window) new ResizeObserver(later).observe(document.body);
  }
  function curIdx() {
    return idxFor(scrollY - trackTop);
  }
  // gulir halaman ke posisi preview i (arah sebaliknya dari scroll → preview)
  function scrollToIdx(i) {
    scrollIdx = i;
    if (curIdx() === i) return;
    auto = Math.round(track.getBoundingClientRect().top + scrollY + i * innerHeight * 0.7);
    clearTimeout(autoT);
    autoT = setTimeout(() => {
      auto = null; // cadangan bila gulir terhenti sebelum sampai
      const c = curIdx();
      scrollIdx = c;
      if (c !== active) goTo(c);
    }, 1800);
    scrollToEl(auto); // pakai scroller situs supaya tetap sinkron dengan smooth-scroll.js
  }
  function pick(i) {
    if (busy || dragging) return; // tolak ketukan selama animasi berjalan
    goTo(i);
    scrollToIdx(active);
  }
  // pengguna menggulir sendiri → hentikan kunci, scroll kembali jadi penentu
  ['wheel', 'touchstart'].forEach((ev) =>
    addEventListener(
      ev,
      () => {
        auto = null;
      },
      { passive: true },
    ),
  );

  // klik / panah / geser lensa: ganti preview DAN scrollbar ikut
  tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
  list.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    pick(active + d);
    tabs[active].focus();
  });

  // geser lensa dengan kursor; dilepas = menempel ke item terdekat
  let horiz = false,
    startP = 0,
    baseP = 0,
    dragMoved = false;
  lens.addEventListener('pointerdown', (e) => {
    if (e.button || busy) return; // jangan membatalkan animasi yang sedang jalan
    dragMoved = false;
    horiz = tabs[N - 1].offsetLeft > tabs[0].offsetLeft + 4;
    const t = tabs[active];
    startP = horiz ? e.clientX : e.clientY;
    baseP = horiz ? t.offsetLeft : t.offsetTop;
    dragging = true;
    lens.setPointerCapture(e.pointerId);
    lens.classList.add('exp-dragging');
    e.preventDefault();
  });
  lens.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const off = (t) => (horiz ? t.offsetLeft : t.offsetTop);
    const size = (t) => (horiz ? t.offsetWidth : t.offsetHeight);
    const p = Math.min(
      off(tabs[N - 1]),
      Math.max(off(tabs[0]), baseP + (horiz ? e.clientX : e.clientY) - startP),
    );
    if (Math.abs(p - baseP) > 2) dragMoved = true;
    placeLens(horiz ? p : tabs[0].offsetLeft, horiz ? tabs[0].offsetTop : p);
    const c = p + size(tabs[0]) / 2;
    let best = 0;
    tabs.forEach((t, i) => {
      if (
        Math.abs(c - (off(t) + size(t) / 2)) <
        Math.abs(c - (off(tabs[best]) + size(tabs[best]) / 2))
      )
        best = i;
    });
    if (best !== active) {
      active = best; // detail ikut berganti selagi digeser
      paint();
      scrollToIdx(active); // scrollbar ikut
    }
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    lens.classList.remove('exp-dragging');
    moveLens(); // menempel ke item terdekat
    if (dragMoved) startBusy();
  }
  lens.addEventListener('pointerup', endDrag);
  lens.addEventListener('pointercancel', endDrag);

  // scroll: ganti pekerjaan saat melewati ambang tiap langkah
  function onScroll() {
    if (dragging || deck.held) return;
    if (auto !== null) {
      // sedang digulir otomatis: abaikan preview perantara sampai tiba
      if (Math.abs(scrollY - auto) <= 2) {
        auto = null;
        clearTimeout(autoT);
        scrollIdx = curIdx();
      }
      return;
    }
    // loncatan navbar sedang berjalan: jangan ganti tab / jalankan lensa di tengah perjalanan, cukup sinkronkan saat mendarat
    if (window.SmoothScroll && SmoothScroll.jumping) return;
    const idx = curIdx();
    if (idx !== scrollIdx) {
      scrollIdx = idx;
      goTo(idx);
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  // loncatan jauh: layar sedang diredupkan, jadi tab langsung disetel (tanpa animasi lensa) ke pekerjaan yang cocok dengan tujuan
  addEventListener('smoothscroll:teleport', (e) => {
    const top = track.getBoundingClientRect().top + scrollY,
      i = idxFor(e.detail.to - top);
    scrollIdx = i;
    if (i !== active) {
      active = i;
      queued = null;
      paint(true);
    }
  });
  // mendarat (atau loncatan dibatalkan pengguna): samakan tab dengan posisi sebenarnya
  addEventListener('smoothscroll:end', () => {
    if (dragging || auto !== null) return;
    const idx = curIdx();
    if (idx !== scrollIdx) {
      scrollIdx = idx;
      goTo(idx);
    }
  });
  new ResizeObserver(() => moveLens(true)).observe(list); // ubah ukuran: langsung, bukan meluncur
  paint();
  onScroll();
  requestAnimationFrame(() => requestAnimationFrame(() => list.classList.add('exp-ready')));
})();

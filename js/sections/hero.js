// Halaman utama: judul Jepang/Inggris yang teracak

// ===== Joshua hero: text scramble title =====
const scr = $('#scr'),
  srt = $('#scr-sr'),
  TA = 'データアナリスト・ビジュアルクリエイター',
  TB = 'Data Analyst & Visual Creator',
  LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  KAT =
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン',
  ZONE = 70;
let cur = TA,
  stop = null,
  near = false,
  busy = false; // busy: a transition is still running, so every trigger is ignored until it fully finishes
const esc = (s) => s.replace(/&/g, '&amp;'),
  eL = scr.querySelector('.scr-l'),
  eA = scr.querySelector('.scr-a'),
  eR = scr.querySelector('.scr-r'),
  split = (t) => t.split(/\s*[＆&・]\s*/), // "Data Analyst & Visual Creator" -> ["Data Analyst","Visual Creator"]
  AMP = (t) => (t === TA ? '・' : '&'),
  LANG = (t) => (t === TA ? 'ja' : 'en');
function setText(t) {
  cur = t;
  const [a, b] = split(t);
  eL.textContent = a;
  eA.textContent = AMP(t);
  eR.textContent = b;
  scr.dataset.l = LANG(t);
  srt.textContent = t;
  srt.lang = LANG(t);
}
function scrambleRun(from, to, rtl) {
  // rtl=true: the scramble wave flows right to left
  busy = true;
  cur = to;
  if (reduce) {
    setText(to);
    busy = false;
    return;
  } // prefers-reduced-motion: swap instantly
  const F = split(from),
    T = split(to),
    Ll = Math.max(F[0].length, T[0].length),
    Lr = Math.max(F[1].length, T[1].length),
    N = Ll + 1 + Lr, // N = left chars + "&" + right chars
    D = 3200,
    t0 = performance.now(),
    pool = to === TA ? KAT : LET; // into Japanese: katakana only, into English: A-Z/a-z only
  let last = 0,
    raf;
  const wave = (g) => ((rtl ? N - 1 - g : g) / N) * 0.45; // wave start for slot g (0..N-1, "&" sits at slot Ll)
  const side = (k, base, p) => {
    let out = '';
    const f = F[k],
      t = T[k],
      n = k ? Lr : Ll;
    for (let i = 0; i < n; i++) {
      const s = wave(base + i),
        sc = f[i],
        tc = t[i];
      if (p < s)
        out += esc(sc ?? ''); // wave has not arrived: old character
      else if (p >= s + 0.55)
        out += esc(tc ?? ''); // wave passed: new character
      else {
        const c = sc ?? tc; // in the wave: random letters, spaces stay put
        out +=
          c === ' ' || c === '\u3000'
            ? esc(c)
            : `<span class="sc">${pool[(Math.random() * pool.length) | 0]}</span>`;
      }
    }
    return out;
  };
  const frame = (now) => {
    const p = Math.min(1, (now - t0) / D);
    if (p === 1) {
      setText(to);
      stop = null;
      busy = false;
      return;
    } // only here is the lock released
    if (now - last >= 50) {
      last = now;
      eL.innerHTML = side(0, 0, p);
      eR.innerHTML = side(1, Ll + 1, p);
      const w0 = wave(Ll); // the separator is slot Ll: it scrambles with the wave, then settles as "・" (JA) or "&" (EN)
      eA.innerHTML =
        p < w0
          ? esc(AMP(from))
          : p >= w0 + 0.55
            ? esc(AMP(to))
            : `<span class="sc">${pool[(Math.random() * pool.length) | 0]}</span>`;
      scr.dataset.l = LANG(p >= w0 + 0.275 ? to : from);
    }
    raf = requestAnimationFrame(frame);
  };
  stop = () => {
    cancelAnimationFrame(raf);
    setText(to);
    stop = null;
    busy = false;
  };
  raf = requestAnimationFrame(frame);
}
function toggle() {
  if (busy) return; // cursor passes / taps while the text is still transitioning are ignored, not queued
  const to = cur === TA ? TB : TA;
  scrambleRun(cur, to, to === TA);
} // A to B: left to right, B to A: right to left
function fit() {
  // fixed column widths so the "&" column stays dead-centre: both side columns = widest side text, centre column = widest "&" glyph
  const m = (t) => {
    const e = document.createElement('span');
    e.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;white-space:pre';
    e.textContent = t;
    scr.append(e);
    const w = e.offsetWidth;
    e.remove();
    return w;
  };
  const sides = [...split(TA), ...split(TB)].map(m),
    amps = [AMP(TA), AMP(TB)].map(m);
  // kedua sisi tidak sama panjang: geser setengah selisihnya supaya judul tetap di tengah
  scr.style.setProperty('--x-ja', (sides[0] - sides[1]) / 2 + 'px');
  scr.style.setProperty('--x-en', (sides[2] - sides[3]) / 2 + 'px');
  scr.style.setProperty('--scr-side', Math.ceil(Math.max(...sides)) + 1 + 'px');
  scr.style.setProperty('--scr-amp', Math.ceil(Math.max(...amps)) + 1 + 'px');
}
fit();
document.fonts?.ready.then(fit);
document.fonts?.load('700 1em "Noto Sans JP"', 'データアナリスト・ビジュアルクリエイター').then(fit);
addEventListener('resize', fit);
const inZone = (x, y) => {
  const r = scr.getBoundingClientRect();
  return x >= r.left - ZONE && x <= r.right + ZONE && y >= r.top - ZONE && y <= r.bottom + ZONE;
};
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && inZone(e.clientX, e.clientY)) toggle();
}); // tap near the title on touch
document.addEventListener('mouseleave', () => (near = false));

// ===== scramble title sits exactly midway between the navbar and "Joshua" =====
let scrZ;
function placeScr() {
  scr.style.setProperty('--scr-up', '0px');
  const top = (el) => {
      let y = 0;
      for (; el; el = el.offsetParent) y += el.offsetTop;
      return y;
    },
    navBottom = 10 + $('header.top .wrap').offsetHeight,
    nameTop = top($('.name')),
    natural = top(scr),
    target = navBottom + (nameTop - navBottom - scr.offsetHeight) / 2; // equal space above and below the title
  scr.style.setProperty('--scr-up', Math.max(0, natural - target).toFixed(0) + 'px');
}
placeScr();
document.fonts?.ready.then(placeScr);
addEventListener('resize', () => {
  clearTimeout(scrZ);
  scrZ = setTimeout(placeScr, 160);
});

// Education: garis waktu

const eduEl = $('#edu'),
  eduItems = $$('#edu .edu-item');
let mEduTop = 0,
  mEduH = 1,
  mEduDots = [];
function measureEdu() {
  mEduTop = eduEl.getBoundingClientRect().top + (window.scrollY || 0);
  mEduH = Math.max(1, eduEl.offsetHeight);
  mEduDots = eduItems.map((el) => el.offsetTop + parseFloat(getComputedStyle(el, '::before').top) + 8); // titik tengah lingkaran
}

// garis waktu Education: ujung garis mengikuti titik 62% tinggi layar, lingkaran menyala saat dilewati (dan padam lagi saat naik)
let eduLast = -1;
function updateEdu(y) {
  const p = reduce ? 1 : clamp01((y + innerHeight * 0.62 - mEduTop) / mEduH);
  if (p === eduLast) return;
  eduLast = p;
  eduEl.style.setProperty('--p', p.toFixed(4));
  eduItems.forEach((el, i) => el.classList.toggle('on', p * mEduH >= mEduDots[i]));
}

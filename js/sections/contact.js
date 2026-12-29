// Hubungi Saya: formulir dan pengiriman pesan

// Pesan dikirim langsung ke EMAIL lewat FormSubmit (tanpa membuka aplikasi email pengunjung).
// Aktivasi satu kali: pesan pertama memicu email konfirmasi ke EMAIL, klik tautannya.
// Setelah itu boleh ganti alamat di bawah dengan alamat acak dari FormSubmit agar email tidak terlihat.
const CONTACT_API = 'https://formsubmit.co/ajax/' + EMAIL;

// contact form: kirim langsung ke EMAIL (tanpa membuka aplikasi email)
const form = $('#cf'),
  msg = $('#msg'),
  send = $('.send', form),
  sendLabel = $('.send-label', send),
  fields = $$('.field :is(input,textarea)', form),
  area = $('textarea', form);
const setMsg = (type, text) => {
  msg.className = type ? 'msg ' + type : 'msg';
  msg.textContent = text;
};
// textarea ikut memanjang saat mengetik (tinggi dibatasi CSS max-height, lalu bisa digulir)
const grow = () => {
  area.style.height = 'auto';
  area.style.height = area.scrollHeight + 2 + 'px';
};
area.addEventListener('input', grow);
fields.forEach((f) =>
  f.addEventListener('input', () => {
    f.closest('.field').classList.remove('bad');
    f.removeAttribute('aria-invalid');
    if (msg.classList.contains('err')) setMsg('', ''); // pesan galat hilang begitu pengguna mulai memperbaiki
  }),
);
// kelengkapan form: tanda centang per kolom, hitungan, lalu tombol kirim muncul saat ketiganya terisi
const need = $('#needText'),
  isMail = (v) => /^\S+@\S+\.\S+$/.test(v);
const syncForm = () => {
  let n = 0;
  fields.forEach((f) => {
    const v = f.value.trim();
    if (v) n++;
    f.closest('.field').classList.toggle('ok', !!v && (f.type !== 'email' || isMail(v)));
  });
  const text = n ? `${n} of ${fields.length} fields filled in` : 'Fill in all three fields to send a message';
  if (need.textContent !== text) need.textContent = text;
  form.dataset.n = n;
  form.classList.toggle('ready', n === fields.length);
};
form.addEventListener('input', syncForm);
form.addEventListener('reset', () => setTimeout(syncForm)); // nilai kolom baru kosong setelah event reset selesai
addEventListener('pageshow', syncForm); // browser bisa mengembalikan isian lama saat kembali ke halaman
syncForm();
const wib = () =>
  new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date()) + ' WIB';
const flag = (f) => {
  f.closest('.field').classList.add('bad');
  f.setAttribute('aria-invalid', 'true');
};
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (send.disabled) return;
  const d = Object.fromEntries(new FormData(form));
  setMsg('', '');
  if (d.website) return; // honeypot: bot mengisi kolom tersembunyi
  const name = d.name.trim().replace(/\s+/g, ' '),
    email = d.email.trim(),
    message = d.message.trim();
  const bad = [
    [!name, $('[name=name]', form)],
    [!/^\S+@\S+\.\S+$/.test(email), $('[name=email]', form)],
    [!message, $('[name=message]', form)],
  ].filter(([x]) => x);
  if (bad.length) {
    bad.forEach(([, f]) => flag(f));
    bad[0][1].focus();
    setMsg('err', 'Please enter your name, a valid email address, and your message.');
    return;
  }
  send.disabled = true;
  send.setAttribute('aria-busy', 'true');
  send.classList.add('busy');
  sendLabel.textContent = 'Sending…';
  const ctl = new AbortController(),
    t = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(CONTACT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: ctl.signal,
      body: JSON.stringify({
        // format email: subjek jelas + tabel rapi; Reply-To otomatis ke email pengirim
        _subject: `[Portofolio] Pesan baru dari ${name.slice(0, 60)}`,
        _template: 'table',
        _captcha: 'false',
        _replyto: email,
        name,
        email,
        message,
        waktu_kirim: wib(),
        halaman: location.origin + location.pathname,
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
    setMsg('ok', 'Thank you, your message has been sent. I will reply by email.');
    form.reset();
    grow();
  } catch {
    setMsg('err', 'Your message could not be sent. Please check your internet connection and try again.');
  } finally {
    clearTimeout(t);
    send.disabled = false;
    send.removeAttribute('aria-busy');
    send.classList.remove('busy');
    sendLabel.textContent = 'Send Message';
  }
});

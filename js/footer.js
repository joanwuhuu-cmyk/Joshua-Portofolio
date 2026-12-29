// Tanggal terakhir diperbarui

// ===== footer: waktu index.html terakhir diubah =====
{
  // server tanpa info tanggal membuat lastModified berisi waktu sekarang; dalam hal itu barisnya tetap disembunyikan
  const d = new Date(document.lastModified),
    box = $('#updated');
  if (Date.now() - d > 10000) {
    const part = (o) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'Asia/Jakarta' }).format(d),
      time = $('time', box);
    time.dateTime = d.toISOString();
    time.innerHTML = `<span>${part({ dateStyle: 'long' })}</span><span class="sep">, </span><span>${part({ timeStyle: 'short' })} WIB</span>`;
    box.hidden = false;
  }
}

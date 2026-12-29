// Menu cepat (Ctrl+K)

// command palette
const pal = $('#pal'),
  q = $('#q'),
  ul = $('#cmds');
let sel = 0,
  items = [];
const go = (id) => () => scrollToEl($(id));
const CMDS = [
  ['Go to projects', go('#proyek')],
  ['Go to about me', go('#tentang')],
  ['Go to experience', go('#experience')],
  ['Go to education', go('#education')],
  ['Go to contact', go('#kontak')],
  ['Copy email', copyMail],
  ['Back to top', () => scrollToEl(0)],
];
function copyMail() {
  navigator.clipboard?.writeText(EMAIL);
}
function list() {
  items = CMDS.filter((c) => c[0].toLowerCase().includes(q.value.toLowerCase()));
  sel = Math.min(sel, Math.max(items.length - 1, 0));
  ul.innerHTML = items.length
    ? items
        .map(
          (c, i) =>
            `<li role="option" class="${i === sel ? 'sel' : ''}" data-i="${i}">${c[0]}</li>`,
        )
        .join('')
    : '<li>No matching commands</li>';
}
function run(i) {
  const c = items[i];
  if (!c) return;
  pal.close();
  setTimeout(c[1], 50);
}
function openPal() {
  q.value = '';
  sel = 0;
  list();
  pal.showModal();
  q.focus();
}

addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    pal.open ? pal.close() : openPal();
  }
});
q.addEventListener('input', () => {
  sel = 0;
  list();
});
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    sel = (sel + 1) % items.length;
    list();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    sel = (sel - 1 + items.length) % items.length;
    list();
  } else if (e.key === 'Enter') run(sel);
});
ul.addEventListener('click', (e) => {
  const li = e.target.closest('[data-i]');
  if (li) run(+li.dataset.i);
});
pal.addEventListener('click', (e) => {
  if (e.target === pal) pal.close();
});

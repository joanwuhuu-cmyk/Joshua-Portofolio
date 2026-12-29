// Proyek pilihan: data proyek dan kartunya

const P = [
  {
    t: 'Restaurant Management System (RMS)',
    y: 2026,
    url: 'https://penyet-kremesan-spesial-go.base44.app',
    s: 'An integrated web app for ordering, payments, kitchen, cashier, delivery, and real-time monitoring.',
    a: 'Restaurant ordering, payments, and daily operations were poorly integrated.',
    b: 'Built an integrated web app for ordering, payments, kitchen, cashier, delivery, and real-time monitoring.',
    c: 'Restaurant operations are more structured, faster, and easier to monitor on one platform.',
    st: ['React', 'TypeScript', 'Tailwind CSS', 'Base44', 'Deno'],
  },
  {
    t: 'AI Resume & CV Builder',
    y: 2026,
    url: 'https://straight-cv-genius-flow.base44.app',
    s: 'An AI-assisted web app for building professional, ATS-friendly CVs with a real-time preview.',
    a: 'Writing a professional, ATS-friendly CV by hand takes time and often leads to poor formatting.',
    b: 'Built an AI-assisted web app that helps users write a CV, choose a template, and see the result in real time.',
    c: 'Users can create professional, ATS-friendly CVs in a faster, easier, and more structured way.',
    st: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML5', 'Base44', 'Deno'],
  },
  {
    t: 'Excel & Word Formula Library',
    y: 2026,
    url: 'https://admin-formula-flow.base44.app',
    s: 'A central library of Excel and Word formulas that can be searched, managed, and reused.',
    a: 'Users often struggle to find and remember the right Excel or Word formula for a specific need.',
    b: 'Built a central formula library where formulas are easier to search, manage, and reuse.',
    c: 'Finding a formula is faster, more structured, and more practical in one web app.',
    st: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Base44 SDK', 'Deno'],
  },
  {
    t: 'Proposal Builder / Proposal Management',
    y: 2026,
    url: 'https://propo-mate-flow.base44.app',
    s: 'A web app for writing and managing proposals in a structured way.',
    a: 'Creating proposals still required a lot of manual work and repeated formatting.',
    b: 'Developed a web app that helps write and manage proposals in a structured way.',
    c: 'Proposals are created faster, and the documents are more consistent and professional.',
    st: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Base44', 'Deno'],
  },
];
const ini = (p) =>
  p.t
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
let revealObserver;
function setupProjectReveal() {
  revealObserver?.disconnect();
  const els = $$('#proyek .sec-head,#proyek .pj');
  if (reduce) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const t = entry.target;
        t.classList.add('is-visible');
        revealObserver.unobserve(t);
        setTimeout(() => {
          t.style.transitionDelay = '';
          if (t.classList.contains('pj')) t.classList.add('revealed');
        }, 1000); // hand hover back to the normal fast transition
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
  );
  els.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 8) * 55}ms`;
    revealObserver.observe(el);
  });
}
function render() {
  $('#list').innerHTML = P
    .map(
      (p) => `<article class="pj">
   <header class="pj-head">
    <span class="project-icon" aria-hidden="true">${ini(p)}</span>
    <h3>${p.t}</h3>
    <span class="pj-year">${p.y}</span>
   </header>
   <dl class="pj-body">
    <div><dt>Problem</dt><dd>${p.a}</dd></div>
    <div><dt>Solution</dt><dd>${p.b}</dd></div>
    <div><dt>Result</dt><dd>${p.c}</dd></div>
   </dl>
   <div class="pj-tech">
    <h4>Technologies used</h4>
    <div class="pj-tags">${p.st.map((x) => `<span class="project-tag">${x}</span>`).join('')}</div>
   </div>
   <a class="pj-demo" href="${p.url}" target="_blank" rel="noopener noreferrer" aria-label="Open Demo of ${p.t}, new tab">Open Demo<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg></a>
  </article>`,
    )
    .join('');
  requestAnimationFrame(setupProjectReveal);
}
render();

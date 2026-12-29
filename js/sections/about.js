// About Me: foto saat scroll, data skill, dan kartu skill

const abPhoto = $('#aboutPhoto'),
  abDesc = $('#aboutDesc'),
  abDs = $$('#aboutDesc p'),
  abShadow = $('.photo-shadow'),
  abGrid = $('.about-grid'),
  mqSmall = matchMedia('(max-width:760px)');
let mAbTop = 0,
  mAbDh = 0,
  mAbH1 = 0;
function measureAbout() {
  if (abGrid) mAbTop = abGrid.getBoundingClientRect().top + (window.scrollY || 0);
  if (abDesc) mAbDh = abDesc.offsetHeight;
  if (abDs[0]) mAbH1 = abDs[0].offsetHeight + 18;
}
function updateAbout(y) {
  // photo lifts once it sticks; the intro stacks, softens and fades as it slides under the photo
  if (!abPhoto) return;
  if (reduce || mqSmall.matches) {
    abPhoto.style.transform = '';
    abShadow.style.opacity = '';
    abDs.forEach((p) => {
      p.style.transform = '';
      p.style.opacity = '';
      p.style.filter = '';
    });
    return;
  }
  const sc = 96 - (mAbTop - y),
    gap = 20,
    dh = mAbDh,
    h1 = mAbH1,
    p = clamp01(sc / (dh + gap)),
    e = smooth(p),
    lift = smooth(clamp01(sc / 160)),
    b = Math.round(e * 5) / 2;
  abPhoto.style.transform = `translate3d(0,${(-10 * lift).toFixed(2)}px,0) scale(${(1 + 0.035 * lift).toFixed(4)})`;
  abShadow.style.opacity = (lift * 0.85).toFixed(3);
  abDs[0].style.transform = `translate3d(0,${(-4 * e).toFixed(1)}px,0) scale(${(1 - 0.06 * e).toFixed(3)})`;
  abDs[1].style.transform = `translate3d(0,${(-h1 * e * 0.85).toFixed(1)}px,0) scale(${(1 - 0.06 * e).toFixed(3)})`;
  abDs[0].style.opacity = (1 - smooth(clamp01((p - 0.2) / 0.75))).toFixed(3);
  abDs[1].style.opacity = (1 - smooth(clamp01((p - 0.08) / 0.8))).toFixed(3);
  abDs.forEach((x) => (x.style.filter = b ? `blur(${b}px)` : ''));
}

// ===== About Me: SKILLS (edit title / desc / tools here) =====
const SKILLS = [
  {
    icon: '3D',
    title: '3D Modeling & Animation',
    desc: 'I use Blender 3D to build models, from blocking out basic shapes to sculpting, UV unwrapping, and texturing with shader nodes. For animation, I rig with armatures, control motion with keyframes in the Timeline and Graph Editor, then render with Eevee for quick previews or Cycles for realistic final results.',
    tools: ['Blender 3D', 'Modeling', 'Rigging', 'Animation'],
  },
  {
    icon: 'FX',
    title: 'Vfx Editing',
    desc: 'In After Effects I work on compositing, motion graphics, and visual effects: tracking, rotoscoping, green screen keying, and organizing layers with pre-comps. Plugins help add particles, 3D objects, and color grading, while keyframes, expressions, and the Graph Editor keep the motion smooth.',
    tools: ['After Effects', 'VFX Plugins', 'Motion Graphics', 'Compositing'],
  },
  {
    icon: 'PH',
    title: 'Photographer & Photo Editing',
    desc: 'At school events such as ceremonies, art performances, competitions, and graduations, I document the key moments: activity photos, portraits of participants, and details of the atmosphere, then hand them over for publication. I use Lightroom for selection, color correction, and batch presets, and Photoshop for retouching and poster composition.',
    tools: ['Photoshop', 'Lightroom', 'School Events'],
  },
  {
    icon: 'VD',
    title: 'Videographer & Video Editing',
    desc: 'As a videographer at school events, I record activities, short interviews, and event highlights, then turn them into documentation videos or aftermovies. In Premiere Pro I handle the cuts, audio, and color correction; I use After Effects for animated titles, custom transitions, and lower thirds.',
    tools: ['Premiere Pro', 'After Effects', 'School Events'],
  },
  {
    icon: 'DA',
    title: 'Data Analyst',
    desc: 'I know the core Excel formulas such as SUM, IF, XLOOKUP, COUNTIFS, and SUMIFS, and use Pivot Tables to summarize data. I regularly prepare daily and weekly reports, clean raw data, and analyze trends and variances so the team can understand them easily.',
    tools: ['Excel', 'Pivot Table', 'Daily & Weekly Reports', 'Data Analysis'],
  },
  {
    icon: 'VC',
    title: 'Vibe Coder',
    desc: 'I build websites and apps with the help of AI, using Claude Code, Codex, Base44, DeepSeek, and Gemini. My work includes this portfolio website, Restaurant Management System, AI Resume & CV Builder, Excel & Word Formula Library, and Proposal Builder. For personal use, I designed a Python-based AI agent without heavy frameworks: Gemini Live API handles real-time voice conversations, Claude Code CLI carries out programming tasks in the terminal, and context is managed locally.',
    tools: ['Claude Code', 'Codex', 'Base44', 'DeepSeek', 'Gemini', 'Python'],
  },
];
$('#skills').innerHTML = SKILLS.map(
  (s) =>
    `<article class="skill-card" data-t="${s.title}"><span class="project-icon" aria-hidden="true">${s.icon}</span><div class="skill-body"><h4>${s.title}</h4><div class="skill-tools">${s.tools.map((t) => `<span class="project-tag">${t}</span>`).join('')}</div><div class="skill-more"><div class="skill-desc">${s.desc
      .split(/\s+/)
      .map(
        (w) =>
          `<span class="s-w">${Array.from(w)
            .map(
              (ch) =>
                `<span class="s-char">${ch.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`,
            )
            .join('')}</span>`,
      )
      .join(
        ' ',
      )}</div></div></div><button class="skill-toggle" type="button" aria-expanded="false" aria-label="Expand ${s.title}"><svg class="i-max" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg><svg class="i-min" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg></button></article>`,
).join('');
const rv = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const t = e.target;
      t.classList.add('is-visible');
      rv.unobserve(t);
      setTimeout(() => {
        t.style.transitionDelay = '';
        t.classList.add('revealed');
      }, 1000);
    }),
  { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
);
$$('.photo-frame,.skill-card').forEach((el, i) => {
  if (reduce) {
    el.classList.add('is-visible', 'revealed');
    return;
  }
  el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
  rv.observe(el);
});

// ===== Skill cards: mirrored randomized word reveal/exit with interruptible transitions =====
const DWELL = 1000,
  compact = matchMedia('(max-width:1024px),(hover:none)'),
  gauss = () => {
    let u = 0,
      v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
function cancelSkillAnimations(card) {
  (card._an || []).forEach((a) => a.cancel());
  card._an = [];
  (card._exitAn || []).forEach((a) => a.cancel());
  card._exitAn = [];
  clearTimeout(card._c);
  clearTimeout(card._cleanup);
  card._closing = false;
}
function resetSkillText(card) {
  card.querySelectorAll('.s-w').forEach((w) => {
    w.style.opacity = '';
    w.style.filter = '';
    w.style.transform = '';
  });
  card.querySelectorAll('.s-char').forEach((ch) => {
    ch.style.opacity = '';
    ch.style.filter = '';
    ch.style.transform = '';
  });
}
function setSkillToggle(card, open) {
  const b = card.querySelector('.skill-toggle');
  b.setAttribute('aria-expanded', String(open));
  b.setAttribute('aria-label', (open ? 'Collapse ' : 'Expand ') + card.dataset.t);
}
function playWords(card) {
  const ws = [...card.querySelectorAll('.s-w')];
  (card._an || []).forEach((a) => a.cancel());
  card._an = [];
  (card._exitAn || []).forEach((a) => a.cancel());
  card._exitAn = [];
  clearTimeout(card._cleanup);
  clearTimeout(card._c);
  card._closing = false;
  resetSkillText(card);
  if (reduce) {
    ws.forEach((w) => (w.style.opacity = '1'));
    card._wordOrder = ws.slice();
    card._wordFx = new Map();
    return;
  }

  // Pick one randomized word order and keep it for both entry and exit.
  const order = ws.slice().sort(() => Math.random() - 0.5);
  card._wordOrder = order.slice();
  card._wordFx = new Map();
  order.forEach((w, rank) => {
    const scale = Math.min(1.7, Math.max(0.5, 1 + gauss() * 0.28)),
      blur = Math.min(14, Math.max(4, 7 + gauss() * 2.5)),
      duration = 620 + Math.random() * 240,
      delay = 180 + rank * 42 + Math.random() * 18;
    card._wordFx.set(w, { scale, blur, duration, delay });
    card._an.push(
      w.animate(
        [
          {
            opacity: 0,
            filter: `blur(${blur.toFixed(1)}px)`,
            transform: `scale(${scale.toFixed(2)})`,
          },
          { opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' },
        ],
        { duration, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' },
      ),
    );
  });
}
function closeSkillAfterText(card) {
  if (reduce) {
    card.classList.remove('open');
    card._closing = false;
    setSkillToggle(card, false);
    resetSkillText(card);
    return;
  }

  const ws = [...card.querySelectorAll('.s-w')];
  if (!ws.length) {
    card.classList.remove('open');
    card._closing = false;
    setSkillToggle(card, false);
    return;
  }

  // Snapshot the exact visible frame before cancelling the entry animations.
  // Inline styles are applied after cancellation to prevent any visual snap.
  const states = new Map(
    ws.map((w) => {
      const cs = getComputedStyle(w);
      return [
        w,
        {
          opacity: cs.opacity,
          filter: cs.filter === 'none' ? 'blur(0px)' : cs.filter,
          transform: cs.transform === 'none' ? 'scale(1)' : cs.transform,
        },
      ];
    }),
  );
  (card._an || []).forEach((a) => a.cancel());
  card._an = [];
  states.forEach((v, w) => {
    w.style.opacity = v.opacity;
    w.style.filter = v.filter;
    w.style.transform = v.transform;
  });

  // Reuse the exact randomized order and each word's entry blur/scale/duration.
  // Words which have not appeared yet remain hidden rather than flashing in.
  const order = (card._wordOrder || ws).filter((w) => ws.includes(w));
  ws.forEach((w) => {
    if (!order.includes(w)) order.push(w);
  });
  const active = order.filter((w) => Number(states.get(w).opacity) > 0.015);
  card._closing = true;
  card._exitAn = [];
  let total = 0;
  active.forEach((w, i) => {
    const state = states.get(w),
      fx = (card._wordFx && card._wordFx.get(w)) || { blur: 8, scale: 0.8, duration: 620 };
    const delay = i * 42,
      duration = fx.duration;
    total = Math.max(total, delay + duration);
    card._exitAn.push(
      w.animate(
        [
          { opacity: state.opacity, filter: state.filter, transform: state.transform },
          {
            opacity: 0,
            filter: `blur(${fx.blur.toFixed(1)}px)`,
            transform: `scale(${fx.scale.toFixed(2)})`,
          },
        ],
        { duration, delay, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' },
      ),
    );
  });
  card._c = setTimeout(() => {
    if (!card._closing) return;
    card.classList.remove('open');
    card._closing = false;
    setSkillToggle(card, false);
    card._cleanup = setTimeout(() => {
      (card._exitAn || []).forEach((a) => a.cancel());
      card._exitAn = [];
      resetSkillText(card);
    }, 720);
  }, total);
}
function setSkill(card, on) {
  clearTimeout(card._t);
  card.classList.remove('dwell');
  if (on) {
    // Re-entering while closing cancels every exit animation and restarts the reveal.
    if (card._closing) {
      cancelSkillAnimations(card);
      card.classList.add('open');
      setSkillToggle(card, true);
      playWords(card);
      return;
    }
    if (card.classList.contains('open')) return;
    cancelSkillAnimations(card);
    card.classList.add('open');
    setSkillToggle(card, true);
    playWords(card);
  } else {
    if (!card.classList.contains('open') || card._closing) return;
    closeSkillAfterText(card);
  }
}
$$('.skill-card').forEach((c) => {
  c.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch' || compact.matches) return;
    clearTimeout(c._t);
    c.classList.remove('dwell');
    if (c._closing) {
      setSkill(c, true);
      return;
    }
    if (c.classList.contains('open')) return;
    c.classList.add('dwell');
    c._t = setTimeout(() => setSkill(c, true), DWELL);
  });
  c.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'touch' && !compact.matches) setSkill(c, false);
  });
  c.addEventListener('click', (e) => {
    if (!compact.matches && !e.target.closest('.skill-toggle'))
      setSkill(c, !c.classList.contains('open'));
  });
  c.querySelector('.skill-toggle').addEventListener('click', () =>
    setSkill(c, !c.classList.contains('open')),
  );
});

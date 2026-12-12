/* TAP Enterprise Systems: site interactions (no dependencies) */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Nav ---------- */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 8), { passive: true });

  const navLinks = $$('.nav__links a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-current', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.hash); if (s) spy.observe(s); });

  const burger = $('.nav__burger'), menu = $('#menu');
  const setMenu = open => { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); menu.hidden = !open; };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.hero .rise').forEach((el, i) => el.style.setProperty('--d', `${i * .08}s`));
  $$('.rise, .prod__art').forEach(el => io.observe(el));

  /* ---------- Tap pad ---------- */
  const pad = $('[data-pad]');
  if (pad) {
    const COLS = 6, ROWS = 5, N = COLS * ROWS;
    const msg = $('[data-pad-msg]'), countEl = $('[data-pad-count]');
    // a small "T" drawn in ink, and the logo's blue square in the corner
    const T = new Set([0, 1, 2, 3, 4, 8, 14, 20, 26]);
    const BLUE = N - 1;
    const keys = [];
    for (let i = 0; i < N; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'key';
      b.setAttribute('aria-label', `Square ${i + 1}`);
      if (T.has(i)) b.classList.add('is-ink');
      if (i === BLUE) b.classList.add('is-on');
      pad.appendChild(b);
      keys.push(b);
    }
    const lines = [
      [1, 'Nice. One more?'],
      [5, 'See? Simple to use.'],
      [12, 'That\'s the whole idea.'],
      [20, 'You\'d be a great tester.'],
      [30, 'Okay, let\'s build something.'],
    ];
    let taps = 0;
    const wave = (i) => {
      if (reduce) return;
      const r0 = Math.floor(i / COLS), c0 = i % COLS;
      keys.forEach((k, j) => {
        const d = Math.abs(Math.floor(j / COLS) - r0) + Math.abs(j % COLS - c0);
        if (!d || k.classList.contains('is-on') || k.classList.contains('is-ink')) return;
        setTimeout(() => { k.classList.add('is-wave'); setTimeout(() => k.classList.remove('is-wave'), 260); }, d * 55);
      });
    };
    const press = (k, i) => {
      k.classList.add('is-down');
      setTimeout(() => k.classList.remove('is-down'), 120);
      if (!k.classList.contains('is-ink')) k.classList.toggle('is-on');
      wave(i);
      taps++;
      countEl.textContent = taps;
      const line = [...lines].reverse().find(([n]) => taps >= n);
      if (line) msg.textContent = line[1];
    };
    keys.forEach((k, i) => k.addEventListener('click', () => press(k, i)));

    // a gentle idle animation until someone taps
    if (!reduce) {
      let idle = setInterval(() => {
        if (taps) return clearInterval(idle);
        const free = keys.filter(k => !k.classList.contains('is-ink') && !k.classList.contains('is-on'));
        const k = free[Math.floor(Math.random() * free.length)];
        k.classList.add('is-down', 'is-wave');
        setTimeout(() => k.classList.remove('is-down'), 140);
        setTimeout(() => k.classList.remove('is-wave'), 700);
      }, 900);
    }
  }

  /* ---------- Process track fills as you scroll ---------- */
  const track = $('[data-track]');
  if (track) {
    const steps = $$('.step', track);
    const onScroll = () => {
      const r = track.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * .75 - r.top) / (r.height + innerHeight * .25), 0), 1);
      track.style.setProperty('--p', p.toFixed(3));
      steps.forEach((s, i) => s.classList.toggle('is-on', p >= i / steps.length + .02 || reduce));
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
  }

  /* ---------- Contact: chips + mailto form ---------- */
  const form = $('[data-contact]');
  if (form) {
    const chips = $$('[data-chips] button', form);
    chips.forEach(c => c.addEventListener('click', () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true')));

    $$('[data-interest]').forEach(btn => btn.addEventListener('click', () => {
      const m = form.elements.message;
      if (!m.value.trim()) m.value = `I'd like to hear more about ${btn.dataset.interest}.`;
      const erp = chips.find(c => c.textContent.startsWith('ERP'));
      if (erp) erp.setAttribute('aria-pressed', 'true');
    }));

    const status = $('.form__status', form);
    const TO = 'hello@tapenterprisesystems.com';
    form.addEventListener('submit', e => {
      e.preventDefault();
      let first = null;
      $$('[required]', form).forEach(f => {
        const v = f.value.trim();
        const bad = !v || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.classList.toggle('is-bad', bad);
        if (bad && !first) first = f;
      });
      if (first) { first.focus(); status.className = 'form__status err'; status.textContent = 'Please add your name, email and a few words about the project.'; return; }
      const d = Object.fromEntries(new FormData(form));
      const needs = chips.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.textContent);
      const subject = `Project enquiry from ${d.name}${d.company ? ', ' + d.company : ''}`;
      const body = [
        needs.length ? `Looking for: ${needs.join(', ')}` : '',
        '', d.message, '', '—',
        `Name: ${d.name}`, `Email: ${d.email}`, d.company ? `Company: ${d.company}` : '',
      ].filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== '')).join('\n');
      location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.className = 'form__status ok';
      status.textContent = `Opening your email app. If nothing happens, write to ${TO}.`;
    });
    $$('input, textarea', form).forEach(f => f.addEventListener('input', () => f.classList.remove('is-bad')));
  }
})();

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

  /* ---------- Hero: moving gradient light (blue / teal / amber) ---------- */
  const canvas = $('.hero__canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const blobs = [
      { x: .18, y: .25, r: .55, c: '31,111,181', a: .55, sx: .00011, sy: .00009, p: 0 },
      { x: .82, y: .20, r: .45, c: '25,194,176', a: .38, sx: .00009, sy: .00013, p: 1.7 },
      { x: .65, y: .78, r: .50, c: '242,169,59', a: .26, sx: .00008, sy: .00010, p: 3.1 },
      { x: .30, y: .85, r: .40, c: '74,168,240', a: .35, sx: .00013, sy: .00007, p: 4.4 },
      { x: .95, y: .65, r: .35, c: '14,70,140',  a: .55, sx: .00010, sy: .00012, p: 5.2 },
    ];
    let w = 0, h = 0, raf = 0, on = true;
    const m = { x: .5, y: .5 }, mt = { x: .5, y: .5 };
    const size = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      const s = Math.min(devicePixelRatio || 1, 1.5) * .5; // half resolution: it's soft light anyway
      canvas.width = w * s; canvas.height = h * s; ctx.setTransform(s, 0, 0, s, 0, 0);
    };
    const draw = t => {
      m.x += (mt.x - m.x) * .03; m.y += (mt.y - m.y) * .03;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#06080b'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const M = Math.max(w, h);
      blobs.forEach((b, i) => {
        const x = (b.x + Math.sin(t * b.sx + b.p) * .14 + (m.x - .5) * (i % 2 ? .08 : -.08)) * w;
        const y = (b.y + Math.cos(t * b.sy + b.p) * .12 + (m.y - .5) * (i % 2 ? -.06 : .06)) * h;
        const r = b.r * M * (1 + Math.sin(t * .0003 + b.p) * .08);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${b.c},${b.a})`);
        g.addColorStop(.5, `rgba(${b.c},${b.a * .3})`);
        g.addColorStop(1, `rgba(${b.c},0)`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      });
      if (on && !reduce) raf = requestAnimationFrame(draw);
    };
    size(); addEventListener('resize', size);
    canvas.parentElement.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      mt.x = (e.clientX - r.left) / r.width; mt.y = (e.clientY - r.top) / r.height;
    });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(draw); }).observe(canvas);
    raf = requestAnimationFrame(draw);
  }

  /* ---------- "In plain words": words light up as you read ---------- */
  const words = $('[data-words]');
  if (words) {
    words.innerHTML = words.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const ws = $$('.w', words);
    const lit = () => {
      const r = words.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * .85 - r.top) / (r.height + innerHeight * .35), 0), 1);
      const n = Math.round(p * ws.length * 1.15);
      ws.forEach((w, i) => w.classList.toggle('on', i < n || reduce));
    };
    addEventListener('scroll', lit, { passive: true }); lit();
  }

  /* ---------- Who we help: tabs ---------- */
  const who = $('[data-who]');
  if (who) {
    const tabs = $$('[role="tab"]', who);
    const select = (t, focus) => {
      tabs.forEach(x => {
        const sel = x === t;
        x.setAttribute('aria-selected', sel); x.tabIndex = sel ? 0 : -1;
        $('#' + x.getAttribute('aria-controls')).hidden = !sel;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
      });
    });
  }

  /* ---------- Light that follows the cursor on service cards ---------- */
  $$('.svc__card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Idea section: typed example ideas ---------- */
  const typer = $('[data-typer]');
  if (typer && !reduce) {
    const ideas = [
      'An app that lets local gyms sell class passes online',
      'A marketplace for home cooks and office lunches',
      'A portal where parents see homework and results',
      'A tool that tracks rental properties and repairs',
    ];
    let k = 0, i = ideas[0].length, del = true, running = false;
    const tick = () => {
      const txt = ideas[k];
      if (del) { i--; if (i <= 0) { del = false; k = (k + 1) % ideas.length; } }
      else { i++; if (i >= ideas[k].length) { del = true; typer.textContent = ideas[k]; return setTimeout(tick, 2200); } }
      typer.textContent = (del ? txt : ideas[k]).slice(0, i);
      setTimeout(tick, del ? 22 : 45);
    };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !running) { running = true; setTimeout(tick, 1800); } }).observe(typer);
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

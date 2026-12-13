/* TAP Enterprise Systems: site interactions (no dependencies) */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // phones and tablets get still light instead of animation (battery, smooth scrolling)
  const lite = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Analytics: Cloudflare Web Analytics (no cookies, no personal data) ----------
     Paste the site token from Cloudflare > Web Analytics > Add a site, then republish.
     Left empty, nothing is loaded. */
  const CF_ANALYTICS_TOKEN = '';
  if (CF_ANALYTICS_TOKEN && location.hostname.endsWith('tapenterprisesystems.com')) {
    const b = document.createElement('script');
    b.defer = true; b.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    b.dataset.cfBeacon = JSON.stringify({ token: CF_ANALYTICS_TOKEN });
    document.head.appendChild(b);
  }

  /* ---------- Currency switch (pricing): rupees for visitors in India, US dollars elsewhere.
     Nothing is stored; the choice applies to this page view only. ---------- */
  const curT = $('[data-cur-toggle]');
  if (curT) {
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    const setCur = c => {
      document.documentElement.dataset.cur = c;
      $$('[data-cur]', curT).forEach(b => b.setAttribute('aria-pressed', b.dataset.cur === c));
    };
    setCur(/^Asia\/(Kolkata|Calcutta)$/.test(tz) ? 'inr' : 'usd');
    $$('[data-cur]', curT).forEach(b => b.addEventListener('click', () => setCur(b.dataset.cur)));
  }

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Nav ---------- */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 8), { passive: true });

  const navLinks = $$('.nav__links a').filter(a => a.hash && a.pathname === location.pathname);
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
  $$('.rise').forEach(el => io.observe(el));

  /* ---------- Hero: soft, dark moving blue light ---------- */
  const canvas = $('.hero__canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const blobs = [
      { x: .15, y: .20, r: .60, c: '24,78,140', a: .32, sx: .00009, sy: .00008, p: 0 },
      { x: .85, y: .30, r: .50, c: '14,52,104', a: .30, sx: .00008, sy: .00011, p: 2.1 },
      { x: .50, y: .95, r: .45, c: '31,96,170', a: .12, sx: .00011, sy: .00007, p: 4.0 },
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
      if (on && !reduce && !lite) raf = requestAnimationFrame(draw);
    };
    size(); addEventListener('resize', size);
    canvas.parentElement.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      mt.x = (e.clientX - r.left) / r.width; mt.y = (e.clientY - r.top) / r.height;
    });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(draw); }).observe(canvas);
    raf = requestAnimationFrame(draw);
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

})();

/* TAP Enterprise Systems — site interactions (no dependencies) */
(() => {
  'use strict';

  const doc = document.documentElement;
  doc.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Year ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Nav: scrolled state, progress bar, active link ---------- */
  const nav = $('.nav');
  const bar = $('.progress span');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    const max = doc.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const links = $$('.nav__links a');
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) sectionObserver.observe(s); });

  /* ---------- Mobile menu ---------- */
  const toggle = $('.nav__toggle');
  const menu = $('#mobile-menu');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    nav.classList.toggle('is-scrolled', open || window.scrollY > 20);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal on scroll (with stagger for siblings) ---------- */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      revealObserver.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => {
    const sibs = $$(':scope > .reveal', el.parentElement);
    const i = sibs.indexOf(el);
    if (sibs.length > 2 && i > 0) el.style.setProperty('--delay', `${Math.min(i, 6) * 0.07}s`);
    revealObserver.observe(el);
  });

  /* ---------- Hero aurora (canvas) ---------- */
  const canvas = $('.hero__aurora');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const blobs = [
      { x: .22, y: .30, r: .42, c: [42, 127, 193], sx: .00021, sy: .00017, p: 0 },
      { x: .78, y: .25, r: .38, c: [34, 211, 238], sx: .00017, sy: .00023, p: 2 },
      { x: .55, y: .60, r: .46, c: [109, 92, 255], sx: .00013, sy: .00019, p: 4 },
      { x: .10, y: .75, r: .30, c: [59, 158, 255], sx: .00025, sy: .00012, p: 1 },
    ];
    let w = 0, h = 0, dpr = 1, mouse = { x: .5, y: .4 }, target = { x: .5, y: .4 }, raf = 0, running = true;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr * .5; canvas.height = h * dpr * .5; // render at half-res; it's blurry anyway
      ctx.setTransform(dpr * .5, 0, 0, dpr * .5, 0, 0);
    };
    const draw = t => {
      mouse.x += (target.x - mouse.x) * .04;
      mouse.y += (target.y - mouse.y) * .04;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const m = Math.max(w, h);
      blobs.forEach((b, i) => {
        const ox = Math.sin(t * b.sx + b.p) * .08 + (mouse.x - .5) * (i % 2 ? .06 : -.06);
        const oy = Math.cos(t * b.sy + b.p) * .06 + (mouse.y - .5) * (i % 2 ? -.05 : .05);
        const x = (b.x + ox) * w, y = (b.y + oy) * h, r = b.r * m;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${b.c},.42)`);
        g.addColorStop(.45, `rgba(${b.c},.14)`);
        g.addColorStop(1, `rgba(${b.c},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      ctx.globalCompositeOperation = 'source-over';
      if (running && !reduceMotion) raf = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener('resize', resize);
    canvas.parentElement.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = (e.clientY - r.top) / r.height;
    });
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(draw);
    }).observe(canvas);
    raf = requestAnimationFrame(draw);
  }

  /* ---------- Showcase: flatten on scroll + tilt on hover ---------- */
  const showcase = $('.showcase');
  if (showcase && !reduceMotion) {
    let hover = { x: 0, y: 0 };
    const update = () => {
      const r = showcase.getBoundingClientRect();
      const p = Math.min(Math.max(1 - (r.top - window.innerHeight * .25) / (window.innerHeight * .75), 0), 1);
      const rx = 14 * (1 - p) + hover.y * -4;
      const ry = hover.x * 5;
      showcase.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(${.96 + p * .04})`;
    };
    window.addEventListener('scroll', update, { passive: true });
    if (finePointer) {
      showcase.addEventListener('pointermove', e => {
        const r = showcase.getBoundingClientRect();
        hover = { x: (e.clientX - r.left) / r.width - .5, y: (e.clientY - r.top) / r.height - .5 };
        update();
      });
      showcase.addEventListener('pointerleave', () => { hover = { x: 0, y: 0 }; update(); });
    }
    update();
  }

  /* ---------- Number tickers in the showcase ---------- */
  const tickers = $$('[data-ticker]');
  const runTicker = el => {
    const end = +el.dataset.ticker, prefix = el.dataset.prefix || '';
    const fmt = n => prefix + Math.round(n).toLocaleString('en-IN');
    if (reduceMotion) { el.textContent = fmt(end); return; }
    const t0 = performance.now(), dur = 1800;
    const step = now => {
      const k = Math.min((now - t0) / dur, 1);
      el.textContent = fmt(end * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const tickObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { runTicker(e.target); tickObs.unobserve(e.target); }
  }), { threshold: .6 });
  tickers.forEach(t => tickObs.observe(t));

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * .18}px, ${y * .28}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- Spotlight cards ---------- */
  $$('.spotlight').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Tabs (What we do) ---------- */
  $$('[data-tabs]').forEach(root => {
    const tabs = $$('[role="tab"]', root);
    const ink = $('.tabs__ink', root);
    const list = $('.tabs__list', root);
    const moveInk = tab => {
      ink.style.width = `${tab.offsetWidth}px`;
      ink.style.transform = `translateX(${tab.offsetLeft}px)`;
    };
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !on;
      });
      moveInk(tab);
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      });
    });
    const current = () => tabs.find(t => t.getAttribute('aria-selected') === 'true');
    window.addEventListener('resize', () => moveInk(current()));
    document.fonts && document.fonts.ready.then(() => moveInk(current()));
    list.addEventListener('scroll', () => moveInk(current()), { passive: true });
    moveInk(current());
  });

  /* ---------- Steps (auto-advancing process) ---------- */
  $$('[data-steps]').forEach(root => {
    const buttons = $$('.steps__nav button', root);
    const steps = $$('.step', root);
    const DURATION = 6000;
    root.style.setProperty('--step-time', `${DURATION}ms`);
    let idx = 0, timer = null, inView = false;
    const show = i => {
      idx = i;
      buttons.forEach((b, j) => {
        b.classList.toggle('is-active', j === i);
        b.setAttribute('aria-selected', String(j === i));
        // restart progress bar animation
        const bar = $('.bar', b); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
    };
    const schedule = () => {
      clearTimeout(timer);
      if (reduceMotion || !inView || root.classList.contains('is-paused')) return;
      timer = setTimeout(() => { show((idx + 1) % steps.length); schedule(); }, DURATION);
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => { show(i); schedule(); }));
    root.addEventListener('pointerenter', () => { root.classList.add('is-paused'); clearTimeout(timer); });
    root.addEventListener('pointerleave', () => { root.classList.remove('is-paused'); show(idx); schedule(); });
    root.addEventListener('focusin', () => { root.classList.add('is-paused'); clearTimeout(timer); });
    root.addEventListener('focusout', () => { root.classList.remove('is-paused'); schedule(); });
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) { show(idx); schedule(); } else clearTimeout(timer);
    }, { threshold: .4 }).observe(root);
    if (reduceMotion) root.classList.add('is-paused');
  });

  /* ---------- Project planner ---------- */
  const planner = $('.planner');
  let briefText = '';
  if (planner) {
    const out = $('[data-brief]', planner);
    const count = $('[data-brief-count]', planner);
    const state = { type: [], features: [], stage: [] };
    $$('.options', planner).forEach(group => {
      const key = group.dataset.group, multi = group.hasAttribute('data-multi');
      $$('.opt', group).forEach(opt => {
        opt.setAttribute('aria-pressed', 'false');
        opt.addEventListener('click', () => {
          const on = opt.getAttribute('aria-pressed') !== 'true';
          if (!multi) $$('.opt', group).forEach(o => o.setAttribute('aria-pressed', 'false'));
          opt.setAttribute('aria-pressed', String(on));
          state[key] = $$('.opt[aria-pressed="true"]', group).map(o => o.dataset.value);
          render();
        });
      });
    });
    const render = () => {
      const n = state.type.length + state.features.length + state.stage.length;
      count.textContent = `${n} selected`;
      if (!n) { briefText = ''; out.textContent = 'Choose a few options above and your brief will appear here.'; return; }
      const parts = [];
      parts.push(`I'd like to build ${state.type.length ? 'a ' + state.type[0].toLowerCase() : 'something new'}`);
      if (state.features.length) {
        const f = state.features.map(s => s.toLowerCase());
        parts[0] += ` with ${f.length > 1 ? f.slice(0, -1).join(', ') + ' and ' + f.slice(-1) : f[0]}`;
      }
      parts[0] += '.';
      if (state.stage.length) parts.push(`Where we are: ${state.stage[0].toLowerCase()}.`);
      briefText = parts.join(' ');
      out.textContent = briefText;
    };
    $('[data-use-brief]', planner).addEventListener('click', () => {
      const msg = $('.form textarea[name="message"]');
      if (msg && briefText) { msg.value = briefText; msg.classList.remove('is-invalid'); }
    });
  }

  /* "Request early access" style buttons prefill the message */
  $$('[data-interest]').forEach(btn => btn.addEventListener('click', () => {
    const msg = $('.form textarea[name="message"]');
    if (msg && !msg.value.trim()) msg.value = `I'm interested in ${btn.dataset.interest}.`;
  }));

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  const form = $('[data-contact]');
  if (form) {
    const status = $('.form__status', form);
    const TO = 'hello@tapenterprisesystems.com';
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach(f => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.classList.toggle('is-invalid', bad);
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) { status.className = 'form__status err'; status.textContent = 'Please fill in your name, a valid email and a short message.'; return; }
      const d = Object.fromEntries(new FormData(form));
      const subject = `New enquiry from ${d.name}${d.company ? ' (' + d.company + ')' : ''}`;
      const body = `${d.message}\n\n—\nName: ${d.name}\nEmail: ${d.email}${d.company ? '\nCompany: ' + d.company : ''}`;
      window.location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.className = 'form__status ok';
      status.textContent = `Opening your email app… If nothing happens, write to us at ${TO}.`;
    });
    $$('input, textarea', form).forEach(f => f.addEventListener('input', () => f.classList.remove('is-invalid')));
  }
})();

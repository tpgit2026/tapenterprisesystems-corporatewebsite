/* TAP project profile: a full-screen, branching questionnaire.
   Answers stay in the visitor's browser and are sent as an email they review first. */
(() => {
  'use strict';
  const TO = 'tejas@tapenterprisesystems.com';
  // Briefs are delivered straight to TO through FormSubmit (formsubmit.co).
  // After FormSubmit's one-time activation email, you can swap the address in this URL
  // for the random alias FormSubmit gives you, so the inbox isn't visible in the page source.
  const ENDPOINT = 'https://formsubmit.co/ajax/' + TO;
  const KEY = 'tap-profile-v1';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const guided = a => a.way === 'guided';
  const free = a => a.way === 'free';
  const byEmail = a => a.way === 'email';
  const idea = a => guided(a) && a.start === 'idea';
  const biz = a => guided(a) && a.start === 'business';
  const prod = a => guided(a) && a.start === 'product';

  /* ---------- The questions ---------- */
  const QUESTIONS = [
    { id: 'way', type: 'single', label: 'Looking for', section: 'Welcome',
      q: 'What are you looking for?',
      hint: 'However you like to work, it all lands with a real person at TAP.',
      options: [
        { v: 'guided', l: 'Help me shape it', d: 'A few quick questions, about 3 minutes. Recommended.' },
        { v: 'free', l: 'I\'ll write my requirement', d: 'Describe it in your own words, in one go.' },
        { v: 'email', l: 'I\'d rather talk over email', d: 'Leave your details and we\'ll email you first.' },
      ] },

    /* --- Write it yourself --- */
    { id: 'requirement', type: 'text', when: free, label: 'Requirement', section: 'Your requirement',
      q: 'Tell us what you need.',
      hint: 'What you want to build, who it\'s for, and anything you already know: deadlines, budget, tools you use. As much or as little as you like.',
      placeholder: 'We are looking for…',
      big: true },

    /* --- Email instead --- */
    { id: 'note', type: 'text', when: byEmail, optional: true, label: 'Note', section: 'Email',
      q: 'Anything we should know before we write?',
      hint: 'Optional. A line about your idea or business helps us send a useful first email.',
      placeholder: 'I\'m thinking about…' },

    /* --- Guided --- */
    { id: 'start', type: 'single', when: guided, label: 'Starting point', section: 'You',
      q: 'Where are you starting from?',
      hint: 'There is no wrong answer. Plenty of great products started as one sentence.',
      options: [
        { v: 'idea', l: 'I have an idea', d: 'Nothing built yet, and that is completely fine.' },
        { v: 'business', l: 'I run a business', d: 'I want software that makes it run better.' },
        { v: 'product', l: 'I have a product', d: 'It needs fixing, growing or a new team.' },
      ] },

    /* --- Idea path --- */
    { id: 'idea', type: 'text', when: idea, label: 'The idea', section: 'The idea',
      q: 'Tell us your idea in a sentence or two.',
      hint: 'Rough is fine. Imagine you\'re explaining it to a friend.',
      placeholder: 'An app that…',
      examples: ['An app that lets local gyms sell class passes online', 'A marketplace connecting home cooks with office lunch orders', 'A tool that helps schools share homework and results with parents'] },
    { id: 'audience', type: 'single', when: idea, label: 'Who it\'s for', section: 'The idea',
      q: 'Who is it for?',
      options: [
        { v: 'Everyday people', l: 'Everyday people', d: 'Consumers using it on their phones or laptops.' },
        { v: 'Businesses', l: 'Businesses', d: 'Companies that would pay to use it.' },
        { v: 'Both people and businesses', l: 'Both', d: 'Two sides, like a marketplace.' },
        { v: 'A specific community', l: 'A specific group', d: 'Students, doctors, farmers, a club…' },
      ] },
    { id: 'problem', type: 'text', when: idea, label: 'Problem it solves', section: 'The idea',
      q: 'What problem does it solve for them?',
      hint: 'What do they do today instead, and why is that annoying?',
      placeholder: 'Today they have to…' },
    { id: 'stage', type: 'single', when: idea, label: 'How far along', section: 'The idea',
      q: 'How far along are you?',
      options: [
        { v: 'Just thinking about it', l: 'Just thinking about it', d: 'It lives in my head and maybe a notebook.' },
        { v: 'Spoken to potential users', l: 'I\'ve spoken to potential users', d: 'People told me they would use it.' },
        { v: 'Have sketches or designs', l: 'I have sketches or designs', d: 'Drawings, slides or mock-ups.' },
        { v: 'Ready to raise or launch', l: 'Ready to launch or raise money', d: 'I need a real product to show.' },
      ] },

    /* --- Business path --- */
    { id: 'industry', type: 'single', when: biz, label: 'Industry', section: 'Your business',
      q: 'What kind of business is it?',
      options: [
        { v: 'Retail & distribution', l: 'Retail & distribution' },
        { v: 'Healthcare & clinics', l: 'Healthcare & clinics' },
        { v: 'Professional services', l: 'Professional services' },
        { v: 'Manufacturing', l: 'Manufacturing' },
        { v: 'Education & training', l: 'Education & training' },
        { v: 'Hospitality & food', l: 'Hospitality & food' },
        { v: 'Real estate & construction', l: 'Real estate & construction' },
        { v: 'Something else', l: 'Something else' },
      ] },
    { id: 'team', type: 'single', when: biz, label: 'Team size', section: 'Your business',
      q: 'How many people work there?',
      options: [
        { v: '1–10 people', l: '1–10' }, { v: '11–50 people', l: '11–50' },
        { v: '51–200 people', l: '51–200' }, { v: '200+ people', l: '200+' },
      ] },
    { id: 'pain', type: 'multi', when: biz, label: 'What slows you down', section: 'Your business',
      q: 'What slows you down the most right now?',
      hint: 'Pick everything that feels familiar.',
      options: [
        { v: 'Spreadsheets everywhere', l: 'Spreadsheets everywhere' },
        { v: 'Typing the same data twice', l: 'Typing the same data twice' },
        { v: 'No live view of the numbers', l: 'No live view of the numbers' },
        { v: 'Customers can\'t help themselves', l: 'Customers can\'t help themselves' },
        { v: 'Tools that don\'t talk to each other', l: 'Tools that don\'t talk to each other' },
        { v: 'Too much on WhatsApp and paper', l: 'Too much on WhatsApp and paper' },
        { v: 'Old software that\'s hard to change', l: 'Old software that\'s hard to change' },
        { v: 'Mistakes that cost money', l: 'Mistakes that cost money' },
      ] },
    { id: 'today', type: 'multi', when: biz, label: 'Tools used today', section: 'Your business',
      q: 'What do you use to run things today?',
      options: [
        { v: 'Excel or Google Sheets', l: 'Excel or Google Sheets' },
        { v: 'Tally or other accounting software', l: 'Tally or accounting software' },
        { v: 'WhatsApp and email', l: 'WhatsApp and email' },
        { v: 'Paper registers', l: 'Paper registers' },
        { v: 'Off-the-shelf apps', l: 'Off-the-shelf apps' },
        { v: 'Our own custom software', l: 'Our own custom software' },
      ] },

    /* --- Existing product path --- */
    { id: 'product', type: 'text', when: prod, label: 'The product', section: 'Your product',
      q: 'Tell us about your product.',
      hint: 'What it does, who uses it and roughly how many people.',
      placeholder: 'It\'s a…' },
    { id: 'needs', type: 'multi', when: prod, label: 'What it needs', section: 'Your product',
      q: 'What needs to happen next?',
      options: [
        { v: 'Fix bugs and make it stable', l: 'Fix bugs and make it stable' },
        { v: 'Add new features', l: 'Add new features' },
        { v: 'Redesign the experience', l: 'Redesign the experience' },
        { v: 'Make it faster and handle more users', l: 'Make it faster and handle more users' },
        { v: 'Take over from the current team', l: 'Take over from the current team' },
        { v: 'Move it to the cloud', l: 'Move it to the cloud' },
      ] },

    /* --- Everyone --- */
    { id: 'build', when: guided, type: 'multi', label: 'What to build', section: 'The project',
      q: 'What do you picture us building?',
      hint: 'Not sure? Pick that. Helping you decide is part of our job.',
      options: [
        { v: 'Mobile app', l: 'Mobile app' },
        { v: 'Web app', l: 'Web app' },
        { v: 'Website for my app', l: 'Website for my app' },
        { v: 'ERP or business system', l: 'ERP or business system' },
        { v: 'Integrations and automation', l: 'Integrations & automation' },
        { v: 'AI features', l: 'AI features' },
        { v: 'Not sure, help me decide', l: 'Not sure, help me decide' },
      ] },
    { id: 'users', when: guided, type: 'single', label: 'Who uses it', section: 'The project',
      q: 'Who will use it every day?',
      options: [
        { v: 'Mostly me', l: 'Mostly me', d: 'A tool for myself or a partner.' },
        { v: 'My team', l: 'My team', d: 'Up to a few dozen colleagues.' },
        { v: 'The whole company', l: 'The whole company', d: 'Several teams or locations.' },
        { v: 'Customers or the public', l: 'Customers or the public', d: 'Hundreds or thousands of people.' },
      ] },
    { id: 'success', when: guided, type: 'text', optional: true, label: 'Success looks like', section: 'The project',
      q: 'A year from now, what would make this a success?',
      hint: 'Optional, but it\'s the answer we learn the most from.',
      placeholder: 'We\'d have…',
      examples: ['Orders processed in half the time', '1,000 paying users', 'Month-end closing in a day, not a week'] },
    { id: 'timeline', when: guided, type: 'single', label: 'Timeline', section: 'The project',
      q: 'When would you like to have it?',
      options: [
        { v: 'As soon as possible', l: 'As soon as possible', d: 'Within a month or two.' },
        { v: 'In 2–4 months', l: 'In 2–4 months' },
        { v: 'In 4–6 months', l: 'In 4–6 months' },
        { v: 'Flexible', l: 'I\'m flexible', d: 'Getting it right matters more.' },
      ] },
    { id: 'budget', when: guided, type: 'single', label: 'Budget', section: 'The project',
      q: 'Do you have a budget in mind?',
      hint: 'This only helps us suggest the right approach. It\'s never a commitment.',
      options: [
        { v: 'Under ₹2 lakh', l: 'Under ₹2 lakh' },
        { v: '₹2–5 lakh', l: '₹2–5 lakh' },
        { v: '₹5–15 lakh', l: '₹5–15 lakh' },
        { v: '₹15 lakh+', l: '₹15 lakh or more' },
        { v: 'Not sure yet', l: 'Not sure yet', d: 'Help me work out what\'s sensible.' },
      ] },
    { id: 'contact', type: 'contact', label: 'Contact', section: 'You',
      q: a => byEmail(a) ? 'Where should we email you?' : 'Last one. How do we reach you?',
      hint: 'Your email is required so we can reply. We answer within one working day. No spam, and we never share your details.' },
  ];

  /* ---------- Build the overlay ---------- */
  const root = document.createElement('div');
  root.className = 'pf';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Project profile');
  root.hidden = true;
  root.innerHTML = `
    <div class="pf__bg" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <header class="pf__top">
      <span class="mark">TAP<i></i></span>
      <div class="pf__progress" aria-hidden="true"></div>
      <span class="pf__count" aria-live="polite"></span>
      <button class="pf__close" type="button" aria-label="Close the profile"><span></span><span></span></button>
    </header>
    <div class="pf__body">
      <section class="pf__stage" tabindex="-1"></section>
      <aside class="pf__brief" aria-label="Your brief so far">
        <p class="pf__brief-h"><span class="sq"></span>Your brief</p>
        <ol class="pf__brief-list"></ol>
        <p class="pf__brief-empty">Your answers will appear here as you go.</p>
      </aside>
    </div>
    <footer class="pf__foot">
      <button class="pf__back" type="button">← Back</button>
      <span class="pf__tip"></span>
      <button class="pf__next btn btn--glow" type="button">Continue <span class="arrow">→</span></button>
    </footer>`;
  document.body.appendChild(root);

  const stage = $('.pf__stage', root), progress = $('.pf__progress', root), count = $('.pf__count', root);
  const back = $('.pf__back', root), next = $('.pf__next', root), tip = $('.pf__tip', root);
  const briefList = $('.pf__brief-list', root), briefEmpty = $('.pf__brief-empty', root);

  let answers = {};
  try { answers = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { answers = {}; }
  let idx = 0, mode = 'ask', lastFocus = null;

  const flow = () => QUESTIONS.filter(q => !q.when || q.when(answers));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(answers)); } catch (e) {} };
  const letter = i => String.fromCharCode(65 + i);
  const display = (q, v) => {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
    if (q.type === 'contact') return [v.name, v.email, v.phone].filter(Boolean).join(' · ');
    if (q.type === 'single') { const o = q.options.find(o => o.v === v); return o ? o.l : v; }
    if (Array.isArray(v)) return v.join(', ');
    return v;
  };
  const answered = q => {
    const v = answers[q.id];
    if (q.type === 'contact') return v && v.name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email || '');
    if (q.optional) return true;
    return Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim());
  };

  /* ---------- Rendering ---------- */
  const renderBrief = () => {
    const items = flow().filter(q => display(q, answers[q.id]));
    briefEmpty.hidden = items.length > 0;
    briefList.innerHTML = items.map(q => `<li><span>${esc(q.label)}</span><b>${esc(display(q, answers[q.id]))}</b></li>`).join('');
  };

  const renderProgress = () => {
    // before the first answer, show the length of a typical path rather than the short starting list
    const known = answers.way && (answers.way !== 'guided' || answers.start);
    const f = known ? flow() : QUESTIONS.filter(q => !q.when || q.when({ way: 'guided', start: 'business' }));
    root.classList.toggle('is-review', mode !== 'ask');
    progress.innerHTML = f.map((q, i) => `<i class="${i < idx || mode === 'review' ? 'done' : ''} ${i === idx && mode === 'ask' ? 'now' : ''}"></i>`).join('');
    count.textContent = mode === 'ask' ? `${String(idx + 1).padStart(2, '0')} / ${String(f.length).padStart(2, '0')}` : mode === 'review' ? 'Review' : 'Sent';
  };

  const renderQuestion = dir => {
    const f = flow(); const q = f[idx]; const v = answers[q.id];
    const qText = typeof q.q === 'function' ? q.q(answers) : q.q;
    let body = '';
    if (q.type === 'single' || q.type === 'multi') {
      body = `<div class="pf__opts ${q.options.some(o => o.d) ? '' : 'pf__opts--compact'}" role="${q.type === 'single' ? 'radiogroup' : 'group'}" aria-label="${esc(qText)}">` +
        q.options.map((o, i) => {
          const on = q.type === 'single' ? v === o.v : (v || []).includes(o.v);
          return `<button type="button" class="pf__opt" role="${q.type === 'single' ? 'radio' : 'checkbox'}" aria-checked="${on}" data-v="${esc(o.v)}">
            <kbd>${letter(i)}</kbd><span><b>${esc(o.l)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</span><i class="pf__tick" aria-hidden="true"></i></button>`;
        }).join('') + '</div>';
    } else if (q.type === 'text') {
      body = `<textarea class="pf__text${q.big ? ' pf__text--big' : ''}" rows="${q.big ? 5 : 2}" placeholder="${esc(q.placeholder || '')}" aria-label="${esc(qText)}">${esc(v || '')}</textarea>` +
        (q.examples ? `<div class="pf__ex"><span>Need a nudge?</span>${q.examples.map(e => `<button type="button" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div>` : '');
    } else if (q.type === 'contact') {
      const c = v || {};
      body = `<div class="pf__contact">
        <label><span>Your name</span><input name="name" autocomplete="name" value="${esc(c.name || '')}"></label>
        <label><span>Email</span><input name="email" type="email" autocomplete="email" value="${esc(c.email || '')}"></label>
        <label><span>Phone or WhatsApp <small>(optional)</small></span><input name="phone" type="tel" autocomplete="tel" value="${esc(c.phone || '')}"></label>
        <label><span>Company <small>(optional)</small></span><input name="company" autocomplete="organization" value="${esc(c.company || '')}"></label>
      </div>`;
    }
    stage.innerHTML = `<div class="pf__q ${dir < 0 ? 'from-top' : ''}">
        <p class="pf__section"><span class="sq"></span>${esc(q.section)}</p>
        <h2>${esc(qText)}</h2>
        ${q.hint ? `<p class="pf__hint">${esc(q.hint)}</p>` : ''}
        ${body}
      </div>`;
    back.style.visibility = idx === 0 ? 'hidden' : 'visible';
    next.innerHTML = idx === f.length - 1 ? 'Review my brief <span class="arrow">→</span>' : (q.optional && !answers[q.id] ? 'Skip <span class="arrow">→</span>' : 'Continue <span class="arrow">→</span>');
    tip.innerHTML = q.type === 'single' ? 'Press <kbd>A</kbd>–<kbd>' + letter(q.options.length - 1) + '</kbd> to choose'
      : q.type === 'multi' ? 'Pick any, then press <kbd>Enter</kbd>'
      : q.type === 'text' ? (q.big ? '<kbd>Ctrl</kbd>+<kbd>Enter</kbd> to continue' : '<kbd>Enter</kbd> to continue · <kbd>Shift</kbd>+<kbd>Enter</kbd> for a new line') : '<kbd>Enter</kbd> to continue';
    updateNext();
    bind(q);
    renderProgress();
    renderBrief();
    const first = $('textarea, input, .pf__opt[aria-checked="true"], .pf__opt', stage);
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
  };

  const updateNext = () => {
    if (mode !== 'ask') return;
    const q = flow()[idx];
    next.disabled = !answered(q);
    if (q.optional) next.innerHTML = (answers[q.id] || '').trim() ? 'Continue <span class="arrow">→</span>' : 'Skip <span class="arrow">→</span>';
  };

  const bind = q => {
    if (q.type === 'single' || q.type === 'multi') {
      $$('.pf__opt', stage).forEach(b => b.addEventListener('click', () => choose(q, b.dataset.v)));
    }
    if (q.type === 'text') {
      const t = $('.pf__text', stage);
      const fit = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
      t.addEventListener('input', () => { answers[q.id] = t.value; save(); fit(); updateNext(); renderBrief(); });
      t.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        if (q.big ? (e.metaKey || e.ctrlKey) : !e.shiftKey) { e.preventDefault(); go(1); }
      });
      $$('[data-ex]', stage).forEach(b => b.addEventListener('click', () => { t.value = b.dataset.ex; t.dispatchEvent(new Event('input')); t.focus(); }));
      requestAnimationFrame(fit);
    }
    if (q.type === 'contact') {
      $$('input', stage).forEach(inp => {
        inp.addEventListener('input', () => { answers.contact = { ...(answers.contact || {}), [inp.name]: inp.value.trim() }; save(); updateNext(); renderBrief(); inp.classList.remove('is-bad'); });
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(1); } });
      });
    }
  };

  const choose = (q, val) => {
    if (q.type === 'single') {
      const changedPath = (q.id === 'start' || q.id === 'way') && answers[q.id] !== val;
      answers[q.id] = val;
      $$('.pf__opt', stage).forEach(b => b.setAttribute('aria-checked', b.dataset.v === val));
      if (changedPath) renderProgress();
      save(); renderBrief(); updateNext();
      setTimeout(() => go(1), 260); // single choice moves on by itself
    } else {
      const set = new Set(answers[q.id] || []);
      set.has(val) ? set.delete(val) : set.add(val);
      answers[q.id] = q.options.map(o => o.v).filter(v => set.has(v));
      $$('.pf__opt', stage).forEach(b => b.setAttribute('aria-checked', set.has(b.dataset.v)));
      save(); renderBrief(); updateNext();
    }
  };

  const go = dir => {
    if (mode === 'review') { if (dir < 0) { mode = 'ask'; idx = flow().length - 1; renderQuestion(-1); } return; }
    if (mode !== 'ask') return;
    const f = flow(); const q = f[idx];
    if (dir > 0 && !answered(q)) {
      if (q.type === 'contact') $$('input', stage).forEach(i => { if ((i.name === 'name' && !i.value.trim()) || (i.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()))) i.classList.add('is-bad'); });
      stage.firstElementChild.classList.remove('shake'); void stage.offsetWidth; stage.firstElementChild.classList.add('shake');
      return;
    }
    if (dir > 0 && q.optional && !(q.id in answers)) { answers[q.id] = ''; save(); }
    if (dir > 0 && idx === f.length - 1) return review();
    idx = Math.min(Math.max(idx + dir, 0), f.length - 1);
    renderQuestion(dir);
  };

  /* ---------- Review & send ---------- */
  const briefText = () => {
    const f = flow();
    const lines = ['NEW ENQUIRY (sent from tapenterprisesystems.com)', ''];
    f.filter(q => q.type !== 'contact').forEach(q => { const d = display(q, answers[q.id]); if (d) lines.push(`${q.label}: ${d}`); });
    const c = answers.contact || {};
    lines.push('', `Name: ${c.name || ''}`, `Email: ${c.email || ''}`);
    if (c.phone) lines.push(`Phone / WhatsApp: ${c.phone}`);
    if (c.company) lines.push(`Company: ${c.company}`);
    return lines.join('\n');
  };

  const review = () => {
    mode = 'review';
    const f = flow();
    stage.innerHTML = `<div class="pf__q pf__review">
        <p class="pf__section"><span class="sq"></span>Review</p>
        <h2>Here's your brief. <em class="shine">Looks good?</em></h2>
        <p class="pf__hint">Click any answer to change it. When you press send, it goes straight to the TAP team, and you'll get a copy by email.</p>
        <ol class="pf__sum">${f.map((q, i) => `<li><button type="button" data-i="${i}"><span>${esc(q.label)}</span><b>${esc(display(q, answers[q.id]) || '—')}</b><i>Edit</i></button></li>`).join('')}</ol>
        <div class="pf__actions">
          <button type="button" class="btn btn--glow btn--lg" data-send>Send to TAP <span class="arrow">→</span></button>
          <input type="text" name="_honey" class="pf__hp" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button type="button" class="btn btn--line" data-copy>Copy brief</button>
        </div>
        <p class="pf__status" role="status" aria-live="polite"></p>
      </div>`;
    $$('[data-i]', stage).forEach(b => b.addEventListener('click', () => { mode = 'ask'; idx = +b.dataset.i; renderQuestion(-1); }));
    $('[data-send]', stage).addEventListener('click', send);
    $('[data-copy]', stage).addEventListener('click', async () => {
      const st = $('.pf__status', stage);
      try { await navigator.clipboard.writeText(briefText()); st.textContent = 'Copied. Paste it into an email to ' + TO + '.'; }
      catch (e) { st.textContent = 'Couldn\'t copy automatically. Please select the text and copy it.'; }
    });
    back.style.visibility = 'visible';
    next.hidden = true;
    tip.textContent = '';
    renderProgress(); renderBrief();
    setTimeout(() => $('[data-send]', stage).focus({ preventScroll: true }), 60);
  };

  const payload = () => {
    const c = answers.contact || {};
    const data = {
      _subject: `${byEmail(answers) ? 'Email request' : 'New enquiry'}: ${c.name || 'Website visitor'}${c.company ? ', ' + c.company : ''}`,
      _template: 'table',
      _captcha: 'false',
      _autoresponse: `Hi ${(c.name || '').split(' ')[0] || 'there'}, thank you for getting in touch with TAP Enterprise Systems. We've received your message and a real person will reply within one working day. — The TAP team`,
      name: c.name || '', email: c.email || '',
    };
    if (c.phone) data.phone = c.phone;
    if (c.company) data.company = c.company;
    flow().filter(q => q.type !== 'contact').forEach(q => { const d = display(q, answers[q.id]); if (d) data[q.label] = d; });
    data._honey = ($('.pf__hp', stage) || {}).value || '';
    return data;
  };

  const thanks = () => {
    const c = answers.contact || {};
    const first = esc((c.name || '').split(' ')[0] || 'friend');
    mode = 'done';
    stage.innerHTML = `<div class="pf__q pf__done">
        <div class="pf__done-mark" aria-hidden="true"><i></i></div>
        <h2>Thank you, ${first}. <em class="shine">It's with us.</em></h2>
        <p class="pf__hint">${byEmail(answers)
          ? `We'll email you at <b>${esc(c.email)}</b> within one working day. If you'd like to start now, write to <a href="mailto:${TO}">${TO}</a>.`
          : `Your ${free(answers) ? 'requirement' : 'brief'} has reached the TAP team, and a copy is on its way to <b>${esc(c.email)}</b>.`}</p>
        <ol class="pf__next-steps">
          <li><b>Within one working day</b><span>A real person reads it and replies.</span></li>
          <li><b>A free first call</b><span>We ask follow-up questions and share first ideas.</span></li>
          <li><b>A written scope and fixed quote</b><span>So you know exactly what you get and what it costs.</span></li>
        </ol>
        <button type="button" class="btn btn--line" data-finish>Back to the website</button>
      </div>`;
    $('[data-finish]', stage).addEventListener('click', close);
    back.style.visibility = 'hidden';
    renderProgress();
    try { localStorage.removeItem(KEY); } catch (e) {}
  };

  const send = async () => {
    const btn = $('[data-send]', stage), st = $('.pf__status', stage);
    btn.disabled = true; btn.innerHTML = 'Sending… <span class="pf__spin" aria-hidden="true"></span>';
    st.className = 'pf__status'; st.textContent = '';
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload()),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok && String(out.success) === 'true') return thanks();
      throw new Error(out.message || 'Send failed');
    } catch (err) {
      // Fallback: never lose a lead. Offer the visitor's email app with everything filled in.
      const c = answers.contact || {};
      const subject = `Enquiry from ${c.name || 'website visitor'}`;
      const mail = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(briefText())}`;
      btn.disabled = false; btn.innerHTML = 'Try again <span class="arrow">→</span>';
      st.className = 'pf__status pf__status--err';
      st.innerHTML = `We couldn't send that just now. <a href="${mail}">Send it from your email app instead</a>, or copy your brief and write to ${TO}.`;
    }
  };

  /* ---------- Open / close ---------- */
  const open = preset => {
    lastFocus = document.activeElement;
    if (preset === 'free' || preset === 'email') answers = { ...answers, way: preset };
    else if (preset) answers = { ...answers, way: 'guided', start: preset };
    save();
    mode = 'ask';
    const f = flow();
    // resume at the first unanswered question
    idx = Math.max(0, f.findIndex(q => q.optional ? !(q.id in answers) : !answered(q)));
    if (idx < 0 || idx >= f.length) idx = 0;
    next.hidden = false;
    root.hidden = false;
    document.documentElement.classList.add('pf-open');
    requestAnimationFrame(() => root.classList.add('is-open'));
    renderQuestion(1);
    if (location.hash !== '#profile') history.pushState(null, '', '#profile');
  };
  const close = () => {
    root.classList.remove('is-open');
    document.documentElement.classList.remove('pf-open');
    setTimeout(() => { root.hidden = true; }, 350);
    if (location.hash === '#profile') history.pushState(null, '', location.pathname + location.search);
    if (mode === 'done') { answers = {}; }
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };

  back.addEventListener('click', () => { if (mode === 'done') { review(); return; } go(-1); });
  next.addEventListener('click', () => go(1));
  $('.pf__close', root).addEventListener('click', close);

  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') { // keep focus inside
      const f = $$('button:not([disabled]):not([hidden]), textarea, input, a[href]', root).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      return;
    }
    if (mode !== 'ask') return;
    const tag = document.activeElement.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    const q = flow()[idx];
    if ((q.type === 'single' || q.type === 'multi') && /^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) {
      const i = e.key.toUpperCase().charCodeAt(0) - 65;
      if (q.options[i]) { e.preventDefault(); choose(q, q.options[i].v); }
    }
    if (e.key === 'Enter' && !(document.activeElement.classList.contains('pf__opt'))) { e.preventDefault(); go(1); }
    if (e.key === 'Enter' && q.type === 'multi' && document.activeElement.classList.contains('pf__opt') && e.shiftKey) { e.preventDefault(); go(1); }
  });

  /* Any link or button marked data-profile opens it */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-profile]');
    if (!t) return;
    e.preventDefault();
    open(t.dataset.profile || null);
  });
  addEventListener('popstate', () => { if (location.hash === '#profile' && root.hidden) open(); else if (location.hash !== '#profile' && !root.hidden) close(); });
  if (location.hash === '#profile') open();
})();
